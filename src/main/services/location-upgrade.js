"use strict";

// Locations saved before the city search have only a name, which Aladhan can no longer always
// find. Each gets its coordinates once, only when there is no doubt about the town: with several
// alike ("Springfield, United States") it stays as saved until the user picks one.
const { searchPlaces } = require("./geocoding");
const store = require("./settings-store");
const { isCoords } = require("../../shared/location");
const { regionOf } = require("../../shared/regions");
const { cityWithoutDistrict } = require("../../shared/aladhan");
const log = require("./logger").logger("Locations");

// A town this much bigger than the others with its name is the one people mean by it
const CLEARLY_BIGGER = 10;

/** @typedef {import("./geocoding").FoundPlace} FoundPlace */

const plain = (/** @type {string} */ name) =>
  name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * @param {FoundPlace[]} places @param {string} city @param {string} code ISO 3166
 * @returns {FoundPlace | null} null when several could be meant
 */
function theOnlyTown(places, city, code) {
  const [first, second] = places
    .filter(
      (p) =>
        !p.isDistrict &&
        p.countryCode === code &&
        plain(p.city) === plain(city),
    )
    .sort((a, b) => b.population - a.population);
  if (!first) return null;
  const alone =
    !second || first.population > second.population * CLEARLY_BIGGER;
  return alone ? first : null;
}

/**
 * @param {(id: string, place: object) => unknown} save the names stay as the user knows them
 */
async function upgradeLocations(save) {
  for (const { id, city, country, coords } of [...store.getLocations()]) {
    const code = regionOf(country);
    if (isCoords(coords) || !code) continue;
    const name = cityWithoutDistrict(city) || city;
    const town = theOnlyTown(await searchPlaces(name), name, code);
    if (!town) continue;
    // edited or deleted meanwhile: the user's choice wins
    const now = store.getLocations().find((l) => l.id === id);
    if (now?.city !== city || now.country !== country || now.coords) continue;
    save(id, {
      city,
      country,
      region: town.region,
      countryCode: code,
      timeZone: town.timeZone,
      coords: town.coords,
    });
    log.info("coordinates added to a saved location");
  }
}

module.exports = { upgradeLocations };
