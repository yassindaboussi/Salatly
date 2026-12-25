"use strict";

// The first day of the week. "auto" follows the saved location's country, from the week data
// built into the browser (Unicode CLDR, Intl.Locale#getWeekInfo), as the calendars of Windows,
// macOS and Android do: Tunisia, Morocco, France, Türkiye → Monday; Saudi Arabia, Pakistan,
// the US → Sunday; Egypt, Algeria, Iraq → Saturday. Settings can choose one of those instead.

const { regionOf } = require("../../../shared/regions");

/** Date#getDay numbers: 0 = Sunday … 6 = Saturday */
const CHOSEN = { sat: 6, sun: 0, mon: 1 };
const MONDAY = 1; // ISO 8601, and CLDR's default for the countries it has no rule for

/**
 * CLDR's first day of the week in a country, as a Date#getDay number; null when unknown.
 * @param {string} region ISO 3166 code
 */
function regionFirstDay(region) {
  try {
    /** @type {any} getWeekInfo is newer than TypeScript's lib */
    const locale = new Intl.Locale(`und-${region}`);
    const info = locale.getWeekInfo?.() ?? locale.weekInfo;
    return Number.isInteger(info?.firstDay) ? info.firstDay % 7 : null;
  } catch {
    return null;
  }
}

/**
 * The first day of the week for the saved settings, as a Date#getDay number (0 = Sunday).
 * @param {{ weekStart?: string, country?: string, countryCode?: string }} settings
 */
function firstDayOfWeek(settings) {
  const chosen = settings?.weekStart;
  if (chosen === "sat" || chosen === "sun" || chosen === "mon") {
    return CHOSEN[chosen];
  }
  const region =
    settings?.countryCode ??
    (settings?.country ? regionOf(settings.country) : null);
  const day = region ? regionFirstDay(region) : null;
  return day ?? MONDAY;
}

module.exports = { firstDayOfWeek };
