"use strict";

// The list in the main column: the hadiths of the open topic, the saved ones or the search
// results. A row shows the hadith's title, its grade and who reported it, as the site writes
// them. Rows out of view are not laid out (content-visibility in the CSS): a topic can hold
// more than a thousand.
const { t, getLanguage } = require("../../core/i18n");
const { byId } = require("../../core/dom");
const { html, setHtml } = require("../../utils/html");
const { SAVED, state, findTopic, savedItems, isSaved } = require("./state");
const { searchHadiths } = require("./search");
const { topicIcon } = require("./panel");

/** "·" looks like the Arabic zero */
const separator = () => (getLanguage() === "ar" ? "، " : " · ");

/** The grade and who reported it. @param {import("./state").Hadith} h */
const sourceLine = (h) => `${h.grade}${separator()}${h.attribution}`;

/** @param {number} item  a place in data.hadiths @param {number} index  its place in the list */
function rowHtml(item, index) {
  const h = state.data.hadiths[item];
  return html`<button type="button" class="hd-row" data-index="${index}"><span class="hd-row-title">${h.title}</span><span class="hd-row-meta">${isSaved(h.id) ? html`<i class="fas fa-bookmark" role="img" aria-label="${t("hdSaved")}"></i> ` : ""}${sourceLine(h)}</span></button>`;
}

function emptyText() {
  if (state.query.trim())
    return t("hdNoMatch").replace("{query}", state.query.trim());
  return t("hdSavedEmpty");
}

/** What the list holds: its title and its hadiths. */
function listed() {
  const query = state.query.trim();
  if (query)
    return {
      icon: "fa-magnifying-glass",
      title: t("hdResults").replace("{query}", query),
      items: searchHadiths(query),
    };
  if (state.topic === SAVED)
    return { icon: topicIcon(SAVED), title: t("hdSaved"), items: savedItems() };
  const topic = findTopic(state.topic);
  return {
    icon: topicIcon(state.topic),
    title: topic?.title ?? "",
    items: topic?.items ?? [],
  };
}

function renderList() {
  const { icon, title, items } = listed();
  state.list = items;
  byId("hdTitleIcon", HTMLElement).className = `fas ${icon} hd-title-icon`;
  byId("hdTitle", HTMLElement).textContent = title;
  byId("hdCount", HTMLElement).textContent = String(items.length);
  const list = byId("hdList", HTMLElement);
  setHtml(
    list,
    items.length
      ? html`${items.map(rowHtml)}`
      : html`<p class="hd-empty">${emptyText()}</p>`,
  );
  list.scrollTop = 0;
}

module.exports = { renderList, sourceLine };
