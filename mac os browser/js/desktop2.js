/* ============================================================
   macOS Web — panels, spotlight, desktop icons, boot & lock
   ============================================================ */
(function () {
  const APPS = window.APPS || {};
  const U = window.U;
  const SHELL = window.SHELL;

  /* ============================================================
     Control Center
     ============================================================ */
  const TILES = [
    { key: "wifi", icon: "wifi", label: "Wi-Fi", on: "Home", off: "Off" },
    { key: "bluetooth", icon: "bluetooth", label: "Bluetooth", on: "On", off: "Off" },
    { key: "airdrop", icon: "airdrop", label: "AirDrop", on: "Contacts", off: "Off" },
    { key: "focus", icon: "moon", label: "Focus", on: "On", off: "Off" }
  ];

  function renderCC(panel) {
    const s = Settings.data;
    panel.innerHTML =
      '<div class="cc-toggles">' +
        TILES.map((t) =>
          '<button class="cc-tile' + (s[t.key] ? " on" : "") + '" data-toggle="' + t.key + '" aria-pressed="' + !!s[t.key] + '">' +
            '<span class="cc-ico">' + uiIcon(t.icon) + "</span>" +
            '<span class="cc-label"><b>' + t.label + '</b><small>' + (s[t.key] ? t.on : t.off) + "</small></span>" +
          "</button>"
        ).join("") +
      "</div>" +
      '<div class="cc-block"><h4>Display <span data-bright-val>' + Math.round(s.brightness * 100) + '%</span></h4>' +
        '<div class="cc-row">' + uiIcon("sun") +
          '<input type="range" min="10" max="100" step="1" value="' + Math.round(s.brightness * 100) + '" data-bright />' +
        "</div></div>" +
      '<div class="cc-block"><h4>Sound <span data-vol-val>' + Math.round(s.volume * 100) + '%</span></h4>' +
        '<div class="cc-row">' + uiIcon("volume") +
          '<input type="range" min="0" max="100" step="1" value="' + Math.round(s.volume * 100) + '" data-vol />' +
        "</div></div>" +
      '<div class="cc-footer">' +
        '<button class="cc-tile" data-dark><span class="cc-ico">' + uiIcon(Settings.resolvedTheme() === "dark" ? "moon" : "sun") +
          '</span><span class="cc-label"><b>' + (Settings.resolvedTheme() === "dark" ? "Dark Mode" : "Light Mode") + "</b><small>Appearance</small></span></button>" +
        '<button class="cc-tile" data-lock><span class="cc-ico">' + uiIcon("lock") +
          '</span><span class="cc-label"><b>Lock Screen</b><small>Secure the Mac</small></span></button>' +
      "</div>";

    const bright = panel.querySelector("[data-bright]");
    bright.style.setProperty("--val", ((Number(bright.value) - 10) / 90) * 100 + "%");
    bright.addEventListener("input", () => {
      Settings.set("brightness", Number(bright.value) / 100);
      bright.style.setProperty("--val", ((Number(bright.value) - 10) / 90) * 100 + "%");
      panel.querySelector("[data-bright-val]").textContent = bright.value + "%";
    });

    const vol = panel.querySelector("[data-vol]");
    vol.style.setProperty("--val", vol.value + "%");
    vol.addEventListener("input", () => {
      Settings.set("volume", Number(vol.value) / 100);
      vol.style.setProperty("--val", vol.value + "%");
      panel.querySelector("[data-vol-val]").textContent = vol.value + "%";
    });

    panel.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.toggle;
        Settings.set(key, !Settings.get(key));
        renderCC(panel);
        if (key === "focus" && Settings.get("focus")) {
          UI.toast("Focus", "Notifications will stay quiet while Focus is on.", { force: true });
        }
      });
    });

    panel.querySelector("[data-dark]").addEventListener("click", () => {
      Settings.toggleTheme();
      renderCC(panel);
    });
    panel.querySelector("[data-lock]").addEventListener("click", () => {
      SHELL.closePanels();
      SHELL.lockScreen();
    });
  }

  SHELL.toggleControlCenter = function () {
    const layer = document.getElementById("panelLayer");
    const wasOpen = layer.querySelector('.panel[data-panel="cc"]');
    SHELL.closePanels();
    if (wasOpen) return;
    const panel = document.createElement("div");
    panel.className = "panel cc-panel";
    panel.dataset.panel = "cc";
    layer.appendChild(panel);
    renderCC(panel);
    document.getElementById("ccBtn").classList.add("open");
  };

  /* ============================================================
     Notification Center
     ============================================================ */
  function miniCalendar() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const dows = ["S", "M", "T", "W", "T", "F", "S"];
    let cells = dows.map((d) => '<span class="dow">' + d + "</span>").join("");
    for (let i = 0; i < first; i++) cells += "<span></span>";
    for (let d = 1; d <= days; d++) {
      cells += '<span class="day' + (d === now.getDate() ? " today" : "") + '">' + d + "</span>";
    }
    return '<div class="mini-cal">' + cells + "</div>";
  }

  function renderNC(panel) {
    const now = new Date();
    panel.innerHTML =
      '<div class="nc-date">' + now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) + "</div>" +
      '<div class="nc-time" id="ncTime">' + now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + "</div>" +
      '<div class="nc-widget">' +
        '<div class="nc-widget-head"><span>' + now.toLocaleDateString([], { month: "long", year: "numeric" }) + "</span><span>Calendar</span></div>" +
        miniCalendar() +
      "</div>" +
      '<div class="nc-section-title"><span>Notifications</span><button data-clear>Clear</button></div>' +
      '<div class="nc-list"></div>';

    const list = panel.querySelector(".nc-list");
    if (!UI.notifications.length) {
      list.innerHTML = '<div class="nc-empty">No New Notifications</div>';
    } else {
      list.innerHTML = UI.notifications
        .slice(0, 5)
        .map(
          (n) =>
            '<div class="nc-note"><div class="n-ico">' + appIcon(n.icon) + "</div>" +
            "<div><b>" + U.esc(n.title) + "</b><p>" + U.esc(n.text) + "</p></div></div>"
        )
        .join("");
    }

    panel.querySelector("[data-clear]").addEventListener("click", () => {
      UI.notifications = [];
      renderNC(panel);
    });
  }

  SHELL.toggleNotificationCenter = function () {
    const layer = document.getElementById("panelLayer");
    const wasOpen = layer.querySelector('.panel[data-panel="nc"]');
    SHELL.closePanels();
    if (wasOpen) return;
    const panel = document.createElement("div");
    panel.className = "panel nc-panel";
    panel.dataset.panel = "nc";
    panel.style.width = "336px";
    panel.style.padding = "14px";
    layer.appendChild(panel);
    renderNC(panel);
    document.getElementById("clockBtn").classList.add("open");
    window.NOTIF_RENDER = () => {
      const p = document.querySelector('.panel[data-panel="nc"]');
      if (p) renderNC(p);
    };
  };

  /* ============================================================
     Spotlight
     ============================================================ */
  const spotlight = document.getElementById("spotlight");
  const spotInput = document.getElementById("spotlightInput");
  const spotResults = document.getElementById("spotlightResults");
  let spotItems = [];
  let spotIndex = 0;

  function actionIcon(name) {
    return '<span class="act-ico">' + uiIcon(name) + "</span>";
  }

  function fileResult(path, node) {
    let icon = appIcon("doc");
    let kind = "Document";
    if (node.type === "dir") { icon = appIcon("folder"); kind = "Folder"; }
    else if (node.kind === "app") { icon = appIcon(node.app || "generic"); kind = "Application"; }
    else if (node.kind === "image") { icon = appIcon("image"); kind = "Image"; }
    const sub = path.replace(FS.home, "~");
    return {
      title: node.name,
      sub,
      kind,
      iconHTML: icon,
      run() {
        if (node.type === "dir") WM.open("finder", { title: node.name, props: { path } });
        else if (node.kind === "app") WM.open(node.app);
        else if (node.kind === "image") WM.open("preview", { title: node.name, props: { art: node.art, title: node.name, subtitle: node.content, path } });
        else WM.open("textedit", { title: node.name, props: { path } });
      }
    };
  }

  function buildResults(q) {
    const query = q.trim().toLowerCase();
    const results = [];

    Object.entries(APPS)
      .filter(([, app]) => app.inDock)
      .sort((a, b) => (a[1].order || 0) - (b[1].order || 0))
      .forEach(([id, app]) => {
        if (!query || app.name.toLowerCase().includes(query) || id.includes(query)) {
          results.push({
            title: app.name,
            sub: "Application",
            kind: "App",
            iconHTML: appIcon(app.icon),
            run: () => WM.open(id)
          });
        }
      });

    const actions = [
      {
        title: Settings.resolvedTheme() === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        sub: "Appearance",
        icon: Settings.resolvedTheme() === "dark" ? "sun" : "moon",
        run: () => Settings.toggleTheme()
      },
      { title: "Change Wallpaper", sub: "System Settings", icon: "image", run: () => WM.open("settings") },
      { title: "Lock Screen", sub: "System", icon: "lock", run: () => SHELL.lockScreen() },
      {
        title: "Empty Trash",
        sub: "Finder",
        icon: "trash",
        run: async () => {
          const items = FS.list(FS.home + "/.Trash");
          if (!items.length) return UI.toast("Trash", "The Trash is already empty.");
          const ok = await UI.confirm({ title: "Empty Trash?", message: "Delete " + items.length + " item(s) permanently?", okLabel: "Empty", danger: true });
          if (!ok) return;
          items.forEach((n) => FS.remove(FS.join(FS.home + "/.Trash", n.name)));
          UI.toast("Trash", "Trash emptied.");
        }
      },
      {
        title: "About This Mac",
        sub: "System",
        icon: "apple",
        run: () =>
          UI.alert({
            title: "macOS Web",
            icon: "finder",
            message: "Version 1.0 · Web Build\n\nApple M-Web · 64 GB\nHTML, CSS and vanilla JavaScript.",
            cancelLabel: null
          })
      },
      { title: "Restart", sub: "System", icon: "refresh", run: () => SHELL.restart() }
    ];

    actions.forEach((a) => {
      if (!query || a.title.toLowerCase().includes(query)) {
        results.push({
          title: a.title,
          sub: a.sub,
          kind: "Action",
          iconHTML: actionIcon(a.icon),
          run: a.run
        });
      }
    });

    if (query) {
      const found = [];
      FS.walk(FS.home, (path, node) => {
        if (found.length >= 7) return false;
        if (node.name.toLowerCase().includes(query)) found.push({ path, node });
      }, 4);
      found.forEach(({ path, node }) => results.push(fileResult(path, node)));
    }

    return results;
  }

  function paintSpotlight() {
    if (!spotItems.length) {
      spotResults.innerHTML = '<div class="spot-empty">No results</div>';
      return;
    }
    spotResults.innerHTML = spotItems
      .map(
        (r, i) =>
          '<div class="spot-row' + (i === spotIndex ? " active" : "") + '" data-i="' + i + '">' +
            '<span class="s-ico">' + r.iconHTML + "</span>" +
            '<span class="s-text"><span class="s-title">' + U.esc(r.title) + '</span><span class="s-sub">' + U.esc(r.sub || "") + "</span></span>" +
            '<span class="s-kind">' + r.kind + "</span>" +
          "</div>"
      )
      .join("");

    spotResults.querySelectorAll(".spot-row").forEach((row) => {
      row.addEventListener("mouseenter", () => {
        spotIndex = Number(row.dataset.i);
        spotResults.querySelectorAll(".spot-row").forEach((r) => r.classList.toggle("active", r === row));
      });
      row.addEventListener("click", () => runSpotlight(Number(row.dataset.i)));
    });

    const active = spotResults.querySelector(".spot-row.active");
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
  }

  function runSpotlight(i) {
    const item = spotItems[i];
    if (!item) return;
    SHELL.closeSpotlight();
    item.run();
  }

  function refreshSpotlight() {
    spotItems = buildResults(spotInput.value);
    spotIndex = 0;
    paintSpotlight();
  }

  SHELL.openSpotlight = function () {
    SHELL.closeMenu();
    SHELL.closePanels();
    spotlight.classList.add("open");
    spotlight.setAttribute("aria-hidden", "false");
    spotInput.value = "";
    refreshSpotlight();
    setTimeout(() => spotInput.focus(), 40);
  };

  SHELL.closeSpotlight = function () {
    spotlight.classList.remove("open");
    spotlight.setAttribute("aria-hidden", "true");
    spotInput.blur();
  };

  SHELL.toggleSpotlight = function () {
    if (spotlight.classList.contains("open")) SHELL.closeSpotlight();
    else SHELL.openSpotlight();
  };

  spotInput.addEventListener("input", refreshSpotlight);
  spotInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (spotItems.length) {
        spotIndex = (spotIndex + 1) % spotItems.length;
        paintSpotlight();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (spotItems.length) {
        spotIndex = (spotIndex - 1 + spotItems.length) % spotItems.length;
        paintSpotlight();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      runSpotlight(spotIndex);
    }
  });
  spotlight.addEventListener("mousedown", (e) => {
    if (e.target === spotlight) SHELL.closeSpotlight();
  });

  /* ============================================================
     Desktop icons & context menu
     ============================================================ */
  const desktopItems = [
    { name: "Macintosh HD", icon: "drive", path: "/" },
    { name: "Documents", icon: "folder", path: FS.home + "/Documents" },
    { name: "Downloads", icon: "folder", path: FS.home + "/Downloads" },
    { name: "Pictures", icon: "folder", path: FS.home + "/Pictures" },
    { name: "Trash", icon: "trash", path: FS.home + "/.Trash" }
  ];

  function buildDesktopIcons() {
    const wrap = document.getElementById("desktopIcons");
    wrap.innerHTML = "";
    desktopItems.forEach((item) => {
      const el = document.createElement("button");
      el.className = "desk-icon";
      el.innerHTML = appIcon(item.icon) + '<span class="name">' + U.esc(item.name) + "</span>";
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        wrap.querySelectorAll(".desk-icon").forEach((i) => i.classList.remove("selected"));
        el.classList.add("selected");
        WM.blur();
      });
      el.addEventListener("dblclick", () => {
        WM.open("finder", { title: item.name, props: { path: item.path } });
      });
      el.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        SHELL.showMenuAt(e.clientX, e.clientY, [
          { label: "Open", action: () => WM.open("finder", { title: item.name, props: { path: item.path } }) },
          { label: "Show in Finder", action: () => WM.open("finder", { title: item.name, props: { path: item.path } }) },
          { sep: true },
          { label: "Get Info", action: () => UI.alert({ title: item.name, message: item.path, icon: item.icon, cancelLabel: null }) }
        ]);
      });
      wrap.appendChild(el);
    });
  }

  async function newDesktopFolder() {
    const name = await UI.prompt({ title: "New Folder", message: "Create a folder on the Desktop", value: "untitled folder", okLabel: "Create" });
    if (!name) return;
    const path = FS.join(FS.home + "/Desktop", name);
    if (FS.exists(path)) return UI.toast("Finder", "An item named “" + name + "” already exists.");
    FS.mkdir(path);
    UI.toast("Finder", "Created “" + name + "” on the Desktop.");
  }

  function wireDesktop() {
    const desktop = document.getElementById("desktop");
    desktop.addEventListener("mousedown", (e) => {
      if (!e.target.closest(".desk-icon")) {
        desktop.querySelectorAll(".desk-icon").forEach((i) => i.classList.remove("selected"));
        WM.blur();
      }
    });
    desktop.addEventListener("contextmenu", (e) => {
      if (e.target.closest(".desk-icon")) return;
      e.preventDefault();
      SHELL.showMenuAt(e.clientX, e.clientY, [
        { label: "New Folder…", action: newDesktopFolder },
        { label: "Change Wallpaper…", action: () => WM.open("settings") },
        { sep: true },
        { label: "Open Terminal", action: () => WM.open("terminal") },
        { label: "Open Finder", action: () => WM.open("finder") },
        { sep: true },
        { label: "Lock Screen", action: () => SHELL.lockScreen() },
        { label: "About This Mac", action: () => UI.toast("About", "macOS Web 1.0 — built with HTML, CSS and JavaScript.", { icon: "finder" }) }
      ]);
    });
  }

  /* ============================================================
     Boot, lock, shutdown
     ============================================================ */
  let booted = false;
  let welcomed = false;

  SHELL.startBoot = function () {
    const boot = document.getElementById("boot");
    const lock = document.getElementById("lock");
    boot.classList.remove("hide");
    lock.classList.remove("show");
    booted = false;
    setTimeout(() => {
      boot.classList.add("hide");
      lock.classList.add("show");
      booted = true;
      SHELL.updateClock();
    }, 1700);
  };

  SHELL.lockScreen = function () {
    SHELL.closeMenu();
    SHELL.closePanels();
    SHELL.closeSpotlight();
    document.getElementById("lock").classList.add("show");
    SHELL.updateClock();
  };

  SHELL.unlock = function () {
    const lock = document.getElementById("lock");
    if (!lock.classList.contains("show")) return;
    lock.classList.remove("show");
    SHELL.updateClock();
    if (!welcomed) {
      welcomed = true;
      setTimeout(() => {
        UI.toast("Welcome to macOS Web", "Press ⌘/Ctrl + Space for Spotlight, or click an app in the Dock to begin.", {
          icon: "finder",
          force: true,
          duration: 6000
        });
      }, 700);
    }
  };

  SHELL.restart = async function () {
    const ok = await UI.confirm({ title: "Restart your Mac?", message: "All open windows will be closed and the desktop will start again.", okLabel: "Restart" });
    if (ok) location.reload();
  };

  SHELL.shutdown = async function () {
    const ok = await UI.confirm({ title: "Shut down your Mac?", message: "The desktop will be closed until you power it back on.", okLabel: "Shut Down" });
    if (!ok) return;
    SHELL.closeMenu();
    SHELL.closePanels();
    SHELL.closeSpotlight();
    document.getElementById("lock").classList.remove("show");
    document.getElementById("shutdown").classList.add("show");
  };

  function wireLock() {
    const lock = document.getElementById("lock");
    lock.addEventListener("click", () => SHELL.unlock());
    lock.addEventListener("keydown", (e) => {
      if (e.key === "Enter") SHELL.unlock();
    });
    document.getElementById("shutdown").addEventListener("click", () => {
      document.getElementById("shutdown").classList.remove("show");
      SHELL.startBoot();
    });
  }

  /* ============================================================
     Keyboard shortcuts
     ============================================================ */
  function wireKeys() {
    document.addEventListener("keydown", (e) => {
      const mod = e.metaKey || e.ctrlKey;
      const lockOpen = document.getElementById("lock").classList.contains("show");

      if (lockOpen) {
        if (e.key === "Enter") { e.preventDefault(); SHELL.unlock(); }
        return;
      }

      if (mod && e.code === "Space") {
        e.preventDefault();
        SHELL.toggleSpotlight();
        return;
      }

      if (e.key === "Escape") {
        if (spotlight.classList.contains("open")) SHELL.closeSpotlight();
        SHELL.closeMenu();
        SHELL.closePanels();
        return;
      }

      if (!mod) return;
      const k = e.key.toLowerCase();
      const hasWindow = !!WM.active();

      if (k === "w" && hasWindow) {
        e.preventDefault();
        WM.closeActive();
      } else if (k === "m" && hasWindow) {
        e.preventDefault();
        WM.minimizeActive();
      } else if (k === "n") {
        e.preventDefault();
        WM.open(SHELL.activeAppId());
      } else if (k === "q" && hasWindow) {
        e.preventDefault();
        WM.closeApp(WM.active().appId);
      } else if (k === ",") {
        e.preventDefault();
        WM.open("settings");
      } else if (k === "q" && e.shiftKey) {
        e.preventDefault();
        SHELL.lockScreen();
      }
    });
  }

  /* ============================================================
     Init
     ============================================================ */
  function init() {
    Settings.apply();
    if (SHELL.buildDock) SHELL.buildDock();
    buildDesktopIcons();
    wireDesktop();
    wireLock();
    wireKeys();
    SHELL.renderMenus();
    SHELL.updateClock();
    SHELL.startBoot();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
