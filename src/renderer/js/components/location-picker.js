"use strict";

// The settings page's location: the city search box and "Auto Detect Location". Both change
// the active saved location (`save`).
const { ipcRenderer } = require("electron");
const { t } = require("../core/i18n");
const { state } = require("../core/store");
const { byId, queryAll } = require("../core/dom");
const { showToast } = require("../core/toast");
const { createCitySearch } = require("./city-search");
const { detectLocation } = require("../services/locations");
const { isCoords, placeOf } = require("../../../shared/location");

/** @typedef {import("../../../shared/location").Place} Place */

/** @param {(place: Place) => Promise<boolean>} save */
function initLocationPicker(save) {
  const search = createCitySearch(byId("cityInput", HTMLInputElement), choose);
  const hint = byId("cityHint", HTMLElement);
  const inexactHint = byId("cityInexactHint", HTMLElement);

  function showCurrent() {
    search.show(state.settings);
    // saved by name before the city search, and several towns have this name
    const isExact = isCoords(state.settings.coords);
    hint.hidden = !isExact;
    inexactHint.hidden = isExact;
  }

  /** @param {Place} place */
  async function choose(place) {
    const saved = await save(place);
    showCurrent();
    if (saved) showToast(t("locationUpdated"), "success");
  }

  const detectBtn = byId("detectLocationBtn", HTMLButtonElement);
  detectBtn.addEventListener("click", async () => {
    detectBtn.disabled = true;
    detectBtn.classList.add("loading");
    const place = await detectLocation(); // shows its own error
    if (place) await choose(place);
    detectBtn.disabled = false;
    detectBtn.classList.remove("loading");
  });

  // another saved location was activated or edited in "Manage Saved Locations"
  ipcRenderer.on("location-changed", async () => {
    const settings = await ipcRenderer.invoke("get-settings").catch(() => null);
    if (!settings) return;
    Object.assign(state.settings, placeOf(settings));
    showCurrent();
  });

  queryAll("[data-place-source]", HTMLElement).forEach((link) =>
    link.addEventListener("click", () =>
      ipcRenderer.invoke("open-external", link.dataset.placeSource),
    ),
  );
  showCurrent();
}

module.exports = { initLocationPicker };
