import "./styles.css";
import { getWeather } from "./modules/weatherApi.js";
import {
  formatLocationName,
  processWeatherData,
} from "./modules/weatherData.js";
import {
  renderError,
  renderLoading,
  renderWeather,
  setActiveUnit,
  setColorTheme,
  setLanguage,
  setSearchLoading,
  setupLanguageToggle,
  setupSearchForm,
  setupThemeToggle,
  setupUnitToggle,
} from "./modules/dom.js";
import {
  DEFAULT_LANGUAGE,
  getLocale,
  normalizeLanguage,
  translate,
} from "./modules/i18n.js";
import {
  DEFAULT_THEME_PREFERENCE,
  getNextThemePreference,
  normalizeThemePreference,
} from "./modules/theme.js";

const STORAGE_KEYS = {
  language: "weather-app-language",
  location: "weather-app-location",
  theme: "weather-app-theme",
  unit: "weather-app-unit",
};

let activeWeather = null;
let activeRequest = null;
let activeLocation = null;
let lastError = null;
let activeUnit = readStorage(STORAGE_KEYS.unit) ?? "celsius";
let activeLanguage = normalizeLanguage(
  readStorage(STORAGE_KEYS.language) ?? DEFAULT_LANGUAGE,
);
let activeThemePreference = normalizeThemePreference(
  readStorage(STORAGE_KEYS.theme) ?? DEFAULT_THEME_PREFERENCE,
);

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The app also works when the browser blocks localStorage.
  }
}

function getErrorContent(error, location) {
  const errors = {
    CONFIG: { key: "config", retry: false },
    NOT_FOUND: { key: "notFound" },
    AUTH: { key: "auth", retry: false },
    RATE_LIMIT: { key: "rateLimit" },
    NETWORK: { key: "network" },
    SERVER: { key: "server" },
  };
  const selected = errors[error.code] ?? { key: "default" };
  const values = { location };

  return {
    title: translate(`errors.${selected.key}.title`, activeLanguage, values),
    message: translate(`errors.${selected.key}.message`, activeLanguage, values),
    retry: selected.retry,
  };
}

function renderLastError() {
  if (!lastError) return;

  const content = getErrorContent(lastError.error, lastError.location);
  renderError({
    title: content.title,
    message: content.message,
    language: activeLanguage,
    onRetry:
      content.retry === false ? null : () => search(lastError.location),
  });
  setColorTheme(activeThemePreference, null, activeLanguage);
}

async function search(location) {
  const formattedLocation = formatLocationName(
    location,
    getLocale(activeLanguage),
  );
  activeRequest?.abort();

  const controller = new AbortController();
  activeRequest = controller;
  activeLocation = formattedLocation;
  activeWeather = null;
  lastError = null;
  setSearchLoading(true, activeLanguage);
  renderLoading(formattedLocation, activeLanguage);

  try {
    const data = await getWeather(formattedLocation, {
      signal: controller.signal,
      language: activeLanguage,
    });

    if (activeRequest !== controller) return;

    activeWeather = processWeatherData(data);
    writeStorage(STORAGE_KEYS.location, formattedLocation);
    renderWeather(activeWeather, activeUnit, activeLanguage);
    setColorTheme(activeThemePreference, activeWeather, activeLanguage);
  } catch (error) {
    if (error.name === "AbortError") return;

    console.error("Weather error:", error);
    lastError = { error, location: formattedLocation };
    renderLastError();
  } finally {
    if (activeRequest === controller) {
      activeRequest = null;
      setSearchLoading(false, activeLanguage);
    }
  }
}

setupSearchForm(search);
setupUnitToggle((unit) => {
  activeUnit = unit;
  writeStorage(STORAGE_KEYS.unit, unit);
  setActiveUnit(unit);

  if (activeWeather) renderWeather(activeWeather, activeUnit, activeLanguage);
  setColorTheme(activeThemePreference, activeWeather, activeLanguage);
});
setupLanguageToggle((language) => {
  activeLanguage = normalizeLanguage(language);
  writeStorage(STORAGE_KEYS.language, activeLanguage);
  setLanguage(activeLanguage);
  setSearchLoading(Boolean(activeRequest), activeLanguage);

  if (activeWeather) {
    renderWeather(activeWeather, activeUnit, activeLanguage);
    setColorTheme(activeThemePreference, activeWeather, activeLanguage);
  } else if (lastError) {
    renderLastError();
  } else if (activeRequest && activeLocation) {
    renderLoading(activeLocation, activeLanguage);
    setColorTheme(activeThemePreference, null, activeLanguage);
  }
});
setupThemeToggle(() => {
  activeThemePreference = getNextThemePreference(activeThemePreference);
  writeStorage(STORAGE_KEYS.theme, activeThemePreference);
  setColorTheme(activeThemePreference, activeWeather, activeLanguage);
});

if (!["celsius", "fahrenheit"].includes(activeUnit)) activeUnit = "celsius";
setLanguage(activeLanguage);
setActiveUnit(activeUnit);
setColorTheme(activeThemePreference, null, activeLanguage);
search(readStorage(STORAGE_KEYS.location) ?? "Medellín");

window.setInterval(() => {
  setColorTheme(activeThemePreference, activeWeather, activeLanguage);
}, 60_000);
