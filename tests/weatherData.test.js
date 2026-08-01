import test from "node:test";
import assert from "node:assert/strict";
import {
  convertTemperature,
  convertWindSpeed,
  formatForecastDate,
  formatLocationName,
  formatTemperature,
  formatWindSpeed,
  processWeatherData,
} from "../src/modules/weatherData.js";

function createWeatherResponse() {
  const days = Array.from({ length: 6 }, (_, index) => ({
    datetime: `2026-08-0${index + 1}`,
    tempmax: 25 + index,
    tempmin: 15 + index,
    conditions: "Parcialmente nublado",
    precipprob: index * 10,
    icon: "partly-cloudy-day",
    sunrise: "06:00:00",
    sunset: "18:10:00",
  }));

  return {
    resolvedAddress: "Medellín, Antioquia, Colombia",
    timezone: "America/Bogota",
    description: "Condiciones similares durante la semana.",
    currentConditions: {
      datetimeEpoch: 1785550800,
      temp: 21.4,
      feelslike: 22.1,
      humidity: 76,
      conditions: "Parcialmente nublado",
      windspeed: 11.2,
      precipprob: 20,
      uvindex: 3,
      sunrise: "06:00:00",
      sunset: "18:10:00",
      icon: "partly-cloudy-day",
    },
    days,
  };
}

test("processWeatherData conserva solo los datos usados por la interfaz", () => {
  const weather = processWeatherData(createWeatherResponse());

  assert.equal(weather.location, "Medellín, Antioquia, Colombia");
  assert.equal(weather.current.temperature, 21.4);
  assert.equal(weather.current.precipitationProbability, 20);
  assert.equal(weather.forecast.length, 5);
  assert.equal(weather.forecast[0].date, "2026-08-01");
});

test("processWeatherData rechaza respuestas incompletas", () => {
  assert.throws(() => processWeatherData({ days: [] }), /missing required data/);
});

test("convierte temperatura y viento al sistema imperial", () => {
  assert.equal(convertTemperature(0, "fahrenheit"), 32);
  assert.ok(Math.abs(convertWindSpeed(10, "fahrenheit") - 6.21371) < 0.00001);
});

test("formatea las unidades para mostrarlas en la interfaz", () => {
  assert.equal(formatTemperature(20.4), "20°C");
  assert.equal(formatTemperature(20, "fahrenheit"), "68°F");
  assert.equal(formatWindSpeed(10), "10 km/h");
  assert.equal(formatWindSpeed(10, "fahrenheit"), "6 mph");
});

test("normaliza nombres de ubicaciones escritos en minúsculas", () => {
  assert.equal(formatLocationName("london"), "London");
  assert.equal(
    formatLocationName("new york, united states"),
    "New York, United States",
  );
  assert.equal(
    formatLocationName("medellín, antioquia, colombia", "es-CO"),
    "Medellín, Antioquia, Colombia",
  );
  assert.equal(formatLocationName("rio de janeiro"), "Rio de Janeiro");
});

test("formatea fechas sin depender de la zona horaria del equipo", () => {
  assert.equal(formatForecastDate("2026-08-01", "en-US"), "Sat, Aug 1");
});
