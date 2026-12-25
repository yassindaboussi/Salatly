"use strict";

const locationManager = require("../services/locations");
const { t } = require("../core/i18n");
const { showConfirmDialog } = require("./confirm-dialog");
const { state } = require("../core/store");
const { html, setHtml } = require("../utils/html");
const { queryAll } = require("../core/dom");
const { labelOf } = require("./city-search");
const { isSamePlace } = require("../../../shared/location");

let isDropdownOpen = false;

async function initLocationSwitcher() {
  const switcherBtn = document.getElementById("locationSwitcherBtn");
  const dropdown = document.getElementById("locationSwitcherDropdown");

  if (!switcherBtn || !dropdown) {
    return;
  }

  await updateLocationSwitcher();

  switcherBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  document.addEventListener("click", (e) => {
    if (isDropdownOpen) {
      if (!(e.target instanceof Element)) return;
      if (e.target === switcherBtn || switcherBtn.contains(e.target)) {
        return;
      }

      const clickedItem = e.target.closest(".location-switcher-item");
      if (clickedItem || dropdown.contains(e.target)) {
        return;
      }

      closeDropdown();
    }
  });

  setTimeout(async () => {
    await checkLocationOnLaunch();
  }, 1500);
}

/**
 * Activates the saved location at the detected place, or adds one.
 * @param {import("../../../shared/location").Place} detected @param {any[]} locations
 */
async function switchTo(detected, locations) {
  const location =
    locations.find((loc) => isSamePlace(loc, detected)) ??
    (await locationManager.addLocation({
      name: detected.city,
      ...detected,
      isFavorite: true,
    }));
  if (location) await locationManager.setActiveLocation(location.id);
}

async function checkLocationOnLaunch() {
  try {
    if (state.settings.travelMode !== true) {
      return;
    }

    if (sessionStorage.getItem("locationPromptShown") === "1") {
      return;
    }

    const detected = await locationManager.detectLocation();

    if (!detected) {
      return;
    }

    const locations = await locationManager.getLocations();
    const activeLocation = locations.find((loc) => loc.isActive);

    if (!activeLocation) {
      return;
    }

    if (!isSamePlace(detected, activeLocation)) {
      sessionStorage.setItem("locationPromptShown", "1");

      const message = t("locationChangedMessage")
        .replace("{currentLocation}", labelOf(activeLocation))
        .replace("{detectedLocation}", labelOf(detected));

      const confirmed = await showConfirmDialog(message, {
        confirmText: t("switchLocation"),
        cancelText: t("cancel"),
      });

      if (confirmed) await switchTo(detected, locations);
    }
  } catch (error) {
    console.error("Error checking location on launch:", error);
  }
}

async function handleDetectLocation() {
  try {
    const detected = await locationManager.detectLocation();

    if (detected)
      await switchTo(detected, await locationManager.getLocations());
  } catch (error) {
    console.error("Error detecting location from dropdown:", error);
  }
}

async function updateLocationSwitcher() {
  const switcherBtn = document.getElementById("locationSwitcherBtn");
  const dropdown = document.getElementById("locationSwitcherDropdown");

  if (!switcherBtn || !dropdown) {
    return;
  }

  const locations = await locationManager.getLocations();
  const favoriteLocations = locations.filter((loc) => loc.isFavorite);

  if (favoriteLocations.length > 1) {
    switcherBtn.style.display = "flex";
  } else {
    switcherBtn.style.display = "none";
    return;
  }

  const detectLocationItem = html`
    <div class="location-switcher-item detect-location-item" data-action="detect" role="button" tabindex="0">
      <div class="switcher-item-info">
        <div class="switcher-item-name">
          <i class="fas fa-location-crosshairs" aria-hidden="true"></i>
          ${t("detectLocation")}
        </div>
      </div>
    </div>
  `;

  const locationItems = favoriteLocations.map(
    (location) => html`
    <div class="location-switcher-item ${location.isActive ? "active" : ""}"
         data-location-id="${location.id}" role="button" tabindex="0">
      <div class="switcher-item-info">
        <div class="switcher-item-name">${location.name}</div>
        <div class="switcher-item-details">${labelOf(location)}</div>
      </div>
      ${location.isActive ? html`<i class="fas fa-check switcher-check" aria-hidden="true"></i>` : ""}
    </div>
  `,
  );

  setHtml(dropdown, html`${detectLocationItem}${locationItems}`);

  const items = queryAll(".location-switcher-item", HTMLElement, dropdown);

  items.forEach((item) => {
    item.addEventListener("click", async (e) => {
      e.stopPropagation();
      e.preventDefault();

      if (item.dataset.action === "detect") {
        await handleDetectLocation();
        closeDropdown();
        return;
      }

      const locationId = item.dataset.locationId;
      const location = locations.find((loc) => loc.id === locationId);

      if (location && !location.isActive) {
        await locationManager.setActiveLocation(locationId);
        closeDropdown();
      } else {
        closeDropdown();
      }
    });
  });
}

function toggleDropdown() {
  const dropdown = document.getElementById("locationSwitcherDropdown");
  const switcherBtn = document.getElementById("locationSwitcherBtn");

  if (!dropdown || !switcherBtn) {
    return;
  }

  if (isDropdownOpen) {
    closeDropdown();
  } else {
    openDropdown();
  }
}

function openDropdown() {
  const dropdown = document.getElementById("locationSwitcherDropdown");
  const switcherBtn = document.getElementById("locationSwitcherBtn");

  if (!dropdown || !switcherBtn) {
    return;
  }

  dropdown.classList.add("active");
  switcherBtn.classList.add("active");
  isDropdownOpen = true;
}

function closeDropdown() {
  const dropdown = document.getElementById("locationSwitcherDropdown");
  const switcherBtn = document.getElementById("locationSwitcherBtn");

  if (!dropdown || !switcherBtn) return;

  dropdown.classList.remove("active");
  switcherBtn.classList.remove("active");
  isDropdownOpen = false;
}

module.exports = {
  initLocationSwitcher,
  updateLocationSwitcher,
};
