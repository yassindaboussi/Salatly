"use strict";

// Folding the side panel to the window's edge (right; left in Arabic), as on the Athkar page, so
// the hadiths get the room. A topic's icon opens it with the panel still folded; the search icon
// unfolds the panel on the search box. The choice is remembered (localStorage). A narrow window
// has one column, where nothing folds (CSS).
const { byId } = require("../../core/dom");
const { updateTooltip } = require("../../core/tooltips");

const KEY = "hadithPanelFolded";

/** @param {boolean} folded */
function setFolded(folded) {
  byId("hdLayout", HTMLElement).classList.toggle("is-panel-folded", folded);
  const toggle = byId("hdPanelToggle", HTMLButtonElement);
  toggle.setAttribute("aria-expanded", String(!folded));
  toggle.dataset.tooltip = folded ? "hdPanelShow" : "hdPanelHide";
  updateTooltip(toggle); // its tooltip and name
  try {
    localStorage.setItem(KEY, folded ? "1" : "0");
  } catch {
    // storage unavailable: the choice lasts until the page closes
  }
}

const isFolded = () =>
  byId("hdLayout", HTMLElement).classList.contains("is-panel-folded");

function bindPanelFold() {
  let saved = false;
  try {
    saved = localStorage.getItem(KEY) === "1";
  } catch {
    // storage unavailable: open
  }
  setFolded(saved);

  const toggle = byId("hdPanelToggle", HTMLButtonElement);
  toggle.addEventListener("click", () => {
    setFolded(!isFolded());
    toggle.focus(); // it stays in place in both states
  });
  byId("hdRail", HTMLElement).addEventListener("click", (e) => {
    const button = /** @type {Element} */ (e.target).closest("[data-rail]");
    if (!button) return;
    setFolded(false);
    byId("hdSearch", HTMLInputElement).focus();
  });
}

module.exports = { bindPanelFold };
