"use strict";

// The terminal the app was started from can disappear: the user closes it, or a launcher
// gives the app a pipe that closes. Writing to it then fails with EIO (a closed terminal) or
// EPIPE (a closed pipe). Node reports that failure later, as an "error" event on
// process.stdout / process.stderr, outside any try/catch, so without a listener it becomes an
// uncaught exception and the app quits. Here those errors only switch terminal output off;
// the log file keeps working. Any other stream error is still thrown.

const BROKEN_CODES = new Set(["EIO", "EPIPE", "ERR_STREAM_DESTROYED"]);

/** @type {Array<() => void>} */
const listeners = [];
let broken = false;

/**
 * True for the error of a write to a terminal or pipe that is gone.
 * @param {unknown} error
 */
function isBrokenStdioError(error) {
  const code = /** @type {any} */ (error)?.code;
  return typeof code === "string" && BROKEN_CODES.has(code);
}

/** True once the terminal was found gone. */
function isStdioBroken() {
  return broken;
}

/**
 * Called once, the first time the terminal is found gone.
 * @param {() => void} listener
 */
function onStdioBroken(listener) {
  if (broken) listener();
  else listeners.push(listener);
}

function markBroken() {
  if (broken) return;
  broken = true;
  for (const listener of listeners.splice(0)) {
    try {
      listener();
    } catch {
      // a listener must never turn this back into a crash
    }
  }
}

/** @param {NodeJS.WriteStream} stream */
function guard(stream) {
  stream?.on?.("error", (error) => {
    if (!isBrokenStdioError(error)) throw error;
    markBroken();
  });
}

function guardStdio() {
  guard(process.stdout);
  guard(process.stderr);
}

module.exports = {
  guardStdio,
  isBrokenStdioError,
  isStdioBroken,
  onStdioBroken,
  markStdioBroken: markBroken,
};
