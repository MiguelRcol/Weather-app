export function processWeatherData(data) {
  if (!data?.currentConditions || !Array.isArray(data.days)) {
    throw new Error("The weather response is missing required data");
  }

  const current = data.currentConditions;
  const today = data.days[0] ?? {};

  const forecast = data.days.slice(0, 5).map((day) => ({
    date: day.datetime,
    maxTemperature: day.tempmax,
    minTemperature: day.tempmin,
    conditions: day.conditions,
    precipitationProbability: day.precipprob,
    icon: day.icon,
    sunrise: day.sunrise,
    sunset: day.sunset,
  }));

  return {
    location: data.resolvedAddress,
    timezone: data.timezone,
    description: data.description,
    current: {
      dateTimeEpoch: current.datetimeEpoch,
      temperature: current.temp,
      feelsLike: current.feelslike,
      humidity: current.humidity,
      conditions: current.conditions,
      windSpeed: current.windspeed,
      precipitationProbability: current.precipprob ?? today.precipprob,
      uvIndex: current.uvindex,
      sunrise: current.sunrise ?? today.sunrise,
      sunset: current.sunset ?? today.sunset,
      icon: current.icon,
    },
    forecast,
  };
}

// `unit` is the app-wide unit system toggle ("celsius" = metric, "fahrenheit" = imperial),
// reused as-is for wind speed since the app only ever offers one combined system.
export function convertTemperature(celsius, unit = "celsius") {
  if (unit === "fahrenheit") return (celsius * 9) / 5 + 32;
  return celsius;
}

export function convertWindSpeed(kilometersPerHour, unit = "celsius") {
  if (unit === "fahrenheit") return kilometersPerHour * 0.621371;
  return kilometersPerHour;
}

export function formatTemperature(celsius, unit = "celsius") {
  const symbol = unit === "fahrenheit" ? "°F" : "°C";
  return `${Math.round(convertTemperature(celsius, unit))}${symbol}`;
}

export function formatWindSpeed(kilometersPerHour, unit = "celsius") {
  const suffix = unit === "fahrenheit" ? "mph" : "km/h";
  return `${Math.round(convertWindSpeed(kilometersPerHour, unit))} ${suffix}`;
}

const LOWERCASE_LOCATION_WORDS = new Set([
  "and",
  "of",
  "the",
  "da",
  "das",
  "de",
  "del",
  "do",
  "dos",
  "e",
  "la",
  "las",
  "los",
  "y",
]);

function titleCaseLocationWord(word, locale) {
  const lowercaseWord = word.toLocaleLowerCase(locale);
  return lowercaseWord.replace(
    /(^|[-'’])(\p{L})/gu,
    (_, separator, letter) =>
      `${separator}${letter.toLocaleUpperCase(locale)}`,
  );
}

export function formatLocationName(location, locale = "en-US") {
  if (!location) return "";

  return String(location)
    .trim()
    .split(",")
    .map((rawSegment) => {
      const segment = rawSegment.trim().replace(/\s+/g, " ");
      const lowercaseSegment = segment.toLocaleLowerCase(locale);
      const uppercaseSegment = segment.toLocaleUpperCase(locale);
      const isUniformCase =
        segment === lowercaseSegment || segment === uppercaseSegment;

      if (!isUniformCase) return segment;

      return segment
        .split(" ")
        .map((word, index) => {
          const lowercaseWord = word.toLocaleLowerCase(locale);
          if (index > 0 && LOWERCASE_LOCATION_WORDS.has(lowercaseWord)) {
            return lowercaseWord;
          }
          return titleCaseLocationWord(word, locale);
        })
        .join(" ");
    })
    .join(", ");
}

export function formatForecastDate(date, locale = "es-CO") {
  const formatted = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${date}T12:00:00`));

  return formatted.charAt(0).toUpperCase() + formatted.slice(1).replace(/\./g, "");
}

export function formatObservationTime(
  epoch,
  timezone,
  locale = "en-US",
  fallback = "Updated recently",
) {
  if (!epoch) return fallback;

  const formatted = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date(epoch * 1000));

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
