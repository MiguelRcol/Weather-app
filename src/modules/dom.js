import {
  formatForecastDate,
  formatLocationName,
  formatObservationTime,
  formatTemperature,
  formatWindSpeed,
} from "./weatherData.js";
import {
  getWeatherIcon,
  getWeatherLabel,
  getWeatherTheme,
} from "./weatherIcons.js";
import {
  getLocale,
  normalizeLanguage,
  translate,
} from "./i18n.js";
import {
  getDayPeriod,
  normalizeThemePreference,
  resolveColorTheme,
} from "./theme.js";

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createWeatherImage(iconCode, className, language) {
  const image = createElement("img", className);
  image.src = getWeatherIcon(iconCode);
  image.alt = getWeatherLabel(
    iconCode,
    translate("weather.conditionFallback", language),
    language,
  );
  image.width = 96;
  image.height = 96;
  return image;
}

function getDisplay() {
  return document.querySelector("#weather-display");
}

function setStatus(message) {
  document.querySelector("#weather-status").textContent = message;
}

function getCondition(iconCode, fallback, language) {
  return getWeatherLabel(
    iconCode,
    fallback || translate("weather.conditionFallback", language),
    language,
  );
}

function displayValue(value, suffix = "") {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${Math.round(value)}${suffix}`;
}

function formatClockTime(value) {
  if (!value) return "—";
  return value.slice(0, 5);
}

function createMetric(label, value) {
  const wrapper = createElement("div", "metric");
  wrapper.append(
    createElement("dt", "metric-label", label),
    createElement("dd", "metric-value", value),
  );
  return wrapper;
}

export function setupSearchForm(onSearch) {
  const form = document.querySelector("#search-form");
  const input = document.querySelector("#location-input");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const location = input.value.trim();
    if (!location) return;

    onSearch(location);
    input.value = "";
  });
}

export function setupUnitToggle(onChange) {
  document.querySelector("#unit-toggle").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-unit]");
    if (!button) return;
    onChange(button.dataset.unit);
  });
}

export function setupLanguageToggle(onChange) {
  document.querySelector("#language-toggle").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-language]");
    if (!button) return;
    onChange(button.dataset.language);
  });
}

export function setupThemeToggle(onChange) {
  document.querySelector("#theme-toggle").addEventListener("click", onChange);
}

export function setActiveUnit(unit) {
  document.querySelectorAll("[data-unit]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.unit === unit));
  });
}

export function setLanguage(language) {
  const normalizedLanguage = normalizeLanguage(language);
  document.documentElement.lang = normalizedLanguage;
  document.title = translate("document.title", normalizedLanguage);

  const description = document.querySelector('meta[name="description"]');
  description.content = translate("document.description", normalizedLanguage);

  document.querySelectorAll("[data-language]").forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.language === normalizedLanguage),
    );
  });

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = translate(element.dataset.i18n, normalizedLanguage);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = translate(
      element.dataset.i18nPlaceholder,
      normalizedLanguage,
    );
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute(
      "aria-label",
      translate(element.dataset.i18nAriaLabel, normalizedLanguage),
    );
  });
}

export function setColorTheme(preference, weather = null, language = "en") {
  const normalizedPreference = normalizeThemePreference(preference);
  const resolvedTheme = resolveColorTheme(normalizedPreference, weather);
  const button = document.querySelector("#theme-toggle");
  const mode = translate(`theme.${normalizedPreference}`, language);
  const label = translate("theme.buttonLabel", language, { mode });
  const themeColor = document.querySelector('meta[name="theme-color"]');

  document.body.dataset.colorTheme = resolvedTheme;
  document.body.dataset.dayPeriod = getDayPeriod(weather);
  themeColor.content = resolvedTheme === "dark" ? "#0f172a" : "#dbeafe";
  button.dataset.themePreference = normalizedPreference;
  button.setAttribute("aria-label", label);
  button.title = label;

  button.querySelectorAll("[data-theme-icon]").forEach((icon) => {
    icon.toggleAttribute("hidden", icon.dataset.themeIcon !== resolvedTheme);
  });
  button.querySelector(".theme-auto-badge").hidden =
    normalizedPreference !== "auto";

  return resolvedTheme;
}

export function setSearchLoading(isLoading, language = "en") {
  const form = document.querySelector("#search-form");
  const button = document.querySelector("#search-button");
  const label = button.querySelector(".button-label");

  form.setAttribute("aria-busy", String(isLoading));
  button.disabled = isLoading;
  label.textContent = translate(
    isLoading ? "search.loadingButton" : "search.button",
    language,
  );
  button.setAttribute("aria-label", label.textContent);
}

export function renderLoading(location, language = "en") {
  const display = getDisplay();
  const loader = createElement("div", "loading-card glass-card");
  const spinner = createElement("span", "spinner");
  spinner.setAttribute("aria-hidden", "true");
  loader.append(
    spinner,
    createElement(
      "p",
      "loading-title",
      translate("loading.title", language, { location }),
    ),
    createElement("p", "loading-copy", translate("loading.copy", language)),
  );

  display.setAttribute("aria-busy", "true");
  display.replaceChildren(loader);
  setStatus(translate("loading.status", language, { location }));
}

export function renderError({ title, message, onRetry = null, language = "en" }) {
  const display = getDisplay();
  const card = createElement("div", "error-card glass-card");
  const icon = createElement("span", "error-icon", "!");
  icon.setAttribute("aria-hidden", "true");

  card.append(
    icon,
    createElement("h2", "error-title", title),
    createElement("p", "error-message", message),
  );

  if (onRetry) {
    const retryButton = createElement(
      "button",
      "secondary-button",
      translate("errors.retry", language),
    );
    retryButton.type = "button";
    retryButton.addEventListener("click", onRetry);
    card.appendChild(retryButton);
  }

  document.body.dataset.weather = "default";
  display.setAttribute("aria-busy", "false");
  display.replaceChildren(card);
  setStatus(`${title}. ${message}`);
}

export function renderWeather(weather, unit = "celsius", language = "en") {
  const display = getDisplay();
  const locale = getLocale(language);
  const currentCard = createElement("article", "current-card glass-card");
  const locationBlock = createElement("div", "location-block");
  const formattedLocation = formatLocationName(weather.location, locale);
  const heading = createElement("h2", "location-name", formattedLocation);
  heading.id = "weather-heading";
  locationBlock.append(
    createElement(
      "p",
      "card-eyebrow",
      translate("weather.current", language),
    ),
    heading,
    createElement(
      "p",
      "observation-time",
      formatObservationTime(
        weather.current.dateTimeEpoch,
        weather.timezone,
        locale,
        translate("weather.updatedRecently", language),
      ),
    ),
  );

  const currentHero = createElement("div", "current-hero");
  const temperatureBlock = createElement("div", "temperature-block");
  temperatureBlock.append(
    createElement(
      "p",
      "current-temperature",
      formatTemperature(weather.current.temperature, unit),
    ),
    createElement(
      "p",
      "current-condition",
      getCondition(weather.current.icon, weather.current.conditions, language),
    ),
  );
  currentHero.append(
    createWeatherImage(weather.current.icon, "current-icon", language),
    temperatureBlock,
  );

  const metrics = createElement("dl", "metrics-grid");
  metrics.append(
    createMetric(
      translate("weather.feelsLike", language),
      formatTemperature(weather.current.feelsLike, unit),
    ),
    createMetric(
      translate("weather.humidity", language),
      displayValue(weather.current.humidity, "%"),
    ),
    createMetric(
      translate("weather.wind", language),
      formatWindSpeed(weather.current.windSpeed, unit),
    ),
    createMetric(
      translate("weather.rainChance", language),
      displayValue(weather.current.precipitationProbability, "%"),
    ),
    createMetric(
      translate("weather.uvIndex", language),
      displayValue(weather.current.uvIndex),
    ),
    createMetric(
      translate("weather.sun", language),
      `${formatClockTime(weather.current.sunrise)} – ${formatClockTime(weather.current.sunset)}`,
    ),
  );

  const currentTop = createElement("div", "current-top");
  currentTop.append(locationBlock, currentHero);
  currentCard.append(currentTop, metrics);

  const forecastSection = createElement("section", "forecast-section");
  const forecastHeader = createElement("div", "section-heading");
  forecastHeader.append(
    createElement(
      "p",
      "card-eyebrow",
      translate("weather.planWeek", language),
    ),
    createElement(
      "h3",
      "forecast-title",
      translate("weather.forecastTitle", language),
    ),
  );

  const forecastList = createElement("ul", "forecast-list");
  weather.forecast.forEach((day, index) => {
    const item = createElement("li", "forecast-card");
    const date =
      index === 0
        ? translate("weather.today", language)
        : formatForecastDate(day.date, locale);
    const temperatureRow = createElement("p", "forecast-temperature");
    temperatureRow.append(
      createElement("strong", null, formatTemperature(day.maxTemperature, unit)),
      createElement("span", null, formatTemperature(day.minTemperature, unit)),
    );

    const rainValue = displayValue(day.precipitationProbability, "%");
    item.append(
      createElement("p", "forecast-date", date),
      createWeatherImage(day.icon, "forecast-icon", language),
      createElement(
        "p",
        "forecast-condition",
        getCondition(day.icon, day.conditions, language),
      ),
      temperatureRow,
      createElement(
        "p",
        "forecast-rain",
        translate("weather.rain", language, { value: rainValue }),
      ),
    );
    forecastList.appendChild(item);
  });

  forecastSection.append(forecastHeader, forecastList);
  document.body.dataset.weather = getWeatherTheme(weather.current.icon);
  display.setAttribute("aria-busy", "false");
  display.replaceChildren(currentCard, forecastSection);
  setStatus(translate("status.loaded", language, { location: formattedLocation }));
}
