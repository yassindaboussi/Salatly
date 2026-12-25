"use strict";

// Towns by name, with their coordinates: Open-Meteo's geocoding (https://open-meteo.com, no
// key, free for non-commercial use), which searches the GeoNames database (CC BY 4.0).
const { fetchJson } = require("./http");
const { roundedCoords } = require("../../shared/location");
const { countryName, shownRegion } = require("../../shared/regions");

const API = "https://geocoding-api.open-meteo.com/v1/search";
const TIMEOUT_MS = 8000;
const COUNT = 20;

// GeoNames "populated place" codes that nobody lives in any more
const GONE = new Set(["PPLH", "PPLQ", "PPLW", "PPLCH"]);
const DISTRICT = "PPLX"; // a part of a town

/**
 * @typedef {import("../../shared/location").Place & {
 *   coords: import("../../shared/location").Coords,
 *   county?: string, population: number, isDistrict: boolean }} FoundPlace
 */

/**
 * The place's country and area as the app shows them (shownRegion). The service gives no
 * country name for Gaza, Hebron... ("PS").
 * @param {any} result @param {string} language
 */
function areaOf(result, language) {
  const code = shownRegion(result.country_code);
  const renamed = code !== result.country_code; // its districts are not shown either
  return {
    region: (!renamed && result.admin1) || undefined,
    county: (!renamed && result.admin2) || undefined,
    country: (!renamed && result.country) || countryName(code, language),
    countryCode: code,
  };
}

/**
 * @param {any} result @param {string} language
 * @returns {FoundPlace | null} null for what is not a town (airports, mountains...)
 */
function toPlace(result, language) {
  const kind = String(result?.feature_code ?? "");
  const coords = roundedCoords({
    lat: result?.latitude,
    lng: result?.longitude,
  });
  if (!kind.startsWith("PPL") || GONE.has(kind) || !coords) return null;
  if (!result.name || !/^[A-Z]{2}$/.test(result.country_code)) return null;
  const area = areaOf(result, language);
  if (!area.country) return null;
  return {
    city: result.name,
    ...area,
    country: area.country,
    timeZone: result.timezone || undefined,
    coords,
    population: result.population ?? 0,
    isDistrict: kind === DISTRICT,
  };
}

/**
 * The towns that match, best first. Rejects when the service can't be reached.
 * @param {string} name a town, optionally with its state or country: "Dallas, Georgia"
 * @param {string} [language] of the names in the answer
 * @returns {Promise<FoundPlace[]>}
 */
async function searchPlaces(name, language = "en") {
  const query = new URLSearchParams({
    name,
    language,
    count: String(COUNT),
    format: "json",
  });
  const json = await fetchJson(`${API}?${query}`, { timeoutMs: TIMEOUT_MS });
  const results = Array.isArray(json?.results) ? json.results : [];
  return results
    .map((/** @type {any} */ result) => toPlace(result, language))
    .filter(Boolean);
}

module.exports = { searchPlaces };
