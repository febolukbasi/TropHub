/* ==========================================================================
   TropVerse — shared runtime
   --------------------------------------------------------------------------
   Include this on EVERY TropVerse site (in the <head>):

     <link rel="stylesheet" href="/trophub/assets/tropverse.css">
     <script src="/trophub/assets/tropverse.js" data-site="tropnotes"></script>

   It does three things:
   1. Applies the shared light/dark theme before the page paints.
   2. Logs a visit to the shared activity feed (shown on TropHub).
   3. Exposes TropVerse.log() so a site can record its own actions, e.g.
        TropVerse.log("tropnotes", "Created a note", "Meeting notes");

   Activity is kept in the browser (localStorage). Sites on the same domain,
   such as username.github.io/..., share it automatically. Nothing is sent
   to a server.
   ========================================================================== */

(function () {
  "use strict";

  var KEY_ACTIVITY = "tropverse.activity";
  var KEY_THEME = "tropverse.theme";
  var MAX_ITEMS = 60;

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage unavailable (private mode etc.) — fail silently */
    }
  }

  /* ---- Theme ------------------------------------------------------------ */
  function getTheme() {
    var saved = read(KEY_THEME, null);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }

  function setTheme(theme) {
    write(KEY_THEME, theme);
    applyTheme(theme);
  }

  applyTheme(getTheme());

  /* ---- Activity --------------------------------------------------------- */
  function getActivity() {
    var items = read(KEY_ACTIVITY, []);
    return Array.isArray(items) ? items : [];
  }

  function log(site, action, detail) {
    if (!site) return;
    var items = getActivity();
    var now = Date.now();
    var last = items[0];

    // Avoid flooding the feed with reloads of the same page.
    if (
      last &&
      last.site === site &&
      last.action === action &&
      (last.detail || "") === (detail || "") &&
      now - last.t < 5 * 60 * 1000
    ) {
      last.t = now;
    } else {
      items.unshift({ site: site, action: action || "Visited", detail: detail || "", t: now });
    }
    write(KEY_ACTIVITY, items.slice(0, MAX_ITEMS));
  }

  function clearActivity() {
    write(KEY_ACTIVITY, []);
  }

  /* ---- Auto-log a visit ------------------------------------------------- */
  var script = document.currentScript;
  var siteId = script && script.getAttribute("data-site");
  if (siteId && siteId !== "trophub") {
    log(siteId, "Visited", document.title || "");
  }

  window.TropVerse = {
    log: log,
    getActivity: getActivity,
    clearActivity: clearActivity,
    getTheme: getTheme,
    setTheme: setTheme
  };
})();
