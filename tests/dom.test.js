import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = readFileSync(path.join(__dirname, "../public/index.html"), "utf-8");

function mountDocument() {
  const dom = new JSDOM(html);
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
}

mountDocument();

const {
  setupSearchForm,
  setActiveUnit,
  setLanguage,
  setSearchLoading,
  renderLoading,
  renderError,
  renderWeather,
} = await import("../src/modules/dom.js");

beforeEach(() => {
  mountDocument();
});

function submit(form, input, value) {
  input.value = value;
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
}

test("setupSearchForm trims the location, calls onSearch, and clears the input", () => {
  let received = null;
  setupSearchForm((location) => {
    received = location;
  });

  const form = document.querySelector("#search-form");
  const input = document.querySelector("#location-input");
  submit(form, input, "  Bogotá  ");

  assert.equal(received, "Bogotá");
  assert.equal(input.value, "");
});

test("setupSearchForm ignores blank submissions", () => {
  let calls = 0;
  setupSearchForm(() => {
    calls += 1;
  });

  const form = document.querySelector("#search-form");
  const input = document.querySelector("#location-input");
  submit(form, input, "   ");

  assert.equal(calls, 0);
});

test("setActiveUnit marks only the matching toggle button as pressed", () => {
  setActiveUnit("fahrenheit");

  const buttons = [...document.querySelectorAll("[data-unit]")];
  const pressed = buttons.filter((button) => button.getAttribute("aria-pressed") === "true");

  assert.equal(pressed.length, 1);
  assert.equal(pressed[0].dataset.unit, "fahrenheit");
});

test("setLanguage updates the document language, title, and translated text", () => {
  setLanguage("es");

  assert.equal(document.documentElement.lang, "es");
  assert.equal(document.title, "Atmos — Clima y pronóstico");
  assert.equal(
    document.querySelector("#search-button .button-label").textContent,
    "Buscar",
  );
});

test("setLanguage falls back to English for an unsupported language", () => {
  setLanguage("fr");
  assert.equal(document.documentElement.lang, "en");
});

test("setSearchLoading disables the button and swaps its label", () => {
  setSearchLoading(true, "en");

  const form = document.querySelector("#search-form");
  const button = document.querySelector("#search-button");

  assert.equal(form.getAttribute("aria-busy"), "true");
  assert.equal(button.disabled, true);
  assert.equal(button.querySelector(".button-label").textContent, "Searching…");
  assert.equal(button.getAttribute("aria-label"), "Searching…");
});

test("renderLoading marks the display busy and announces the location", () => {
  renderLoading("Tokyo", "en");

  const display = document.querySelector("#weather-display");
  assert.equal(display.getAttribute("aria-busy"), "true");
  assert.match(display.textContent, /Tokyo/);
  assert.match(document.querySelector("#weather-status").textContent, /Tokyo/);
});

test("renderError shows the message and wires the retry button", () => {
  let retried = false;
  renderError({
    title: "Oops",
    message: "Something broke",
    language: "en",
    onRetry: () => {
      retried = true;
    },
  });

  const display = document.querySelector("#weather-display");
  assert.match(display.textContent, /Oops/);
  assert.match(display.textContent, /Something broke/);

  const retryButton = display.querySelector("button");
  retryButton.dispatchEvent(new window.Event("click", { bubbles: true }));
  assert.equal(retried, true);
});

test("renderError without onRetry does not render a retry button", () => {
  renderError({ title: "Nope", message: "No retry here", language: "en" });

  const display = document.querySelector("#weather-display");
  assert.equal(display.querySelector("button"), null);
});

function buildWeather() {
  return {
    location: "Tokyo, Japan",
    timezone: "Asia/Tokyo",
    current: {
      dateTimeEpoch: 1785550800,
      temperature: 25.4,
      feelsLike: 26.1,
      humidity: 60,
      conditions: "Partially cloudy",
      windSpeed: 12.3,
      precipitationProbability: 10,
      uvIndex: 4,
      sunrise: "05:30:00",
      sunset: "18:45:00",
      icon: "partly-cloudy-day",
    },
    forecast: Array.from({ length: 5 }, (_, index) => ({
      date: `2026-08-0${index + 1}`,
      maxTemperature: 28 + index,
      minTemperature: 20 + index,
      conditions: "Clear",
      precipitationProbability: index * 5,
      icon: "clear-day",
    })),
  };
}

test("renderWeather renders the current conditions and a 5-day forecast", () => {
  renderWeather(buildWeather(), "celsius", "en");

  const display = document.querySelector("#weather-display");
  assert.match(display.textContent, /Tokyo, Japan/);
  assert.match(display.textContent, /25°C/);
  assert.equal(display.querySelectorAll(".forecast-card").length, 5);
  assert.equal(document.body.dataset.weather, "cloudy");
  assert.equal(display.getAttribute("aria-busy"), "false");
});

test("renderWeather converts to Fahrenheit when the imperial unit is active", () => {
  renderWeather(buildWeather(), "fahrenheit", "en");

  const display = document.querySelector("#weather-display");
  assert.match(display.textContent, /78°F/);
});
