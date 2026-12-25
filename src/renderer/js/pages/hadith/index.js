"use strict";

// The Hadith page: HadeethEnc.com's hadiths by topic, offline. Its parts:
//   panel.js       the search, the saved hadiths and the topics
//   panel-fold.js  the panel folded to a strip of icons (remembered)
//   list.js        the hadiths of the open topic, the saved ones or the search results
//   reader.js      one hadith: text, explanation, lessons, source; copy and save
//   search.js      the search in every hadith
//   state.js       the hadiths, what is shown, what is kept on this computer
const { initSelectionCopy } = require("../../components/selection-copy");
const { t } = require("../../core/i18n");
const { byId } = require("../../core/dom");
const { html, setHtml } = require("../../utils/html");
const {
  SAVED,
  state,
  loadHadiths,
  mainTopicOf,
  rememberPlace,
  lastPlace,
} = require("./state");
const { renderPanel } = require("./panel");
const { bindPanelFold } = require("./panel-fold");
const { renderList } = require("./list");
const {
  renderReader,
  openHadith,
  copy,
  copyHadith,
  saveHadith,
  openSource,
} = require("./reader");

const SEARCH_DELAY = 150; // ms without typing

function showList() {
  state.reading = -1;
  renderList();
  renderReader();
  renderPanel();
}

/** @param {string} value */
function setSearchText(value) {
  state.query = value;
  byId("hdSearch", HTMLInputElement).value = value;
  byId("hdSearchClear", HTMLButtonElement).hidden = !value;
}

/** @param {number | string} id  a topic, a sub-topic or SAVED */
function openTopic(id) {
  const main = mainTopicOf(id);
  // the open main topic, clicked again: its sub-topics close (or open again)
  const again = main?.id === id && state.topic === id && !state.query.trim();
  state.expanded = again && state.expanded === id ? 0 : (main?.id ?? 0);
  state.topic = id;
  setSearchText("");
  showList();
  rememberPlace();
}

// Back to the list, on the hadith that was read.
function closeHadith() {
  const index = state.reading;
  showList();
  rememberPlace();
  const rows = byId("hdList", HTMLElement).querySelectorAll(".hd-row");
  // the last saved hadith may have been taken out of the list: the one now in its place
  const row = rows[Math.min(index, rows.length - 1)];
  if (!(row instanceof HTMLElement)) return;
  row.scrollIntoView({ block: "center" });
  row.focus({ preventScroll: true });
}

function bindSearch() {
  const input = byId("hdSearch", HTMLInputElement);
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  const clear = () => {
    clearTimeout(timer);
    setSearchText("");
    showList();
    input.focus();
  };
  input.addEventListener("input", () => {
    byId("hdSearchClear", HTMLButtonElement).hidden = !input.value;
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.query = input.value;
      showList();
    }, SEARCH_DELAY);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !input.value) return;
    e.preventDefault();
    e.stopPropagation(); // not "back to the list"
    clear();
  });
  byId("hdSearchClear", HTMLButtonElement).addEventListener("click", clear);
}

/** @param {Event} e */
function onTopicClick(e) {
  const button = /** @type {Element} */ (e.target).closest("[data-topic]");
  if (!(button instanceof HTMLElement)) return;
  const { topic } = button.dataset;
  openTopic(topic === SAVED ? SAVED : Number(topic));
}

// While reading: ← and → turn to the hadith on that side (mirrored in Arabic), Escape goes back.
/** @param {KeyboardEvent} e */
function onKey(e) {
  if (state.reading < 0 || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.target instanceof HTMLInputElement) return;
  const forward = document.documentElement.dir === "rtl" ? -1 : 1;
  if (e.key === "Escape") closeHadith();
  else if (e.key === "ArrowRight") openHadith(state.reading + forward);
  else if (e.key === "ArrowLeft") openHadith(state.reading - forward);
}

function bindActions() {
  byId("hdNav", HTMLElement).addEventListener("click", onTopicClick);
  byId("hdRail", HTMLElement).addEventListener("click", onTopicClick);
  byId("hdList", HTMLElement).addEventListener("click", (e) => {
    const row = /** @type {Element} */ (e.target).closest(".hd-row");
    if (!(row instanceof HTMLElement)) return;
    openHadith(Number(row.dataset.index));
    byId("hdBackToList", HTMLButtonElement).focus();
  });
  byId("hdReader", HTMLElement).addEventListener("click", (e) => {
    if (/** @type {Element} */ (e.target).closest("#hdSourceLink"))
      openSource();
  });

  /** @type {[string, () => void][]} */
  const buttons = [
    ["hdBackToList", closeHadith],
    ["hdPrev", () => openHadith(state.reading - 1)],
    ["hdNext", () => openHadith(state.reading + 1)],
    ["hdCopy", copyHadith],
    [
      "hdSave",
      () => {
        saveHadith();
        renderPanel(); // the number of saved hadiths
      },
    ],
  ];
  for (const [id, action] of buttons)
    byId(id, HTMLButtonElement).addEventListener("click", action);
  document.addEventListener("keydown", onKey);
}

async function initHadithPage() {
  bindPanelFold();
  try {
    await loadHadiths();
  } catch (err) {
    console.error("[Hadith]", err);
    setHtml(
      byId("hdList", HTMLElement),
      html`<p class="hd-empty">${t("hdLoadError")}</p>`,
    );
    return;
  }
  bindSearch();
  bindActions();
  // Ctrl/Cmd+C or right-click > Copy on highlighted text
  initSelectionCopy(byId("hdReader", HTMLElement), copy);

  const { topic, hadith } = lastPlace();
  state.topic = topic;
  state.expanded = mainTopicOf(topic)?.id ?? 0;
  showList();
  if (hadith !== null)
    openHadith(
      state.list.findIndex((i) => state.data.hadiths[i].id === hadith),
    );
}

module.exports = { initHadithPage };
