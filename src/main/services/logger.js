"use strict";

// One logger for the main process (electron-log). Messages go to a log file in the OS logs
// folder (Windows: %APPDATA%\salaty\logs\main.log, macOS: ~/Library/Logs/salaty/main.log,
// Linux: ~/.config/salaty/logs/main.log), so a user can send that file when reporting a
// problem. The file is capped at 1 MB (older lines rotate out).
// The terminal gets them too only in development or with --enable-logging: an installed app
// has no one reading it, and a terminal that was closed makes every write fail (stdio-guard.js).
const { app } = require("electron");
const log = require("electron-log/main");
const { guardStdio, onStdioBroken } = require("./stdio-guard");

guardStdio();

const verbose = process.argv.includes("--enable-logging");
log.transports.file.level = "info";
log.transports.file.maxSize = 1024 * 1024;
log.transports.console.level = verbose
  ? "debug"
  : app.isPackaged
    ? false
    : "warn";

onStdioBroken(() => {
  log.transports.console.level = false;
  log.warn("the terminal is gone: log messages now go to the log file only");
});

// A named logger, e.g. logger("Prayer").error("load failed", err) -> "[Prayer] load failed".
function logger(scope) {
  return log.scope(scope);
}

/** Full path of the log file (main.log). */
function logFile() {
  return log.transports.file.getFile().path;
}

module.exports = { logger, logFile };
