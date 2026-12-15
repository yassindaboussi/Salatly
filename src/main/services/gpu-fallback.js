"use strict";

// When the graphics (GPU) process keeps crashing (old drivers, virtual machines, some Linux
// set-ups), the window can go blank or the app can quit. After a second GPU crash within ten
// minutes a flag file is saved; the next start then draws without the graphics card
// (disableHardwareAcceleration + --disable-gpu: the first alone can still start the GPU
// process). The flag ends after 30 days, so a fixed driver gets the faster drawing back.
// Electron only honours these before "ready": applyGpuFallback() runs first in index.js.

const { app } = require("electron");
const fs = require("fs");
const path = require("path");
const log = require("./logger").logger("GPU");

const WINDOW_MS = 10 * 60 * 1000;
const FLAG_DAYS = 30;
const FLAG_FILE = "gpu-fallback.json";

/** @type {number[]} times of the recent GPU crashes */
let crashes = [];
let active = false;

const flagPath = () => path.join(app.getPath("userData"), FLAG_FILE);

/** Before "ready": draw without the graphics card if it kept crashing recently. */
function applyGpuFallback() {
  try {
    const { since } = JSON.parse(fs.readFileSync(flagPath(), "utf8"));
    if (typeof since !== "number" || Date.now() - since > FLAG_DAYS * 864e5) {
      fs.rmSync(flagPath(), { force: true });
      return;
    }
    app.disableHardwareAcceleration();
    app.commandLine.appendSwitch("disable-gpu");
    active = true;
    log.warn("graphics card off: the GPU process kept crashing");
  } catch {
    // no flag (the usual case), or an unreadable one: normal drawing
  }
}

/**
 * Called for every helper process that ended (crash-handler.js).
 * @param {import("electron").Details} details
 */
function noteGpuCrash(details) {
  if (details.type !== "GPU" || active) return;
  if (details.reason === "clean-exit" || details.reason === "killed") return;
  const now = Date.now();
  crashes = [...crashes.filter((time) => now - time < WINDOW_MS), now];
  if (crashes.length < 2) return;
  try {
    fs.writeFileSync(flagPath(), JSON.stringify({ since: now }));
    active = true;
    log.warn(
      "GPU process crashed twice in 10 minutes: next start without the graphics card",
    );
  } catch (error) {
    log.error("could not save the GPU flag:", error);
  }
}

module.exports = { applyGpuFallback, noteGpuCrash };
