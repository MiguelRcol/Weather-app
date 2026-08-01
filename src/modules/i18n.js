export const DEFAULT_LANGUAGE = "en";
export const SUPPORTED_LANGUAGES = ["en", "es"];

const LOCALES = {
  en: "en-US",
  es: "es-CO",
};

const TRANSLATIONS = {
  en: {
    "document.title": "Atmos — Weather and forecast",
    "document.description":
      "Check current weather conditions and a five-day forecast for any city.",
    "brand.home": "Atmos, home",
    "language.label": "Language",
    "units.label": "Temperature unit",
    "theme.auto": "Automatic",
    "theme.light": "Light",
    "theme.dark": "Dark",
    "theme.buttonLabel": "Current theme: {mode}. Click to change it.",
    "hero.eyebrow": "Accurate forecasts, no complications",
    "hero.title": "What's the weather like?",
    "hero.copy":
      "Search any city and plan your day with current conditions and a five-day forecast.",
    "search.label": "Search for a city or location",
    "search.placeholder": "E.g. New York, London or Tokyo",
    "search.button": "Search",
    "search.loadingButton": "Searching…",
    "footer.data": "Weather data provided by Visual Crossing",
    "loading.title": "Searching weather for {location}",
    "loading.copy": "Checking the latest conditions…",
    "loading.status": "Searching weather for {location}",
    "errors.config.title": "The app needs to be configured",
    "errors.config.message":
      "Add your Visual Crossing key to the .env file and restart the server.",
    "errors.notFound.title": "We couldn't find that location",
    "errors.notFound.message":
      "Check the spelling of “{location}” or try a nearby city.",
    "errors.auth.title": "We couldn't connect to the service",
    "errors.auth.message":
      "The weather API key is invalid. Check the project configuration.",
    "errors.rateLimit.title": "Too many searches for now",
    "errors.rateLimit.message":
      "The service limit has been reached. Wait a few minutes and try again.",
    "errors.network.title": "You appear to be offline",
    "errors.network.message": "Check your internet connection and try again.",
    "errors.server.title": "The service is unavailable",
    "errors.server.message":
      "The weather provider is having problems. Please try again later.",
    "errors.default.title": "We couldn't load the weather",
    "errors.default.message": "Something unexpected happened. Please try again.",
    "errors.retry": "Try again",
    "weather.current": "Current weather",
    "weather.feelsLike": "Feels like",
    "weather.humidity": "Humidity",
    "weather.wind": "Wind",
    "weather.rainChance": "Rain chance",
    "weather.uvIndex": "UV index",
    "weather.sun": "Sun",
    "weather.planWeek": "Plan your week",
    "weather.forecastTitle": "5-day forecast",
    "weather.today": "Today",
    "weather.rain": "Rain {value}",
    "weather.conditionFallback": "Weather conditions",
    "weather.updatedRecently": "Updated recently",
    "status.loaded": "Weather for {location} loaded successfully",
  },
  es: {
    "document.title": "Atmos — Clima y pronóstico",
    "document.description":
      "Consulta el clima actual y el pronóstico de los próximos cinco días.",
    "brand.home": "Atmos, inicio",
    "language.label": "Idioma",
    "units.label": "Unidad de temperatura",
    "theme.auto": "Automático",
    "theme.light": "Claro",
    "theme.dark": "Oscuro",
    "theme.buttonLabel": "Tema actual: {mode}. Presiona para cambiarlo.",
    "hero.eyebrow": "Pronóstico preciso, sin complicaciones",
    "hero.title": "¿Qué tiempo hace?",
    "hero.copy":
      "Busca cualquier ciudad y planea tu día con el clima actual y los próximos cinco días.",
    "search.label": "Buscar ciudad o ubicación",
    "search.placeholder": "Ej. Medellín, Bogotá o Madrid",
    "search.button": "Buscar",
    "search.loadingButton": "Buscando…",
    "footer.data": "Datos meteorológicos de Visual Crossing",
    "loading.title": "Buscando el clima de {location}",
    "loading.copy": "Consultando las condiciones más recientes…",
    "loading.status": "Buscando el clima de {location}",
    "errors.config.title": "Falta configurar la aplicación",
    "errors.config.message":
      "Agrega tu clave de Visual Crossing al archivo .env y reinicia el servidor.",
    "errors.notFound.title": "No encontramos esa ubicación",
    "errors.notFound.message":
      "Revisa cómo escribiste “{location}” o intenta con una ciudad cercana.",
    "errors.auth.title": "No pudimos conectarnos al servicio",
    "errors.auth.message":
      "La clave meteorológica no es válida. Revisa la configuración del proyecto.",
    "errors.rateLimit.title": "Demasiadas búsquedas por ahora",
    "errors.rateLimit.message":
      "Se alcanzó el límite del servicio. Espera unos minutos e inténtalo nuevamente.",
    "errors.network.title": "Parece que no tienes conexión",
    "errors.network.message": "Comprueba tu acceso a internet y vuelve a intentarlo.",
    "errors.server.title": "El servicio no está disponible",
    "errors.server.message":
      "El proveedor del clima está teniendo problemas. Inténtalo más tarde.",
    "errors.default.title": "No pudimos cargar el clima",
    "errors.default.message": "Ocurrió un problema inesperado. Inténtalo nuevamente.",
    "errors.retry": "Intentar de nuevo",
    "weather.current": "Clima actual",
    "weather.feelsLike": "Sensación",
    "weather.humidity": "Humedad",
    "weather.wind": "Viento",
    "weather.rainChance": "Prob. de lluvia",
    "weather.uvIndex": "Índice UV",
    "weather.sun": "Sol",
    "weather.planWeek": "Planea tu semana",
    "weather.forecastTitle": "Pronóstico de 5 días",
    "weather.today": "Hoy",
    "weather.rain": "Lluvia {value}",
    "weather.conditionFallback": "Estado del tiempo",
    "weather.updatedRecently": "Actualizado recientemente",
    "status.loaded": "Clima de {location} cargado correctamente",
  },
};

export function normalizeLanguage(language) {
  return SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
}

export function getLocale(language) {
  return LOCALES[normalizeLanguage(language)];
}

export function translate(key, language = DEFAULT_LANGUAGE, values = {}) {
  const normalizedLanguage = normalizeLanguage(language);
  const template =
    TRANSLATIONS[normalizedLanguage][key] ?? TRANSLATIONS[DEFAULT_LANGUAGE][key] ?? key;

  return Object.entries(values).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
    template,
  );
}
