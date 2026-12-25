"use strict";

// Reading one hadith, in the place of the list: the Arabic text, its translation, the grade and
// who reported it, the explanation, the lessons and (in Arabic) the meanings of words, then the
// source with its version: HadeethEnc.com's terms ask for both, and for the text unchanged.
const { ipcRenderer } = require("electron");
const { t, getLocaleTag } = require("../../core/i18n");
const { byId } = require("../../core/dom");
const { showToast } = require("../../core/toast");
const { copyText } = require("../../core/clipboard");
const { updateTooltip } = require("../../core/tooltips");
const { html, setHtml } = require("../../utils/html");
const {
  state,
  isSaved,
  toggleSaved,
  currentHadith,
  rememberPlace,
} = require("./state");
const { sourceLine } = require("./list");

/** The hadith's page on the site, in the app's language. @param {number} id */
const siteUrl = (id) =>
  `https://hadeethenc.com/${getLocaleTag()}/browse/hadith/${id}`;

/** @param {string} title @param {unknown} content */
const sectionHtml = (title, content) =>
  html`<section class="hd-section"><h4 class="hd-section-title">${title}</h4>${content}</section>`;

/** @param {import("./state").Hadith} h */
function bodyHtml(h) {
  return html`<h3 class="hd-hadith-title">${h.title}</h3>
    <p class="hd-arabic" lang="ar" dir="rtl">${h.ar ?? h.text}</p>
    ${h.ar ? html`<p class="hd-text">${h.text}</p>` : ""}
    <p class="hd-grade">${sourceLine(h)}</p>
    ${h.explanation ? sectionHtml(t("hdExplanation"), html`<p class="hd-text">${h.explanation}</p>`) : ""}
    ${h.lessons.length ? sectionHtml(t("hdLessons"), html`<ul class="hd-lessons">${h.lessons.map((x) => html`<li>${x}</li>`)}</ul>`) : ""}
    ${h.words?.length ? sectionHtml(t("hdWords"), html`<dl class="hd-words">${h.words.map(([word, meaning]) => html`<div><dt>${word}</dt><dd>${meaning}</dd></div>`)}</dl>`) : ""}
    <p class="hd-source">${t("hdSource").replace("{version}", state.data.version)} <button type="button" class="hd-link" id="hdSourceLink">${t("hdOpenSource")}</button></p>`;
}

function renderSaveButton() {
  const h = currentHadith();
  if (!h) return;
  const saved = isSaved(h.id);
  const button = byId("hdSave", HTMLButtonElement);
  button.setAttribute("aria-pressed", String(saved));
  button.dataset.tooltip = saved ? "hdUnsave" : "hdSave";
  updateTooltip(button);
}

function renderReader() {
  const h = currentHadith();
  const layout = byId("hdLayout", HTMLElement);
  layout.classList.toggle("is-reading", Boolean(h));
  byId("hdListView", HTMLElement).hidden = Boolean(h);
  byId("hdReaderView", HTMLElement).hidden = !h;
  if (!h) return;
  const { reading, list } = state;
  byId("hdPosition", HTMLElement).textContent = t("hdPosition")
    .replace("{n}", String(reading + 1))
    .replace("{total}", String(list.length));
  byId("hdPrev", HTMLButtonElement).disabled = reading === 0;
  byId("hdNext", HTMLButtonElement).disabled = reading === list.length - 1;
  renderSaveButton();
  const body = byId("hdReader", HTMLElement);
  setHtml(body, bodyHtml(h));
  body.scrollTop = 0;
  layout.scrollTop = 0; // a narrow window: the page itself scrolls
}

/** @param {number} index  the hadith's place in the list */
function openHadith(index) {
  if (index < 0 || index >= state.list.length) return;
  state.reading = index;
  renderReader();
  rememberPlace();
}

/** @param {string} text */
async function copy(text) {
  const ok = await copyText(text);
  showToast(
    t(ok ? "copiedToClipboard" : "failedToCopy"),
    ok ? "success" : "error",
  );
}

function copyHadith() {
  const h = currentHadith();
  if (!h) return;
  const parts = [h.ar, h.text, sourceLine(h), siteUrl(h.id)];
  copy(parts.filter(Boolean).join("\n\n"));
}

function saveHadith() {
  const h = currentHadith();
  if (!h) return;
  toggleSaved(h.id);
  renderSaveButton();
}

function openSource() {
  const h = currentHadith();
  if (h) ipcRenderer.invoke("open-external", siteUrl(h.id));
}

module.exports = {
  renderReader,
  openHadith,
  copy,
  copyHadith,
  saveHadith,
  openSource,
};
