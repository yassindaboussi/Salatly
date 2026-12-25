"use strict";

// Searching every hadith: its title and text in the app's language and in Arabic, with or
// without tashkeel. The texts are prepared once, at the first search.
const { normalizeForSearch } = require("../../utils/search-text");
const { state } = require("./state");

/** @type {string[] | null} */
let texts = null;

/** @param {string} query @returns {number[]} places in data.hadiths */
function searchHadiths(query) {
  texts ??= state.data.hadiths.map((h) =>
    [h.title, h.text, h.ar ?? ""].map(normalizeForSearch).join("\n"),
  );
  const wanted = normalizeForSearch(query);
  if (!wanted) return [];
  return texts.flatMap((text, i) => (text.includes(wanted) ? [i] : []));
}

module.exports = { searchHadiths };
