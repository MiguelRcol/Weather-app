const API_KEY = process.env.VISUAL_CROSSING_API_KEY;

const BASE_URL =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline";

export class WeatherApiError extends Error {
  constructor(message, code, status = null) {
    super(message);
    this.name = "WeatherApiError";
    this.code = code;
    this.status = status;
  }
}

function getErrorForStatus(status) {
  if (status === 400 || status === 404) {
    return new WeatherApiError("Location not found", "NOT_FOUND", status);
  }

  if (status === 401 || status === 403) {
    return new WeatherApiError("Invalid API credentials", "AUTH", status);
  }

  if (status === 429) {
    return new WeatherApiError("Request limit reached", "RATE_LIMIT", status);
  }

  if (status >= 500) {
    return new WeatherApiError("Weather service unavailable", "SERVER", status);
  }

  return new WeatherApiError("Weather request failed", "REQUEST", status);
}

export async function getWeather(location, { signal, language = "en" } = {}) {
  if (!API_KEY) {
    throw new WeatherApiError(
      "Missing VISUAL_CROSSING_API_KEY",
      "CONFIG",
    );
  }

  const encodedLocation = encodeURIComponent(location);
  const params = new URLSearchParams({
    unitGroup: "metric",
    include: "current,days",
    key: API_KEY,
    contentType: "json",
    lang: language === "es" ? "es" : "en",
  });
  const url = `${BASE_URL}/${encodedLocation}?${params}`;

  let response;

  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new WeatherApiError("Network request failed", "NETWORK");
  }

  if (!response.ok) {
    throw getErrorForStatus(response.status);
  }

  try {
    return await response.json();
  } catch {
    throw new WeatherApiError("Invalid weather response", "RESPONSE");
  }
}
