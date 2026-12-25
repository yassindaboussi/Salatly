/**
 * aladhan.js — shared between main process and renderer.
 *
 * The single place that builds the location part of every Aladhan prayer-time request: the
 * coordinates, or the city's name for a location saved without them (before the city search).
 * (Home page, adhan timer, widget, monthly table, Ramadan page), so all of them ask for
 * the same calculation method and therefore show the same Fajr/Isha times.
 *
 * Calculation method (Settings, prayerMethod): "auto" (the default) sends no `method`, and the
 * API then uses the authority closest to the location (e.g. Tunisia → method 18, France →
 * UOIF, Egypt → Egyptian General Authority, Saudi Arabia → Umm al-Qura). A number picks one
 * of Aladhan's methods (https://api.aladhan.com/v1/methods).
 * Asr (Settings, asrSchool): "standard" (Shafi'i, Maliki, Hanbali: shadow = 1× the object)
 * or "hanafi" (school=1: shadow = 2×). It moves only Asr (and so the end of Dhuhr).
 * Both are part of the request, so each choice has its own cache entry.
 */

"use strict";

const { isCoords } = require("./location");

const ALADHAN_API = "https://api.aladhan.com/v1";

/** Aladhan's method ids the app offers (6 does not exist, 99 is "custom angles"). */
const METHOD_IDS = [
  3, 2, 5, 4, 1, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
  7, 0,
];

/** The method and Asr choices: "", "&method=3", "&school=1"... */
function calculationQuery(settings) {
  const method = settings?.prayerMethod;
  const methodPart = METHOD_IDS.includes(method) ? `&method=${method}` : "";
  const schoolPart = settings?.asrSchool === "hanafi" ? "&school=1" : "";
  return `${methodPart}${schoolPart}`;
}

/**
 * "latitude=…&longitude=…" (or "city=…&country=…") for the saved location, then the method and
 * Asr choices.
 */
function locationQuery(settings) {
  const coords = settings?.coords;
  if (isCoords(coords))
    return `latitude=${coords.lat}&longitude=${coords.lng}${calculationQuery(settings)}`;
  const city = encodeURIComponent(settings?.city ?? "");
  const country = encodeURIComponent(settings?.country ?? "");
  return `city=${city}&country=${country}${calculationQuery(settings)}`;
}

/**
 * "Ann Arbor (Thurston)" -> "Ann Arbor": the location detection may add the district. Only for
 * a name that was not found: "Frankfurt (Oder)" and "Frankfurt" are two different cities.
 * @param {string | undefined} city
 * @returns {string} "" when there is nothing to remove
 */
function cityWithoutDistrict(city) {
  const name = String(city ?? "");
  const short = name.replace(/\s*\(.*$/, "").trim();
  return short === name.trim() ? "" : short;
}

module.exports = {
  ALADHAN_API,
  METHOD_IDS,
  calculationQuery,
  locationQuery,
  cityWithoutDistrict,
};
