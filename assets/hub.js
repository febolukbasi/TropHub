/* ==========================================================================
   TropHub — page logic
   ========================================================================== */

(function () {
  "use strict";

  var TV = window.TropVerse;
  var BASE_SITES = null; // read from the tiles written in index.html
  var ADMIN = window.TROPHUB_ADMIN || { username: "", passwordHash: "" };
  var KEY_CUSTOM = "trophub.customSites";
  var KEY_UNLOCK = "trophub.unlocked";

  var sites = [];
  var byId = {};

  /* ---- Storage helpers -------------------------------------------------- */
  function readJSON(store, key, fallback) {
    try {
      var raw = store.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(store, key, value) {
    try {
      store.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function getCustomSites() {
    var list = readJSON(localStorage, KEY_CUSTOM, []);
    return Array.isArray(list) ? list : [];
  }

  function setCustomSites(list) {
    writeJSON(localStorage, KEY_CUSTOM, list);
  }

  /* Turn the simple <a class="tile"> blocks in index.html into site entries. */
  function slugFromUrl(href) {
    try {
      var u = new URL(href, location.href);
      if (u.origin === location.origin) {
        var parts = u.pathname.split("/").filter(Boolean);
        var last = parts[parts.length - 1] || "";
        return last.replace(/\.html?$/i, "") === "index" ? parts[parts.length - 2] || "" : last.replace(/\.html?$/i, "");
      }
      return u.hostname.replace(/^www\./, "").split(".")[0];
    } catch (e) {
      return "";
    }
  }

  function slug(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function readHtmlTiles() {
    var els = document.querySelectorAll("#grid > .tile");
    var seen = {};
    var list = Array.prototype.map.call(els, function (el) {
      var nameEl = el.querySelector(".tile__name");
      var blurbEl = el.querySelector(".tile__blurb");
      var name = (nameEl ? nameEl.textContent : el.textContent).trim();
      var href = el.getAttribute("href") || "#";
      var id = el.getAttribute("data-site") || slug(slugFromUrl(href)) || slug(name) || "site";
      var base = id, n = 2;
      while (seen[id]) id = base + "-" + n++;
      seen[id] = true;
      return {
        id: id,
        name: name,
        blurb: blurbEl ? blurbEl.textContent.trim() : "",
        url: href,
        icon: el.getAttribute("data-icon") || "link",
        status: el.getAttribute("data-status") || "live"
      };
    });
    return list.concat(window.TROPVERSE_SITES || []);
  }

  function loadSites() {
    if (!BASE_SITES) BASE_SITES = readHtmlTiles();
    var custom = getCustomSites().map(function (s) {
      return Object.assign({}, s, { custom: true });
    });
    sites = BASE_SITES.concat(custom);
    byId = {};
    sites.forEach(function (s) { byId[s.id] = s; });
  }

  /* ---- Icons (monoline, 24px grid) -------------------------------------- */
  var ICONS = {
    video: '<rect x="3" y="5" width="18" height="14" rx="3.5"/><path d="M10.25 9.5v5l4.25-2.5z"/>',
    convert: '<path d="M4 8h15M15 4l4 4-4 4"/><path d="M20 16H5M9 12l-4 4 4 4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    split: '<path d="M12 21v-7L5 7M12 14l7-7"/><path d="M5 11V7h4M19 11V7h-4"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    ruler: '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3"/>',
    notes: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
    tasks: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    files: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    learn: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>'
  };

  function icon(name, size) {
    size = size || 20;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || ICONS.link) + "</svg>";
  }

  var ARROW = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l5-5M4.5 3.5h4v4"/></svg>';

  var STATUS_LABEL = { live: "Live", beta: "Beta", soon: "Coming soon" };

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function prettyUrl(url) {
    try {
      var u = new URL(url, location.href);
      var path = u.pathname.replace(/\/$/, "");
      if (u.origin === location.origin) return path || "/";
      return (u.host + path).replace(/^www\./, "");
    } catch (e) {
      return url;
    }
  }

  function isExternal(url) {
    try {
      return new URL(url, location.href).origin !== location.origin;
    } catch (e) {
      return false;
    }
  }

  /* ---- Greeting --------------------------------------------------------- */
  var h = new Date().getHours();
  document.getElementById("greeting").textContent =
    h < 5 ? "Good evening." : h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---- Tiles ------------------------------------------------------------ */
  var grid = document.getElementById("grid");
  var firstRender = true;

  function renderTiles() {
    var unlocked = isUnlocked();
    var html = sites.map(function (s, i) {
      var soon = s.status === "soon";
      var tag = soon ? "div" : "a";
      var attrs = soon
        ? ' aria-disabled="true"'
        : ' href="' + esc(s.url) + '"' + (isExternal(s.url) ? ' target="_blank" rel="noopener"' : "");
      var delay = firstRender ? ' style="animation-delay:' + (0.18 + i * 0.04).toFixed(2) + 's"' : ' style="animation:none"';
      var badge = s.custom
        ? '<span class="tv-badge tv-badge--link">Link</span>'
        : '<span class="tv-badge tv-badge--' + esc(s.status || "live") + '">' + (STATUS_LABEL[s.status] || "Live") + "</span>";
      var remove = s.custom && unlocked
        ? '<button class="tile__remove" type="button" data-remove="' + esc(s.id) + '" aria-label="Remove ' + esc(s.name) + '">' + icon("x", 14) + "</button>"
        : "";
      return (
        '<div class="tile-wrap">' +
        "<" + tag + ' class="tile' + (s.custom ? " tile--custom" : "") + '" data-id="' + esc(s.id) + '" data-index="' + i + '"' + attrs + delay + ">" +
          '<div class="tile__top">' +
            '<span class="tile__icon">' + icon(s.icon) + "</span>" +
            badge +
          "</div>" +
          '<div class="tile__body">' +
            '<h3 class="tile__name">' + esc(s.name) + "</h3>" +
            '<p class="tile__blurb">' + esc(s.blurb) + "</p>" +
          "</div>" +
          '<div class="tile__foot">' +
            '<span class="tile__url">' + esc(prettyUrl(s.url)) + "</span>" +
            (soon ? "<span>—</span>" : '<span class="tile__open">Open ' + ARROW + "</span>") +
          "</div>" +
        "</" + tag + ">" + remove +
        "</div>"
      );
    }).join("");

    html +=
      '<div class="tile-wrap">' +
        '<button class="tile tile--add" type="button" id="addTile"' + (firstRender ? ' style="animation-delay:' + (0.18 + sites.length * 0.04).toFixed(2) + 's"' : ' style="animation:none"') + ">" +
          '<span class="tile__icon">' + icon(unlocked ? "plus" : "lock", 18) + "</span>" +
          '<span class="tile__name">Add site</span>' +
          '<span class="tile__blurb">' + (unlocked ? "Add a website or link" : "Sign in to add a website or link") + "</span>" +
        "</button>" +
      "</div>";

    grid.innerHTML = html;
    firstRender = false;

    document.getElementById("statSites").textContent = sites.length;
    document.getElementById("maxKey").textContent = Math.min(sites.length, 9);
    document.getElementById("lockBtn").hidden = !unlocked;
    filter();
  }

  // Cursor-following highlight
  grid.addEventListener("pointermove", function (e) {
    var tile = e.target.closest(".tile");
    if (!tile) return;
    var r = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", e.clientX - r.left + "px");
    tile.style.setProperty("--my", e.clientY - r.top + "px");
  });

  grid.addEventListener("click", function (e) {
    var rm = e.target.closest("[data-remove]");
    if (rm) {
      removeCustom(rm.getAttribute("data-remove"));
      return;
    }
    if (e.target.closest("#addTile")) {
      openDialog();
      return;
    }
    var tile = e.target.closest("a.tile");
    if (!tile) return;
    var s = byId[tile.getAttribute("data-id")];
    if (s && TV) TV.log(s.id, "Opened", "from TropHub");
    setTimeout(renderActivity, 50);
  });

  /* ---- Search ----------------------------------------------------------- */
  var search = document.getElementById("search");
  var emptySearch = document.getElementById("emptySearch");

  function filter() {
    var q = search.value.trim().toLowerCase();
    var shown = 0;
    grid.querySelectorAll(".tile-wrap").forEach(function (wrap) {
      var tile = wrap.querySelector(".tile");
      var s = byId[tile.getAttribute("data-id")];
      var hit;
      if (!s) {
        hit = !q; // the "Add site" tile only shows without a search
      } else {
        hit = !q || (s.name + " " + s.blurb + " " + s.id).toLowerCase().indexOf(q) !== -1;
        if (hit) shown++;
      }
      wrap.hidden = !hit;
    });
    emptySearch.hidden = !q || shown !== 0;
    document.getElementById("emptyTerm").textContent = search.value.trim();
  }

  search.addEventListener("input", filter);

  search.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var first = grid.querySelector(".tile-wrap:not([hidden]) a.tile");
      if (first) first.click();
    }
    if (e.key === "Escape") {
      search.value = "";
      filter();
      search.blur();
    }
  });

  /* ---- Keyboard shortcuts ----------------------------------------------- */
  document.addEventListener("keydown", function (e) {
    if (dialog.open) return;
    var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.metaKey || e.ctrlKey || e.altKey) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.focus();
      }
      return;
    }
    if (typing) return;

    if (e.key === "/") {
      e.preventDefault();
      search.focus();
      return;
    }
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 9) {
      var tile = grid.querySelector('a.tile[data-index="' + (n - 1) + '"]');
      if (tile) tile.click();
    }
  });

  /* ---- Theme ------------------------------------------------------------ */
  document.getElementById("themeToggle").addEventListener("click", function () {
    if (!TV) return;
    TV.setTheme(TV.getTheme() === "dark" ? "light" : "dark");
    updateThemeColor();
  });

  function updateThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", getComputedStyle(document.body).backgroundColor);
  }
  updateThemeColor();

  /* ---- Admin login ------------------------------------------------------ */
  function isUnlocked() {
    try {
      return sessionStorage.getItem(KEY_UNLOCK) === ADMIN.passwordHash && !!ADMIN.passwordHash;
    } catch (e) {
      return false;
    }
  }

  function setUnlocked(on) {
    try {
      if (on) sessionStorage.setItem(KEY_UNLOCK, ADMIN.passwordHash);
      else sessionStorage.removeItem(KEY_UNLOCK);
    } catch (e) {}
  }

  function sha256(text) {
    if (!window.crypto || !crypto.subtle) {
      return Promise.reject(new Error("no-crypto"));
    }
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ("0" + b.toString(16)).slice(-2);
      }).join("");
    });
  }

  function hashCredentials(user, pass) {
    return sha256("trophub:" + user.trim().toLowerCase() + ":" + pass);
  }

  document.getElementById("lockBtn").addEventListener("click", function () {
    setUnlocked(false);
    renderTiles();
  });

  /* ---- Dialog ----------------------------------------------------------- */
  var dialog = document.getElementById("adminDialog");
  var views = {
    login: document.getElementById("viewLogin"),
    setup: document.getElementById("viewSetup"),
    setupDone: document.getElementById("viewSetupDone"),
    add: document.getElementById("viewAdd")
  };

  function show(view) {
    Object.keys(views).forEach(function (k) { views[k].hidden = k !== view; });
    var first = views[view].querySelector("input, select, button:not(.dialog__close)");
    if (first) setTimeout(function () { first.focus(); }, 30);
  }

  function openDialog() {
    if (!ADMIN.passwordHash) show("setup");
    else if (isUnlocked()) { renderManageList(); show("add"); }
    else show("login");
    clearErrors();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function closeDialog() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    dialog.querySelectorAll("form").forEach(function (f) { f.reset(); });
  }

  dialog.addEventListener("click", function (e) {
    if (e.target === dialog || e.target.closest("[data-close]")) closeDialog();
  });

  function clearErrors() {
    dialog.querySelectorAll(".form-error").forEach(function (el) {
      el.textContent = "";
      el.hidden = true;
    });
  }

  function showError(id, msg) {
    var el = document.getElementById(id);
    el.textContent = msg;
    el.hidden = false;
  }

  var CRYPTO_MSG = "Your browser blocked the secure login check. Open TropHub through its https:// address (for example on GitHub Pages).";

  // Login
  var failures = 0;
  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrors();
    var user = this.username.value;
    var pass = this.password.value;
    var btn = this.querySelector("button[type=submit]");
    btn.disabled = true;

    hashCredentials(user, pass).then(function (hash) {
      var userOk = user.trim().toLowerCase() === String(ADMIN.username).trim().toLowerCase();
      if (userOk && hash === ADMIN.passwordHash) {
        failures = 0;
        setUnlocked(true);
        renderTiles();
        renderManageList();
        show("add");
      } else {
        failures++;
        showError("loginError", "Incorrect username or password.");
      }
      setTimeout(function () { btn.disabled = false; }, Math.min(failures, 5) * 600);
    }).catch(function () {
      btn.disabled = false;
      showError("loginError", CRYPTO_MSG);
    });
  });

  // First-time setup
  document.getElementById("setupForm").addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrors();
    var user = this.username.value.trim();
    var pass = this.password.value;
    var pass2 = this.password2.value;
    if (user.length < 2) return showError("setupError", "Choose a username of at least 2 characters.");
    if (pass.length < 8) return showError("setupError", "Use a password of at least 8 characters.");
    if (pass !== pass2) return showError("setupError", "The passwords don't match.");

    hashCredentials(user, pass).then(function (hash) {
      var snippet =
        "window.TROPHUB_ADMIN = {\n" +
        '  username: "' + user.replace(/["\\]/g, "") + '",\n' +
        '  passwordHash: "' + hash + '"\n' +
        "};";
      document.getElementById("setupSnippet").textContent = snippet;
      show("setupDone");
    }).catch(function () {
      showError("setupError", CRYPTO_MSG);
    });
  });

  // Add a site
  var addForm = document.getElementById("addForm");

  addForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrors();
    if (!isUnlocked()) return show("login");

    var name = addForm.name.value.trim();
    var rawUrl = addForm.url.value.trim();
    var blurb = addForm.blurb.value.trim();
    var iconName = addForm.icon.value;

    if (!name) return showError("addError", "Give the site a name.");
    if (!/^https?:\/\//i.test(rawUrl)) rawUrl = "https://" + rawUrl;

    var url;
    try {
      url = new URL(rawUrl);
      if (!/^https?:$/.test(url.protocol) || url.hostname.indexOf(".") === -1) throw new Error();
    } catch (err) {
      return showError("addError", "Enter a valid web address, like example.com.");
    }

    var list = getCustomSites();
    var baseId = "custom-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    var id = baseId;
    var n = 2;
    while (byId[id]) id = baseId + "-" + n++;

    list.push({
      id: id,
      name: name.slice(0, 40),
      blurb: (blurb || url.hostname.replace(/^www\./, "")).slice(0, 90),
      url: url.href,
      icon: iconName,
      status: "live"
    });
    setCustomSites(list);
    loadSites();
    renderTiles();
    renderManageList();
    addForm.reset();
    addForm.name.focus();
    toast("Added " + name);
  });

  function removeCustom(id) {
    if (!isUnlocked()) return;
    var removed = byId[id];
    setCustomSites(getCustomSites().filter(function (s) { return s.id !== id; }));
    loadSites();
    renderTiles();
    renderManageList();
    renderActivity();
    if (removed) toast("Removed " + removed.name);
  }

  // List of added sites inside the dialog
  var manageList = document.getElementById("manageList");
  var manageWrap = document.getElementById("manageWrap");

  function renderManageList() {
    var list = getCustomSites();
    manageWrap.hidden = list.length === 0;
    manageList.innerHTML = list.map(function (s) {
      return '<li><span class="manage__icon">' + icon(s.icon, 15) + '</span>' +
        '<span class="manage__text"><strong>' + esc(s.name) + "</strong><span>" + esc(prettyUrl(s.url)) + "</span></span>" +
        '<button type="button" class="link-btn" data-remove="' + esc(s.id) + '">Remove</button></li>';
    }).join("");
  }

  manageList.addEventListener("click", function (e) {
    var rm = e.target.closest("[data-remove]");
    if (rm) removeCustom(rm.getAttribute("data-remove"));
  });

  // Copy added sites as HTML tiles to paste into index.html (makes them permanent)
  document.getElementById("copyCode").addEventListener("click", function () {
    var code = getCustomSites().map(function (s) {
      return '<a class="tile" href="' + esc(s.url) + '" data-icon="' + esc(s.icon) + '" data-status="live">\n' +
        '  <h3 class="tile__name">' + esc(s.name) + "</h3>\n" +
        '  <p class="tile__blurb">' + esc(s.blurb) + "</p>\n" +
        "</a>";
    }).join("\n\n");
    copy(code, "Copied. Paste it into the tile list in index.html.");
  });

  document.getElementById("copySnippet").addEventListener("click", function () {
    copy(document.getElementById("setupSnippet").textContent, "Copied");
  });

  function copy(text, msg) {
    var done = function () { toast(msg); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      dialog.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      ta.remove();
    }
  }

  /* ---- Toast ------------------------------------------------------------ */
  var toastEl = document.getElementById("toast");
  var toastTimer;
  function toast(msg) {
    // Keep the toast above the dialog when it is open.
    var host = dialog.open ? dialog : document.body;
    if (toastEl.parentNode !== host) host.appendChild(toastEl);
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2400);
  }

  /* ---- Activity --------------------------------------------------------- */
  var feed = document.getElementById("feed");
  var feedEmpty = document.getElementById("feedEmpty");
  var clearBtn = document.getElementById("clearActivity");

  function relTime(t) {
    var s = Math.round((Date.now() - t) / 1000);
    if (s < 45) return "Just now";
    var m = Math.round(s / 60);
    if (m < 60) return m + "m ago";
    var hr = Math.round(m / 60);
    if (hr < 24) return hr + "h ago";
    return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function dayLabel(t) {
    var d = new Date(t);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var start = new Date(d);
    start.setHours(0, 0, 0, 0);
    var diff = Math.round((today - start) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff < 7) return d.toLocaleDateString([], { weekday: "long" });
    return d.toLocaleDateString([], { day: "numeric", month: "short" });
  }

  function renderActivity() {
    var items = TV ? TV.getActivity() : [];
    var known = items.filter(function (it) { return byId[it.site]; });

    feedEmpty.hidden = known.length !== 0;
    clearBtn.hidden = known.length === 0;

    var html = "";
    var lastDay = "";
    known.slice(0, 30).forEach(function (it) {
      var s = byId[it.site];
      var day = dayLabel(it.t);
      if (day !== lastDay) {
        html += '<li class="feed__day">' + esc(day) + "</li>";
        lastDay = day;
      }
      var inner =
        '<span class="feed__icon">' + icon(s.icon, 16) + "</span>" +
        '<span class="feed__text">' +
          '<span class="feed__title"><strong>' + esc(s.name) + "</strong></span>" +
          '<span class="feed__detail">' + esc(it.action) + (it.detail ? " · " + esc(it.detail) : "") + "</span>" +
        "</span>" +
        '<span class="feed__time" title="' + esc(new Date(it.t).toLocaleString()) + '">' + relTime(it.t) + "</span>";
      html += '<li class="feed__item">' +
        (s.status === "soon"
          ? "<div>" + inner + "</div>"
          : '<a href="' + esc(s.url) + '"' + (isExternal(s.url) ? ' target="_blank" rel="noopener"' : "") + ">" + inner + "</a>") +
        "</li>";
    });
    feed.innerHTML = html;

    renderStats(known);
  }

  function renderStats(items) {
    var weekAgo = Date.now() - 7 * 86400000;
    var week = items.filter(function (it) { return it.t >= weekAgo; });
    document.getElementById("statWeek").textContent = week.length;

    var counts = {};
    week.forEach(function (it) { counts[it.site] = (counts[it.site] || 0) + 1; });
    var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0];
    document.getElementById("statTop").textContent = top ? byId[top].name : "—";
    document.getElementById("statLast").textContent = items.length ? relTime(items[0].t) : "—";
  }

  clearBtn.addEventListener("click", function () {
    if (TV) TV.clearActivity();
    renderActivity();
  });

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) renderActivity();
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "tropverse.activity") renderActivity();
    if (e.key === KEY_CUSTOM) { loadSites(); renderTiles(); renderActivity(); }
    if (e.key === "tropverse.theme" && TV) {
      document.documentElement.setAttribute("data-theme", TV.getTheme());
      updateThemeColor();
    }
  });
  setInterval(renderActivity, 60000);

  loadSites();
  renderTiles();
  renderActivity();
})();
