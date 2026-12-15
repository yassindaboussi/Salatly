"use strict";

// The video: asks the main process for the channel's live video, then plays it in YouTube's
// embedded player. Until then, or when there is none (broadcast off, no internet), a message
// says so, with "Try again". Madina may come from a backup channel: the note under the
// panel says so.
const { ipcRenderer } = require("electron");
const { t, getLanguage } = require("../../core/i18n");
const { byId } = require("../../core/dom");
const { embedUrl } = require("./channels");

let loadId = 0; // a quicker later channel wins over a slower earlier one
/** @type {string | null} the video playing now, for "Open on YouTube" */
let playing = null;

/** @param {"loading" | "offline" | "notLive" | ""} state  "" shows the video */
function showMessage(state) {
  const message = byId("lvMessage", HTMLElement);
  const off = state === "offline" || state === "notLive";
  message.hidden = !state;
  byId("lvFrame", HTMLIFrameElement).hidden = Boolean(state);
  byId("lvMessageText", HTMLElement).textContent = t(
    state === "offline"
      ? "lvOffline"
      : state === "notLive"
        ? "lvNotLive"
        : "lvLoading",
  );
  message.classList.toggle("is-offline", off);
  // no "Live" tag on the mosque while its video cannot be shown
  byId("lvLayout", HTMLElement).classList.toggle("is-offline", off);
  byId("lvRetry", HTMLButtonElement).hidden = !off;
}

/** The note under the panel: official broadcast, or the backup. @param {boolean} backup */
function showSource(backup) {
  const note = byId("lvSource", HTMLElement);
  note.dataset.i18n = backup ? "lvBackupSource" : "lvSource";
  note.textContent = t(note.dataset.i18n);
}

/** @param {string} key "makkah" | "madina" */
async function playChannel(key) {
  const id = ++loadId;
  const frame = byId("lvFrame", HTMLIFrameElement);
  frame.src = "about:blank"; // the other mosque's sound stops at once
  playing = null;
  showSource(false);
  showMessage("loading");
  /** @type {{ id: string, backup: boolean } | null} */
  let video = null;
  try {
    video = await ipcRenderer.invoke("get-haramain-live", key);
  } catch (err) {
    console.warn("[Livestreams] the live video could not be found:", err);
  }
  if (id !== loadId) return;
  if (!navigator.onLine) return showMessage("offline");
  if (!video) return showMessage("notLive");
  playing = video.id;
  showSource(video.backup);
  frame.src = embedUrl(video.id, getLanguage());
  showMessage("");
}

/** The YouTube page of the video playing now, null when none. */
const playingUrl = () =>
  playing
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(playing)}`
    : null;

function stop() {
  loadId++;
  byId("lvFrame", HTMLIFrameElement).src = "about:blank";
}

module.exports = { playChannel, playingUrl, stop };
