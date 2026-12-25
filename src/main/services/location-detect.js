"use strict";

// The place guessed from the IP address. Used by "Auto Detect Location" (settings page and
// the location switcher, through the "detect-location" IPC).
// freeipapi.com: HTTPS, no API key, no sign-up (https://freeipapi.com).
const { fetchJson } = require("./http");
const { cityWithoutDistrict } = require("../../shared/aladhan");
const { roundedCoords } = require("../../shared/location");
const { countryName, shownRegion } = require("../../shared/regions");

const ENDPOINT = "https://free.freeipapi.com/api/json";
const TIMEOUT_MS = 8000;

/** @param {unknown} v */
const textOf = (v) => (typeof v === "string" ? v.trim() : "");

/** @returns {Promise<import("../../shared/location").Place>} */
async function detectLocation() {
  const d = await fetchJson(ENDPOINT, { timeoutMs: TIMEOUT_MS });
  const city = textOf(d?.cityName);
  const country = textOf(d?.countryName);
  if (!city || !country) throw new Error("Detection failed");
  const coords = roundedCoords({ lat: d.latitude, lng: d.longitude });
  const code = textOf(d.countryCode);
  const shown = shownRegion(code);
  const zones = Array.isArray(d.timeZones) ? d.timeZones : [];
  return {
    // "Ann Arbor (Thurston)": the coordinates say where it is, the district adds nothing
    city: (coords && cityWithoutDistrict(city)) || city,
    // under the same country as in the city search (geocoding.js)
    region: (shown === code && textOf(d.regionName)) || undefined,
    country: (shown !== code && countryName(shown, "en")) || country,
    countryCode: shown || undefined,
    // several in a big country: the computer's own clock knows which
    timeZone:
      zones.length === 1
        ? zones[0]
        : Intl.DateTimeFormat().resolvedOptions().timeZone,
    coords,
  };
}

module.exports = { detectLocation };
