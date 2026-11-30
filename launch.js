/* © 2026 Robbe Wulgaert - AI in de Klas */
/* Launch mark: load synchronously as the first element in <body>, so the panel is there before any content paints.
   Shown once per tab session; any key, pointer press or drag/drop skips it; never shown in a hidden tab. */
(function () {
  "use strict";

  var KEY = "projectwind:launch-seen";
  var HOLD_MS = 1300;
  var LEAVE_MS = 240;
  var doc = document;
  var body = doc.body;

  if (!body || doc.visibilityState === "hidden") return;

  try {
    if (window.sessionStorage.getItem(KEY)) return;
    window.sessionStorage.setItem(KEY, "1");
  } catch (error) {
    // Without storage we cannot keep it to once per session, so we skip it rather than repeat it on every page.
    return;
  }

  // A page with an NL/EN toggle marks its script tag with data-language-key, which holds the visitor's choice.
  var english = /^en\b/i.test(doc.documentElement.lang || "");
  var script = doc.currentScript;
  var languageKey = script && script.getAttribute("data-language-key");
  if (languageKey) {
    try {
      english = (new URLSearchParams(window.location.search).get("lang") || window.localStorage.getItem(languageKey)) === "en";
    } catch (error) { /* keep the page language */ }
  }
  var title = english ? "Wind Project" : "Project Wind";
  var blade = "M48 40C41.5 33 42 15 48 3c3.4 11 4 25 0 37z";

  var panel = doc.createElement("div");
  panel.className = "wind-launch";
  panel.innerHTML =
    '<div class="wind-launch__content">' +
      '<svg class="wind-launch__mark" viewBox="0 0 96 96" aria-hidden="true" focusable="false">' +
        '<path class="wind-launch__mast" d="M45 44h6l3.5 46h-13z"/>' +
        '<path class="wind-launch__blade wind-launch__blade--1" d="' + blade + '"/>' +
        '<g transform="rotate(120 48 40)"><path class="wind-launch__blade wind-launch__blade--2" d="' + blade + '"/></g>' +
        '<g transform="rotate(240 48 40)"><path class="wind-launch__blade wind-launch__blade--3" d="' + blade + '"/></g>' +
        '<circle class="wind-launch__hub" cx="48" cy="40" r="6.5"/>' +
      "</svg>" +
      '<p class="wind-launch__title">' + title + "</p>" +
    "</div>";
  body.insertBefore(panel, body.firstChild);

  var madeInert = [];
  var holdTimer = 0;
  var leaveTimer = 0;
  var done = false;
  var skipEvents = ["keydown", "pointerdown", "dragenter", "drop"];

  // The page behind the panel is inert while it shows; only the elements we touched are released afterwards.
  function makePageInert() {
    if (done) return;
    Array.prototype.forEach.call(body.children, function (element) {
      if (element === panel || element.tagName === "SCRIPT" || element.inert) return;
      element.inert = true;
      madeInert.push(element);
    });
  }

  function releasePage() {
    madeInert.forEach(function (element) { element.inert = false; });
    madeInert = [];
  }

  function removePanel() {
    window.clearTimeout(leaveTimer);
    if (panel.parentNode) panel.parentNode.removeChild(panel);
  }

  function finish(immediately) {
    if (done) {
      if (immediately) removePanel();
      return;
    }
    done = true;
    window.clearTimeout(holdTimer);
    skipEvents.forEach(function (type) { window.removeEventListener(type, skip, true); });
    doc.removeEventListener("visibilitychange", onVisibility);
    doc.removeEventListener("DOMContentLoaded", makePageInert);
    releasePage();
    if (immediately) {
      removePanel();
    } else {
      panel.classList.add("is-leaving");
      leaveTimer = window.setTimeout(removePanel, LEAVE_MS);
    }
  }

  function skip() { finish(true); }

  function onVisibility() {
    if (doc.visibilityState === "hidden") finish(true);
  }

  skipEvents.forEach(function (type) { window.addEventListener(type, skip, true); });
  doc.addEventListener("visibilitychange", onVisibility);

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", makePageInert);
  } else {
    makePageInert();
  }

  holdTimer = window.setTimeout(function () { finish(false); }, HOLD_MS);
})();
