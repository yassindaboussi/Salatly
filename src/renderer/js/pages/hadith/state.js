"use strict";

// The hadiths (data/hadith-<lang>.json, made by scripts/build-hadith.js from HadeethEnc.com,
// text unchanged), what the page shows now, and what is kept on this computer: the saved
// hadiths and the last place. A hadith has the same id in every language, but not every hadith
// is translated: only those of the app's language are shown.
const { getLocaleTag } = require("../../core/i18n");

/**
 * explanation: missing while the site has not translated it
 * @typedef {{ id: number, title: string, text: string, ar?: string, explanation?: string,
 *   lessons: string[], words?: [string, string][], grade: string, attribution: string }} Hadith
 * @typedef {{ id: number, title: string, items: number[] }} SubTopic  items: places in hadiths
 * @typedef {SubTopic & { subs: SubTopic[] }} Topic
 * @typedef {{ version: string, topics: Topic[], hadiths: Hadith[] }} HadithData
 */

const SAVED = "saved"; // the "topic" of the saved hadiths
const SAVED_KEY = "hadithSaved"; // ids, the newest first
const PLACE_KEY = "hadithPlace"; // { topic, hadith }: ids

const state = {
  /** @type {HadithData} */
  data: { version: "", topics: [], hadiths: [] },
  /** the open topic or sub-topic's id, or SAVED @type {number | string} */
  topic: 0,
  /** the main topic whose sub-topics are listed, 0 = none */
  expanded: 0,
  query: "",
  /** the hadiths listed now: places in data.hadiths @type {number[]} */
  list: [],
  /** the hadith being read: its place in `list`, -1 = the list is shown */
  reading: -1,
  /** @type {number[]} */
  saved: [],
};

/** @param {string} key */
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null; // unreadable, or no storage
  }
}

/** @param {string} key @param {unknown} value */
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable: kept until the page closes
  }
}

async function loadHadiths() {
  const res = await fetch(`../../data/hadith-${getLocaleTag()}.json`);
  if (!res.ok) throw new Error(`hadiths: ${res.status}`);
  state.data = await res.json();
  const saved = read(SAVED_KEY);
  state.saved = Array.isArray(saved) ? saved.filter(Number.isInteger) : [];
}

/** The main topic an id belongs to (itself, or its parent). @param {number | string} id */
const mainTopicOf = (id) =>
  state.data.topics.find((x) => x.id === id || x.subs.some((s) => s.id === id));

/** @param {number | string} id @returns {SubTopic | undefined} */
function findTopic(id) {
  const main = mainTopicOf(id);
  return main?.id === id ? main : main?.subs.find((s) => s.id === id);
}

/** The saved hadiths that exist in the app's language: places in data.hadiths */
function savedItems() {
  const places = new Map(state.data.hadiths.map((h, i) => [h.id, i]));
  return state.saved.flatMap((id) => places.get(id) ?? []);
}

/** @param {number} id */
const isSaved = (id) => state.saved.includes(id);

/** @param {number} id @returns {boolean} saved now */
function toggleSaved(id) {
  const add = !isSaved(id);
  state.saved = add
    ? [id, ...state.saved]
    : state.saved.filter((x) => x !== id);
  write(SAVED_KEY, state.saved);
  return add;
}

/** @returns {Hadith | undefined} */
const currentHadith = () => state.data.hadiths[state.list[state.reading]];

// A search is not a place to come back to: the topic under it stays.
function rememberPlace() {
  if (state.query.trim()) return;
  write(PLACE_KEY, { topic: state.topic, hadith: currentHadith()?.id ?? null });
}

/** @returns {{ topic: number | string, hadith: number | null }} the topic exists */
function lastPlace() {
  const place = read(PLACE_KEY);
  const known = place && (place.topic === SAVED || findTopic(place.topic));
  return known
    ? { topic: place.topic, hadith: place.hadith ?? null }
    : { topic: state.data.topics[0].id, hadith: null };
}

module.exports = {
  SAVED,
  state,
  loadHadiths,
  mainTopicOf,
  findTopic,
  savedItems,
  isSaved,
  toggleSaved,
  currentHadith,
  rememberPlace,
  lastPlace,
};
