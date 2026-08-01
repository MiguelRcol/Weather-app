import test, { afterEach } from "node:test";
import assert from "node:assert/strict";

process.env.VISUAL_CROSSING_API_KEY = "test-api-key";

const { getWeather } = await import("../src/modules/weatherApi.js");
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("getWeather codifica la ubicación y usa inglés de forma predeterminada", async () => {
  let requestedUrl;
  globalThis.fetch = async (url) => {
    requestedUrl = url;
    return new Response(JSON.stringify({ resolvedAddress: "Medellín" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  const response = await getWeather("Medellín, Colombia");

  assert.equal(response.resolvedAddress, "Medellín");
  assert.match(requestedUrl, /Medell%C3%ADn%2C%20Colombia/);
  assert.match(requestedUrl, /unitGroup=metric/);
  assert.match(requestedUrl, /lang=en/);
});

test("getWeather puede solicitar las condiciones en español", async () => {
  let requestedUrl;
  globalThis.fetch = async (url) => {
    requestedUrl = url;
    return new Response("{}", { status: 200 });
  };

  await getWeather("Medellín", { language: "es" });

  assert.match(requestedUrl, /lang=es/);
});

test("getWeather clasifica una ubicación inválida", async () => {
  globalThis.fetch = async () => new Response("", { status: 400 });

  await assert.rejects(getWeather("ciudad inexistente"), (error) => {
    assert.equal(error.code, "NOT_FOUND");
    assert.equal(error.status, 400);
    return true;
  });
});

test("getWeather clasifica fallos de conexión", async () => {
  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch");
  };

  await assert.rejects(getWeather("Medellín"), (error) => {
    assert.equal(error.code, "NETWORK");
    return true;
  });
});
