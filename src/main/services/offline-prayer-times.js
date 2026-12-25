"use strict";

// The backup for prayer times: when Aladhan can't be reached (offline, down, blocked) and the
// month isn't cached, the month is calculated here with the same settings Aladhan used
// (prayer-calc.js). Two things are kept for that, in <userData>/prayer-offline.json:
//   - each location's coordinates (Aladhan's city answers don't include real ones): looked up
//     once, online, with Open-Meteo's geocoding (GeoNames data, free, no key)
//   - the last Aladhan `meta` of each location + method + Asr choice (angles, high-latitude
//     rule, offsets, time zone)
// A location saved with its coordinates and time zone (city search) needs neither: its first
// times can be calculated with prayer-methods.js. Without any of this, nothing is calculated:
// the pages show "no connection".
const { app } = require("electron");
const fs = require("fs");
const path = require("path");
const { searchPlaces } = require("./geocoding");
const { defaultMeta } = require("./prayer-methods");
const { cityWithoutDistrict, locationQuery } = require("../../shared/aladhan");
const { isCoords } = require("../../shared/location");
const { regionOf } = require("../../shared/regions");
const { calculateMonth, isUsableMeta } = require("./prayer-calc");
const log = require("./logger").logger("OfflinePrayerTimes");

/**
 * @typedef {import("../../shared/location").Coords} Coords
 * @typedef {{ city?: string, country?: string, coords?: Coords, timeZone?: string,
 *   prayerMethod?: string | number, asrSchool?: string }} LocationSettings
 * @typedef {{ version: number, places: Record<string, Coords>, profiles: Record<string, any> }} Store
 */

const VERSION = 1;
const MAX_PROFILES = 20;

/** @type {Store | null} */
let store = null;
/** @type {Map<string, Promise<void>>} places looked up this run (one try per run) */
const lookedUp = new Map();

const storeFile = () =>
  path.join(app.getPath("userData"), "prayer-offline.json");

/** @returns {Store} */
function load() {
  if (store) return store;
  try {
    const data = JSON.parse(fs.readFileSync(storeFile(), "utf8"));
    if (data?.version === VERSION && data.places && data.profiles) store = data;
  } catch {
    // nothing saved yet, or unreadable: start empty
  }
  store ??= { version: VERSION, places: {}, profiles: {} };
  return store;
}

// Written to a temporary file and renamed, so a crash mid-write never leaves a broken file.
function save() {
  const file = storeFile();
  try {
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(store));
    fs.renameSync(`${file}.tmp`, file);
  } catch (err) {
    log.warn("saving failed:", err.message);
  }
}

/** @param {LocationSettings} settings */
const placeKey = (settings) =>
  `${settings.city ?? ""}|${settings.country ?? ""}`.toLowerCase();

const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) =>
  String(a ?? "").toLowerCase() === String(b ?? "").toLowerCase();

/**
 * The town that matches: in the right country and Aladhan's time zone; the biggest when
 * several match.
 * @param {import("./geocoding").FoundPlace[]} places
 * @param {string} country @param {string | undefined} timeZone unknown: the country decides
 * @returns {Coords | null}
 */
function pickPlace(places, country, timeZone) {
  const code = regionOf(country);
  const biggest = [...places].sort((a, b) => b.population - a.population);
  const inCountry = biggest.filter((p) =>
    code ? p.countryCode === code : same(p.country, country),
  );
  const best =
    inCountry.find((p) => p.timeZone === timeZone) ??
    inCountry[0] ??
    biggest.find((p) => timeZone && p.timeZone === timeZone);
  return best?.coords ?? null;
}

/**
 * @param {string} city @param {string} country @param {string | undefined} timeZone
 * @returns {Promise<Coords | null>}
 */
const geocode = async (city, country, timeZone) =>
  pickPlace(await searchPlaces(city), country, timeZone);

/**
 * Looks the location's coordinates up once (online). Callers meanwhile share the same try.
 * @param {LocationSettings} settings @param {string} [timeZone]
 * @returns {Promise<void>}
 */
function lookUp(settings, timeZone) {
  const key = placeKey(settings);
  if (load().places[key]) return Promise.resolve();
  let job = lookedUp.get(key);
  if (!job) {
    job = findPlace(settings, timeZone);
    lookedUp.set(key, job);
  }
  return job;
}

/** @param {LocationSettings} settings @param {string | undefined} timeZone */
async function findPlace(settings, timeZone) {
  const key = placeKey(settings);
  const country = settings.country ?? "";
  const short = cityWithoutDistrict(settings.city);
  try {
    const coords =
      (await geocode(settings.city ?? "", country, timeZone)) ??
      (short ? await geocode(short, country, timeZone) : null);
    if (!coords) {
      log.info(`no coordinates found for ${key}`);
      return;
    }
    load().places[key] = coords;
    save();
  } catch (err) {
    lookedUp.delete(key); // try again on a later call
    log.info(`looking up ${key} failed:`, err.message);
  }
}

/**
 * The location's coordinates: saved, or looked up now when `online`.
 * @param {LocationSettings} settings @param {boolean} online
 * @returns {Promise<Coords | null>}
 */
async function coordsOf(settings, online) {
  if (isCoords(settings.coords)) return settings.coords;
  if (online) await lookUp(settings);
  return load().places[placeKey(settings)] ?? null;
}

/**
 * Keeps what's needed to calculate this location's times later. Called with every month
 * Aladhan gave (downloaded or cached).
 * @param {LocationSettings} settings
 * @param {{ meta: any }[]} days
 */
function remember(settings, days) {
  const meta = days[0]?.meta;
  if (!settings?.city || !settings?.country || !isUsableMeta(meta)) return;
  const data = load();
  const key = locationQuery(settings);
  if (JSON.stringify(data.profiles[key]) !== JSON.stringify(meta)) {
    delete data.profiles[key]; // re-added last: the oldest are dropped first
    data.profiles[key] = meta;
    const keys = Object.keys(data.profiles);
    for (const old of keys.slice(0, Math.max(0, keys.length - MAX_PROFILES)))
      delete data.profiles[old];
    save();
  }
  if (!isCoords(settings.coords))
    lookUp(settings, meta.timezone).catch(() => {});
}

/**
 * The month calculated on this computer, or null when the location's coordinates or the
 * settings to use there are not known.
 * @param {LocationSettings} settings
 * @param {number} year @param {number} month 1-12
 */
function calculate(settings, year, month) {
  const data = load();
  const meta = data.profiles[locationQuery(settings)] ?? defaultMeta(settings);
  const coords = settings.coords ?? data.places[placeKey(settings)];
  if (!meta || !coords) return null;
  const days = calculateMonth(meta, coords, year, month);
  if (days) log.info(`calculated ${year}-${month} offline`);
  return days;
}

module.exports = { remember, calculate, coordsOf };
