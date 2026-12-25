"use strict";

// Aladhan's calculation settings for a place it was never asked about, so the first times can
// be calculated without it (offline-prayer-times.js). Copied from its answers: the methods'
// angles and authorities (https://api.aladhan.com/v1/methods) and each method's minute offsets.
// Once Aladhan has answered for a location, its own answer is used instead.
const { METHOD_IDS } = require("../../shared/aladhan");
const { distanceKm, isCoords, isTimeZone } = require("../../shared/location");

/**
 * @typedef {{ params: Record<string, string | number>, at?: [number, number],
 *   offset?: Record<string, number> }} Method `at`: where its authority is
 */

/** @type {Record<number, Method>} */
const METHODS = {
  0: {
    params: { Fajr: 16, Isha: 14, Maghrib: 4, Midnight: "JAFARI" },
    at: [34.64, 50.87],
  },
  1: { params: { Fajr: 18, Isha: 18 }, at: [24.86, 67.01] },
  2: { params: { Fajr: 15, Isha: 15 }, at: [39.7, -86.4] },
  3: { params: { Fajr: 18, Isha: 17 }, at: [51.52, -0.14] },
  4: { params: { Fajr: 18.5, Isha: "90 min" }, at: [21.39, 39.86] },
  5: { params: { Fajr: 19.5, Isha: 17.5 }, at: [30.04, 31.24] },
  7: {
    params: { Fajr: 17.7, Isha: 14, Maghrib: 4.5, Midnight: "JAFARI" },
    at: [35.69, 51.39],
  },
  8: { params: { Fajr: 19.5, Isha: "90 min" }, at: [24.13, 53.32] },
  9: { params: { Fajr: 18, Isha: 17.5 }, at: [29.38, 47.98] },
  10: { params: { Fajr: 18, Isha: "90 min" }, at: [25.29, 51.53] },
  11: { params: { Fajr: 20, Isha: 18 }, at: [1.35, 103.82] },
  12: { params: { Fajr: 12, Isha: 12 }, at: [48.86, 2.35] },
  13: {
    params: { Fajr: 18, Isha: 17 },
    at: [39.93, 32.86],
    offset: { Sunrise: -7, Dhuhr: 5, Asr: 4, Maghrib: 7, Sunset: 7 },
  },
  14: { params: { Fajr: 16, Isha: 15 }, at: [54.73, 55.96] },
  15: { params: { shafaq: "general" } },
  16: {
    params: { Fajr: 18.2, Isha: 18.2 },
    at: [25.08, 55.09],
    offset: { Dhuhr: 3, Maghrib: 3, Sunset: 3 },
  },
  17: { params: { Fajr: 20, Isha: 18 }, at: [3.14, 101.69] },
  18: { params: { Fajr: 18, Isha: 18 }, at: [36.81, 10.18] },
  19: { params: { Fajr: 18, Isha: 17 }, at: [36.75, 3.06] },
  20: { params: { Fajr: 20, Isha: 18 }, at: [-6.21, 106.85] },
  21: {
    params: { Fajr: 19, Isha: 17 },
    at: [33.97, -6.85],
    offset: { Dhuhr: 5, Maghrib: 5 },
  },
  22: {
    params: { Fajr: 18, Maghrib: "3 min", Isha: "77 min" },
    at: [38.72, -9.14],
    offset: { Dhuhr: 5 },
  },
  23: { params: { Fajr: 18, Maghrib: "5 min", Isha: 18 }, at: [31.95, 35.92] },
};

const UMM_AL_QURA = 4;
const MOONSIGHTING = 15;

/**
 * The method Aladhan uses when none is asked for: the closest authority, but Umm al-Qura in
 * all of Saudi Arabia (checked on 50 cities).
 * @param {import("../../shared/location").Coords} coords @param {string} timeZone
 */
function automaticMethod(coords, timeZone) {
  if (timeZone === "Asia/Riyadh") return UMM_AL_QURA;
  let best = 3;
  let bestKm = Infinity;
  for (const [id, { at }] of Object.entries(METHODS)) {
    if (!at) continue;
    const km = distanceKm(coords, { lat: at[0], lng: at[1] });
    if (km < bestKm) [best, bestKm] = [Number(id), km];
  }
  return best;
}

/**
 * What Aladhan's `meta` would say for the location, or null when its coordinates or time zone
 * are not known.
 * @param {{ coords?: any, timeZone?: string, prayerMethod?: string | number,
 *   asrSchool?: string }} settings
 */
function defaultMeta({ coords, timeZone, prayerMethod, asrSchool }) {
  if (!isCoords(coords) || !timeZone || !isTimeZone(timeZone)) return null;
  const chosen = Number(prayerMethod);
  const id =
    prayerMethod !== "auto" && METHOD_IDS.includes(chosen)
      ? chosen
      : automaticMethod(coords, timeZone);
  const { params, offset = {} } = METHODS[id];
  return {
    timezone: timeZone,
    method: { id, params },
    latitudeAdjustmentMethod: id === MOONSIGHTING ? "NONE" : "ANGLE_BASED",
    midnightMode: params.Midnight ?? "STANDARD",
    school: asrSchool === "hanafi" ? "HANAFI" : "STANDARD",
    offset,
  };
}

module.exports = { defaultMeta };
