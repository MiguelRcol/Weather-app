import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_LANGUAGE,
  getLocale,
  normalizeLanguage,
  translate,
} from "../src/modules/i18n.js";

test("inglés es el idioma predeterminado", () => {
  assert.equal(DEFAULT_LANGUAGE, "en");
  assert.equal(normalizeLanguage(null), "en");
  assert.equal(getLocale("en"), "en-US");
});

test("traduce textos e interpola valores en ambos idiomas", () => {
  assert.equal(
    translate("loading.title", "en", { location: "London" }),
    "Searching weather for London",
  );
  assert.equal(
    translate("loading.title", "es", { location: "Medellín" }),
    "Buscando el clima de Medellín",
  );
});

test("un idioma no soportado vuelve a inglés", () => {
  assert.equal(normalizeLanguage("fr"), "en");
  assert.equal(translate("search.button", "fr"), "Search");
});
