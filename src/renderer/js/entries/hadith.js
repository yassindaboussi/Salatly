"use strict";

const { startPageWhenReady } = require("../app/app-shell");
const { initHadithPage } = require("../pages/hadith/index");

startPageWhenReady({
  init: initHadithPage,
  screenSize: "hadith-container",
  feature: "hadith",
});
