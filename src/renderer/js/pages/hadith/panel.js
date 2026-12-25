"use strict";

// The side panel: the search, the saved hadiths, then the site's main topics with their number
// of hadiths. The open topic lists its sub-topics under it. Folded (panel-fold.js), the panel is
// a strip of icons: the search, the saved hadiths, then one per main topic.
const { t } = require("../../core/i18n");
const { byId } = require("../../core/dom");
const { html, setHtml } = require("../../utils/html");
const { SAVED, state, mainTopicOf, savedItems } = require("./state");

/** The main topics' icons, by their id on HadeethEnc.com @type {Record<number, string>} */
const ICONS = {
  1: "fa-book-quran",
  2: "fa-scroll",
  3: "fa-star-and-crescent",
  4: "fa-scale-balanced",
  5: "fa-seedling",
  6: "fa-bullhorn",
  7: "fa-landmark",
};

/** @param {number | string} id  a topic, a sub-topic or SAVED */
function topicIcon(id) {
  if (id === SAVED) return "fa-bookmark";
  return ICONS[mainTopicOf(id)?.id ?? 0] ?? "fa-book-open";
}

/** @param {boolean} on */
const current = (on) => (on ? html`aria-current="true"` : "");

/** @param {number | string} id */
const isOpen = (id) => state.topic === id && state.query.trim() === "";

/** @param {number | string} id @param {string} title @param {number} count @param {unknown} [expanded] */
const rowHtml = (id, title, count, expanded = "") =>
  html`<button type="button" class="hd-topic" data-topic="${id}" ${current(isOpen(id))} ${expanded}><i class="fas ${topicIcon(id)} hd-topic-icon" aria-hidden="true"></i><span class="hd-topic-label">${title}</span><span class="hd-topic-count">${count}</span></button>`;

/** @param {import("./state").Topic} topic */
function topicHtml(topic) {
  const open = state.expanded === topic.id;
  return html`<li>${rowHtml(topic.id, topic.title, topic.items.length, html`aria-expanded="${String(open)}"`)}${
    open
      ? html`<ul class="hd-subs">${topic.subs.map(
          (s) =>
            html`<li><button type="button" class="hd-topic hd-sub" data-topic="${s.id}" ${current(isOpen(s.id))}><span class="hd-topic-label">${s.title}</span><span class="hd-topic-count">${s.items.length}</span></button></li>`,
        )}</ul>`
      : ""
  }</li>`;
}

/** @param {number | string} id @param {string} title */
const railHtml = (id, title) =>
  html`<button type="button" class="hd-rail-btn" data-topic="${id}" data-tip="${title}" aria-label="${title}" ${current(state.query.trim() === "" && (state.topic === id || mainTopicOf(state.topic)?.id === id))}><i class="fas ${topicIcon(id)}" aria-hidden="true"></i></button>`;

// The rows are drawn again at each change: the focus stays on the same one.
function renderPanel() {
  const active = document.activeElement;
  const box = active?.closest("#hdNav, #hdRail");
  const focused =
    active instanceof HTMLElement ? active.dataset.topic : undefined;

  setHtml(
    byId("hdRail", HTMLElement),
    html`<button type="button" class="hd-rail-btn" data-rail="search" data-tip="${t("hdSearch")}" aria-label="${t("hdSearch")}"><i class="fas fa-magnifying-glass" aria-hidden="true"></i></button>${railHtml(SAVED, t("hdSaved"))}${state.data.topics.map((x) => railHtml(x.id, x.title))}`,
  );
  setHtml(
    byId("hdNav", HTMLElement),
    html`<ul class="hd-topics"><li>${rowHtml(SAVED, t("hdSaved"), savedItems().length)}</li>${state.data.topics.map(topicHtml)}</ul>`,
  );

  const again = focused && box?.querySelector(`[data-topic="${focused}"]`);
  if (again instanceof HTMLElement) again.focus();
}

module.exports = { renderPanel, topicIcon };
