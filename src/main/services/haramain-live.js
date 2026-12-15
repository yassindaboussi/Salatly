"use strict";

// The live broadcasts from the Two Holy Mosques: the official channels of the Saudi Broadcasting
// Authority on YouTube (Quran TV from al-Masjid al-Haram, Sunnah TV from al-Masjid an-Nabawi).
// Sunnah TV sometimes stops for hours, so Madina has a backup channel that re-streams it 24/7.
// A channel's live video changes when a broadcast restarts, so its id is read from the
// channel's /live or /streams page (kept 30 minutes). The page plays it in YouTube's embedded player.
const log = require("./logger").logger("Live");

/**
 * Tried in order: the official channel first. A backup channel runs several live streams
 * (Makkah and Madina), so its stream is picked by its title.
 * @type {Record<string, { channel: string, title?: RegExp }[]>}
 */
const CHANNELS = {
  makkah: [{ channel: "UCos52azQNBgW63_9uDJoPDA" }], // youtube.com/@SaudiQuranTv
  madina: [
    { channel: "UCROKYPep-UuODNwyipe6JMw" }, // youtube.com/@SaudiSunnahTv
    // youtube.com/@NaimatIslamic: a 24/7 re-stream of Sunnah TV
    {
      channel: "UCFrVnrQF6kTrkDdFZoT9CTQ",
      title: /medina|madinah|النبوية|المدينة/i,
    },
  ],
};
const KEEP_MS = 30 * 60 * 1000;
const TIMEOUT_MS = 12000;
const VIDEO_ID = /^[\w-]{11}$/;

/** @typedef {{ id: string, backup: boolean }} LiveVideo */
/** @type {Map<string, LiveVideo & { at: number }>} */
const known = new Map();

/** The id of the video the /live page shows, if it is live now. @param {string} page */
function liveIdIn(page) {
  // the page's player data: "videoDetails":{"videoId":"…",…"isLive":true
  const details = page.match(/"videoDetails":\{"videoId":"([\w-]{11})"/);
  const isLive = /"isLive(Now)?":true/.test(page);
  return details && isLive && VIDEO_ID.test(details[1]) ? details[1] : null;
}

/**
 * The id of the live stream whose title matches, from the channel's /streams page.
 * @param {string} page @param {RegExp} title
 */
function liveIdByTitle(page, title) {
  // each video is a "lockupViewModel"; a live one has the LIVE badge on its picture
  for (const item of page.split('"lockupViewModel":').slice(1)) {
    const id = item.match(/"contentId":"([\w-]{11})"/)?.[1];
    const name = item.match(/"title":\{"content":"([^"]*)"/)?.[1] ?? "";
    if (id && item.includes("BADGE_STYLE_LIVE") && title.test(name)) return id;
  }
  return null;
}

/**
 * @param {{ channel: string, title?: RegExp }} source
 * @returns {Promise<string | null>} null: not live now
 */
async function liveIdOf({ channel, title }) {
  const tab = title ? "streams" : "live";
  const res = await fetch(`https://www.youtube.com/channel/${channel}/${tab}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    // SOCS: the cookie-consent answer, so a European connection gets the page, not the form
    headers: { "Accept-Language": "en", Cookie: "SOCS=CAI" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const page = await res.text();
  return title ? liveIdByTitle(page, title) : liveIdIn(page);
}

/**
 * @param {string} key "makkah" | "madina"
 * @returns {Promise<LiveVideo | null>} null when no channel is live
 */
async function getLiveVideo(key) {
  const channels = CHANNELS[/** @type {keyof typeof CHANNELS} */ (key)];
  if (!channels) return null;
  const saved = known.get(key);
  if (saved && Date.now() - saved.at < KEEP_MS) {
    return { id: saved.id, backup: saved.backup };
  }
  let reached = false;
  for (const [i, channel] of channels.entries()) {
    try {
      const id = await liveIdOf(channel);
      reached = true;
      if (!id) continue;
      const found = { id, backup: i > 0 };
      known.set(key, { ...found, at: Date.now() });
      return found;
    } catch (err) {
      log.warn(`the ${key} live video could not be found:`, err.message);
    }
  }
  // YouTube answered "not live": an old id would only show "recording not available"
  if (reached) known.delete(key);
  // no answer at all (connection problem): the last video found, if any
  return !reached && saved ? { id: saved.id, backup: saved.backup } : null;
}

module.exports = { getLiveVideo, liveIdIn, liveIdByTitle };
