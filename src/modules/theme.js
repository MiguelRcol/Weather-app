export const DEFAULT_THEME_PREFERENCE = "auto";
export const THEME_PREFERENCES = ["auto", "light", "dark"];

export function normalizeThemePreference(preference) {
  return THEME_PREFERENCES.includes(preference)
    ? preference
    : DEFAULT_THEME_PREFERENCE;
}

export function getNextThemePreference(preference) {
  const currentIndex = THEME_PREFERENCES.indexOf(
    normalizeThemePreference(preference),
  );
  return THEME_PREFERENCES[(currentIndex + 1) % THEME_PREFERENCES.length];
}

function parseClockTime(value) {
  if (!value) return null;
  const [hour, minute] = value.split(":").map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  return hour * 60 + minute;
}

function getMinutesAtLocation(date, timezone) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: timezone,
    }).formatToParts(date);
    const hour = Number(parts.find((part) => part.type === "hour")?.value);
    const minute = Number(parts.find((part) => part.type === "minute")?.value);

    if (Number.isFinite(hour) && Number.isFinite(minute)) {
      return hour * 60 + minute;
    }
  } catch {
    // Fall back to the browser's local time when the timezone is unavailable.
  }

  return date.getHours() * 60 + date.getMinutes();
}

export function getDayPeriod(weather = null, date = new Date()) {
  const currentMinutes = getMinutesAtLocation(date, weather?.timezone);
  const sunrise = parseClockTime(weather?.current?.sunrise);
  const sunset = parseClockTime(weather?.current?.sunset);

  if (sunrise !== null && sunset !== null && sunrise < sunset) {
    const dawnStart = Math.max(0, sunrise - 60);
    const morningStart = Math.min(sunset, sunrise + 60);
    const solarNoon = sunrise + (sunset - sunrise) / 2;
    const duskStart = Math.max(solarNoon, sunset - 75);
    const duskEnd = Math.min(24 * 60, sunset + 60);

    if (currentMinutes < dawnStart || currentMinutes >= duskEnd) return "night";
    if (currentMinutes < morningStart) return "dawn";
    if (currentMinutes < solarNoon) return "morning";
    if (currentMinutes < duskStart) return "afternoon";
    return "dusk";
  }

  const hour = Math.floor(currentMinutes / 60);
  if (hour < 5 || hour >= 20) return "night";
  if (hour < 7) return "dawn";
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "dusk";
}

export function isNightAtLocation(weather, date = new Date()) {
  const sunrise = parseClockTime(weather?.current?.sunrise);
  const sunset = parseClockTime(weather?.current?.sunset);
  const currentMinutes = getMinutesAtLocation(date, weather?.timezone);

  if (sunrise !== null && sunset !== null) {
    return currentMinutes < sunrise || currentMinutes >= sunset;
  }

  if (weather?.current?.icon?.includes("night")) return true;
  return currentMinutes < 6 * 60 || currentMinutes >= 18 * 60;
}

export function resolveColorTheme(
  preference = DEFAULT_THEME_PREFERENCE,
  weather = null,
  date = new Date(),
) {
  const normalizedPreference = normalizeThemePreference(preference);
  if (normalizedPreference !== "auto") return normalizedPreference;
  return isNightAtLocation(weather, date) ? "dark" : "light";
}
