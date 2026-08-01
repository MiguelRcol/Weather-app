import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_THEME_PREFERENCE,
  getDayPeriod,
  getNextThemePreference,
  isNightAtLocation,
  normalizeThemePreference,
  resolveColorTheme,
} from "../src/modules/theme.js";

const tokyoWeather = {
  timezone: "Asia/Tokyo",
  current: {
    sunrise: "04:48:00",
    sunset: "18:45:00",
    icon: "partly-cloudy-day",
  },
};

test("automatic is the default theme preference", () => {
  assert.equal(DEFAULT_THEME_PREFERENCE, "auto");
  assert.equal(normalizeThemePreference("unknown"), "auto");
});

test("automatic mode uses sunrise, sunset, and the location timezone", () => {
  const morningInTokyo = new Date("2026-08-01T01:00:00Z");
  const eveningInTokyo = new Date("2026-08-01T11:00:00Z");

  assert.equal(isNightAtLocation(tokyoWeather, morningInTokyo), false);
  assert.equal(isNightAtLocation(tokyoWeather, eveningInTokyo), true);
  assert.equal(resolveColorTheme("auto", tokyoWeather, morningInTokyo), "light");
  assert.equal(resolveColorTheme("auto", tokyoWeather, eveningInTokyo), "dark");
});

test("the atmosphere follows the solar period at the selected location", () => {
  assert.equal(getDayPeriod(tokyoWeather, new Date("2026-08-01T19:00:00Z")), "dawn");
  assert.equal(getDayPeriod(tokyoWeather, new Date("2026-08-01T22:00:00Z")), "morning");
  assert.equal(getDayPeriod(tokyoWeather, new Date("2026-08-02T05:00:00Z")), "afternoon");
  assert.equal(getDayPeriod(tokyoWeather, new Date("2026-08-02T09:30:00Z")), "dusk");
  assert.equal(getDayPeriod(tokyoWeather, new Date("2026-08-02T12:00:00Z")), "night");
});

test("manual preferences override the automatic location theme", () => {
  const morningInTokyo = new Date("2026-08-01T01:00:00Z");

  assert.equal(resolveColorTheme("dark", tokyoWeather, morningInTokyo), "dark");
  assert.equal(resolveColorTheme("light", tokyoWeather, morningInTokyo), "light");
});

test("the theme button cycles through auto, light, and dark", () => {
  assert.equal(getNextThemePreference("auto"), "light");
  assert.equal(getNextThemePreference("light"), "dark");
  assert.equal(getNextThemePreference("dark"), "auto");
});
