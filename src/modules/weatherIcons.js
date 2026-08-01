import clearDay from "../assets/icons/clear-day.svg";
import clearNight from "../assets/icons/clear-night.svg";
import cloudy from "../assets/icons/cloudy.svg";
import fog from "../assets/icons/fog.svg";
import partlyCloudyDay from "../assets/icons/partly-cloudy-day.svg";
import partlyCloudyNight from "../assets/icons/partly-cloudy-night.svg";
import rain from "../assets/icons/rain.svg";
import snow from "../assets/icons/snow.svg";
import thunder from "../assets/icons/thunder.svg";
import wind from "../assets/icons/wind.svg";

const ICONS = {
  "clear-day": clearDay,
  "clear-night": clearNight,
  cloudy,
  fog,
  "partly-cloudy-day": partlyCloudyDay,
  "partly-cloudy-night": partlyCloudyNight,
  rain,
  "showers-day": rain,
  "showers-night": rain,
  snow,
  "snow-showers-day": snow,
  "snow-showers-night": snow,
  "thunder-rain": thunder,
  "thunder-showers-day": thunder,
  "thunder-showers-night": thunder,
  wind,
};

const LABELS = {
  en: {
    "clear-day": "Clear sky",
    "clear-night": "Clear night",
    cloudy: "Cloudy",
    fog: "Fog",
    "partly-cloudy-day": "Partly cloudy",
    "partly-cloudy-night": "Partly cloudy night",
    rain: "Rain",
    "showers-day": "Rain showers",
    "showers-night": "Night showers",
    snow: "Snow",
    "snow-showers-day": "Snow showers",
    "snow-showers-night": "Night snow showers",
    "thunder-rain": "Thunderstorm",
    "thunder-showers-day": "Thunderstorms",
    "thunder-showers-night": "Night thunderstorms",
    wind: "Windy",
  },
  es: {
    "clear-day": "Cielo despejado",
    "clear-night": "Noche despejada",
    cloudy: "Nublado",
    fog: "Niebla",
    "partly-cloudy-day": "Parcialmente nublado",
    "partly-cloudy-night": "Noche parcialmente nublada",
    rain: "Lluvia",
    "showers-day": "Lluvias",
    "showers-night": "Lluvias nocturnas",
    snow: "Nieve",
    "snow-showers-day": "Nevadas",
    "snow-showers-night": "Nevadas nocturnas",
    "thunder-rain": "Tormenta eléctrica",
    "thunder-showers-day": "Tormentas",
    "thunder-showers-night": "Tormentas nocturnas",
    wind: "Viento",
  },
};

export function getWeatherIcon(iconCode) {
  return ICONS[iconCode] ?? cloudy;
}

export function getWeatherLabel(iconCode, fallback = "Weather conditions", language = "en") {
  return LABELS[language]?.[iconCode] ?? LABELS.en[iconCode] ?? fallback;
}

export function getWeatherTheme(iconCode = "") {
  if (iconCode.includes("night")) return "night";
  if (iconCode.includes("thunder")) return "storm";
  if (iconCode.includes("rain") || iconCode.includes("showers")) return "rain";
  if (iconCode.includes("snow")) return "snow";
  if (iconCode === "clear-day") return "clear";
  return "cloudy";
}
