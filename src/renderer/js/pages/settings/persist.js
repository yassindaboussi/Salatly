"use strict";

// Saving the settings: right away, or after a short pause while a number is being changed.
const { ipcRenderer } = require("electron");
const { t } = require("../../core/i18n");
const { state } = require("../../core/store");
const { showToast } = require("../../core/toast");
const analytics = require("../../services/analytics");
const { showSaved } = require("./saved-status");

async function persistSettings() {
  try {
    await ipcRenderer.invoke("save-settings", state.settings);
    showSaved();
    analytics.settingsSaved(state.settings);
  } catch (err) {
    console.error("Error auto-saving settings:", err);
    analytics.error("settings_autosave", err.message || String(err));
    showToast(t("errorSaving"), "error");
  }
}

/**
 * The country and city lists change the active saved location.
 * @param {{ city: string, country: string }} place
 * @returns {Promise<boolean>} saved
 */
async function persistLocation({ city, country }) {
  try {
    const locations = await ipcRenderer.invoke("get-locations");
    const active = locations.find((loc) => loc.isActive);
    // a location named after its city takes the new city's name; "Home" stays "Home"
    const name = active?.name === active?.city ? city : active?.name;
    const saved =
      active &&
      (await ipcRenderer.invoke("update-location", active.id, {
        name,
        city,
        country,
      }));
    if (!saved) throw new Error("no active location");
    state.settings.city = city;
    state.settings.country = country;
    showSaved();
    return true;
  } catch (err) {
    console.error("Error saving the location:", err);
    analytics.error("settings_location", err.message || String(err));
    showToast(t("errorSaving"), "error");
    return false;
  }
}

/** @type {ReturnType<typeof setTimeout> | null} */
let autoSaveDebounceTimer = null;
function scheduleAutoSave(delay = 500) {
  if (autoSaveDebounceTimer) clearTimeout(autoSaveDebounceTimer);
  autoSaveDebounceTimer = setTimeout(persistSettings, delay);
}

module.exports = { persistSettings, persistLocation, scheduleAutoSave };
