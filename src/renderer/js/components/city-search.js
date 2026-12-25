"use strict";

// The city search box: type a name, pick the real place from the list. Many towns share a name
// (Springfield, Cairo...), so each choice shows its state and country and carries its
// coordinates. Main does the search (services/place-search.js).
// Keyboard and screen readers: the "combobox with a list" pattern
// (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).
const { ipcRenderer } = require("electron");
const { t, getLanguage } = require("../core/i18n");
const { query, queryAll } = require("../core/dom");
const { html, setHtml } = require("../utils/html");
const { placeLabel } = require("../../../shared/location");

const TYPING_PAUSE_MS = 300;
const MIN_LETTERS = 2;

/** @typedef {import("../../../shared/location").Place & { county?: string }} Place */

const separator = () => (getLanguage() === "ar" ? "، " : ", ");

/** @param {Partial<Place>} place */
const labelOf = (place) => placeLabel(place, separator());

/**
 * One line for the home page. Many American towns share a name, so theirs shows the state:
 * "Springfield, Massachusetts"; "Tunis, Tunisia".
 * @param {Partial<Place>} place
 */
function shortLabelOf({ city, region, country, countryCode }) {
  const showState = countryCode === "US" && region && region !== city;
  return labelOf({ city, country: showState ? region : country });
}

/** "Massachusetts (Hampden), United States" @param {Place} place */
function detailsOf({ city, region, county, country }) {
  const showCounty = county && county !== city && county !== region;
  const area = region === city ? undefined : region;
  const local = showCounty ? (area ? `${area} (${county})` : county) : area;
  return [local, country].filter(Boolean).join(separator());
}

/**
 * @param {HTMLInputElement} input
 * @param {(place: Place) => void} onPick
 * @returns {{ show: (place: Partial<Place> | null) => void }} `show` writes the current place
 */
function createCitySearch(input, onPick) {
  const listId = `${input.id}List`;
  input.insertAdjacentElement("afterend", document.createElement("div"));
  const popup = /** @type {HTMLElement} */ (input.nextElementSibling);
  popup.className = "city-search-popup";
  popup.hidden = true;
  setHtml(
    popup,
    html`<ul class="city-search-list" id="${listId}" role="listbox"></ul>
      <p class="city-search-status" role="status"></p>`,
  );
  const list = query(".city-search-list", HTMLElement, popup);
  const status = query(".city-search-status", HTMLElement, popup);
  input.setAttribute("aria-controls", listId);

  let current = "";
  /** @type {Place[]} */
  let places = [];
  let active = -1;
  let lastRequest = 0;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;

  /** @param {boolean} open */
  function setOpen(open) {
    popup.hidden = !open;
    input.setAttribute("aria-expanded", String(open && places.length > 0));
  }

  /** @param {number} index */
  function setActive(index) {
    active = index;
    queryAll("[role=option]", HTMLElement, list).forEach((option, i) => {
      option.setAttribute("aria-selected", String(i === index));
      if (i === index) option.scrollIntoView({ block: "nearest" });
    });
    if (index < 0) input.removeAttribute("aria-activedescendant");
    else input.setAttribute("aria-activedescendant", `${listId}-${index}`);
  }

  /** @param {Place[]} found @param {string} message shown when there is nothing to pick */
  function render(found, message) {
    places = found;
    setHtml(
      list,
      html`${found.map(
        (place, i) => html`
          <li class="city-search-option" id="${listId}-${i}" role="option" data-index="${i}">
            <span class="city-search-name" dir="auto">${place.city}</span>
            <span class="city-search-details" dir="auto">${detailsOf(place)}</span>
          </li>
        `,
      )}`,
    );
    list.hidden = found.length === 0;
    status.hidden = message === "";
    status.textContent = message;
    setActive(found.length ? 0 : -1);
    setOpen(true);
  }

  /** Forgets the search under way and closes the list. */
  function stop() {
    clearTimeout(timer);
    lastRequest++;
    places = [];
    list.replaceChildren();
    setActive(-1);
    setOpen(false);
  }

  /** @param {string} text */
  async function search(text) {
    const request = ++lastRequest;
    if (!places.length) render([], t("searchingPlaces"));
    const found = await ipcRenderer
      .invoke("search-places", text, getLanguage())
      .catch(() => null);
    if (request !== lastRequest) return; // the text changed meanwhile
    if (!found) render([], t("placeSearchFailed"));
    else render(found, found.length ? "" : t("noPlacesFound"));
  }

  /** @param {number} index */
  function pick(index) {
    const place = places[index];
    if (!place) return;
    stop();
    show(place);
    onPick(place);
  }

  /** @param {Partial<Place> | null} place */
  function show(place) {
    current = place ? labelOf(place) : "";
    input.value = current;
  }

  input.addEventListener("input", () => {
    clearTimeout(timer);
    const text = input.value.trim();
    if (text.length < MIN_LETTERS) return stop();
    timer = setTimeout(() => search(text), TYPING_PAUSE_MS);
  });
  // the saved place is replaced by typing, not edited
  input.addEventListener("focus", () => input.select());
  input.addEventListener("blur", () => {
    stop();
    input.value = current;
  });

  input.addEventListener("keydown", (e) => {
    if (e.isComposing || popup.hidden) return;
    if (e.key === "Escape") {
      e.stopPropagation(); // closes the list, not the window around it
      stop();
      input.value = current;
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(active);
    } else if (places.length && /^Arrow(Up|Down)$/.test(e.key)) {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + places.length) % places.length);
    }
  });

  // keeps the focus in the box, so "blur" does not close the list before the click
  popup.addEventListener("mousedown", (e) => e.preventDefault());
  popup.addEventListener("click", (e) => {
    const option =
      e.target instanceof Element && e.target.closest("[data-index]");
    if (option instanceof HTMLElement) pick(Number(option.dataset.index));
  });

  return { show };
}

module.exports = { createCitySearch, labelOf, shortLabelOf };
