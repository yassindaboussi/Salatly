"use strict";

// The city search box (Settings), through the "search-places" IPC.
const { searchPlaces } = require("./geocoding");
const { placeOf } = require("../../shared/location");
const { regionOf } = require("../../shared/regions");
const log = require("./logger").logger("PlaceSearch");

const MAX_RESULTS = 8;
const MAX_REMEMBERED = 50;
const HIDDEN = /israel|إسرائيل|اسرائيل/i; // hamlets of this name (Mexico, Haiti...)

/** @typedef {import("../../shared/location").Place & { county?: string }} PlaceOption */

/** @type {Map<string, PlaceOption[]>} answers of this run, so retyping asks nothing */
const remembered = new Map();

/**
 * Towns before districts, one line per place shown the same way.
 * @param {import("./geocoding").FoundPlace[]} places
 * @returns {PlaceOption[]}
 */
function toOptions(places) {
  const seen = new Set();
  const isHidden = (/** @type {import("./geocoding").FoundPlace} */ p) =>
    HIDDEN.test(
      [p.city, p.region, p.county, p.country]
        .join(" ")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, ""),
    );
  return [
    ...places.filter((p) => !p.isDistrict),
    ...places.filter((p) => p.isDistrict),
  ]
    .filter((place) => !isHidden(place))
    .filter(({ city, region, county, country }) => {
      const key = [city, region, county, country].join("|");
      return seen.has(key) ? false : seen.add(key);
    })
    .slice(0, MAX_RESULTS)
    .map((place) => ({ ...placeOf(place), county: place.county }));
}

/**
 * "Haifa, Palestine": the service does not know these towns under Palestine, so the name is
 * searched alone and the country checked here.
 * @param {string} query @param {string} language
 */
async function askService(query, language) {
  const [name, country, ...more] = query.split(/[,،]/).map((s) => s.trim());
  if (!name || !country || more.length || regionOf(country) !== "PS")
    return searchPlaces(query.replaceAll("،", ","), language);
  const places = await searchPlaces(name, language);
  return places.filter((p) => p.countryCode === "PS");
}

/**
 * @param {string} query @param {string} language
 * @returns {Promise<PlaceOption[]>}
 */
async function search(query, language) {
  const places = await askService(query, language);
  // "Springfield MA": the service wants a comma before the state
  const parts = /^([^,،]+)\s+([^\s,،]+)$/.exec(query);
  if (places.length || !parts) return toOptions(places);
  return toOptions(await askService(`${parts[1]}, ${parts[2]}`, language));
}

/**
 * The places to choose from; null when the search service can't be reached.
 * @param {string} query @param {string} language
 * @returns {Promise<PlaceOption[] | null>}
 */
async function findPlaces(query, language) {
  const key = `${language}|${query.toLowerCase()}`;
  const known = remembered.get(key);
  if (known) return known;
  try {
    const options = await search(query, language);
    if (remembered.size >= MAX_REMEMBERED) remembered.clear();
    remembered.set(key, options);
    return options;
  } catch (err) {
    log.info("the search failed:", err.message);
    return null;
  }
}

module.exports = { findPlaces };
