"use strict";

const startup = require("./app/startup-timing");
startup.mark("main-js");

const { initCrashHandlers } = require("./app/crash-handler");
initCrashHandlers();

// Before "ready", the only time Electron accepts it
require("./services/gpu-fallback").applyGpuFallback();

const { startApplication } = require("./app/bootstrap");
startup.mark("modules");

startApplication();
