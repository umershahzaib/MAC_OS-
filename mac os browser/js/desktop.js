/* ============================================================
   macOS Web — desktop shell (settings, dock, menu bar, dialogs)
   ============================================================ */
(function () {
  const APPS = window.APPS || {};
  const U = window.U;
  const SHELL = (window.SHELL = {});

  /* ============================================================
     Wallpapers & settings
     ============================================================ */
  window.WALLPAPERS = [
    {
      id: "ventura",
      name: "Ventura",
      css:
        "radial-gradient(1200px 900px at 10% 95%, rgba(255,138,92,.55), transparent 60%)," +
        "radial-gradient(1100px 800px at 90% 8%, rgba(126,90,255,.6), transparent 62%)," +
        "radial-gradient(900px 700px at 62% 46%, rgba(0,190,255,.32), transparent 65%)," +
        "linear-gradient(155deg,#0b1230 0%,#171a4a 40%,#351b5c 72%,#6b2246 100%)"
    },
    {
      id: "sonoma",
      name: "Sonoma",
      css:
        "radial-gradient(1000px 800px at 8% 92%, rgba(255,176,107,.7), transparent 60%)," +
        "radial-gradient(900px 700px at 70% 86%, rgba(255,95,158,.6), transparent 62%)," +
        "radial-gradient(900px 800px at 90% 12%, rgba(157,107,255,.65), transparent 62%)," +
        "linear-gradient(160deg,#180f2b 0%,#33144d 50%,#571d4c 100%)"
    },
    {
      id: "monterey",
      name: "Monterey",
      css:
        "radial-gradient(1000px 800px at 15% 15%, rgba(0,224,214,.4), transparent 60%)," +
        "radial-gradient(1000px 900px at 85% 90%, rgba(170,92,255,.55), transparent 62%)," +
        "radial-gradient(800px 600px at 55% 45%, rgba(30,90,255,.45), transparent 65%)," +
        "linear-gradient(150deg,#061a24 0%,#0c2c46 45%,#221a4d 100%)"
    },
    {
      id: "bigsur",
      name: "Big Sur",
      css:
        "radial-gradient(1100px 800px at 12% 88%, rgba(0,198,255,.55), transparent 62%)," +
        "radial-gradient(900px 700px at 82% 20%, rgba(255,122,90,.45), transparent 60%)," +
        "radial-gradient(900px 700px at 60% 60%, rgba(90,60,220,.5), transparent 65%)," +
        "linear-gradient(165deg,#071330 0%,#0d2a5e 45%,#2b1a63 100%)"
    },
    {
      id: "graphite",
      name: "Graphite",
      css:
        "radial-gradient(1000px 700px at 20% 90%, rgba(120,130,150,.28), transparent 60%)," +
        "radial-gradient(900px 700px at 85% 10%, rgba(90,100,120,.3), transparent 60%)," +
        "linear-gradient(160deg,#0c0d10 0%,#191b20 50%,#2a2d35 100%)"
    },
    {
      id: "mint",
      name: "Mint",
      css:
        "radial-gradient(1000px 800px at 15% 85%, rgba(120,255,214,.55), transparent 62%)," +
        "radial-gradient(900px 700px at 85% 20%, rgba(90,200,255,.55), transparent 60%)," +
        "radial-gradient(800px 600px at 65% 55%, rgba(190,255,150,.3), transparent 65%)," +
        "linear-gradient(160deg,#07231f 0%,#0d3a44 48%,#14495a 100%)"
    }
  ];

  const DEFAULTS = {
    theme: "dark",
    wallpaper: "ventura",
    accent: "#0a84ff",
    dockSize: 52,
    magnify: true,
    dots: true,
    clock24: false,
    showDate: true,
    volume: 0.7,
    brightness: 1,
    sound: true,
    focus: false,
    wifi: true,
    bluetooth: true,
    airdrop: false
  };

  const Settings = (window.Settings = {
    data: Object.assign({}, DEFAULTS),
    load() {
      try {
        const raw = localStorage.getItem("macosweb.settings.v1");
        if (raw) this.data = Object.assign({}, DEFAULTS, JSON.parse(raw));
      } catch (err) { /* ignore */ }
    },
    save() {
      try { localStorage.setItem("macosweb.settings.v1", JSON.stringify(this.data)); } catch (err) { /* ignore */ }
    },
    get(key) { return this.data[key]; },
    set(key, value) {
      this.data[key] = value;
      this.save();
      this.apply();
      if (key === "volume") document.dispatchEvent(new CustomEvent("volume:change"));
      if (key === "theme" || key === "accent" || key === "wallpaper") document.dispatchEvent(new CustomEvent("theme:change"));
    },
    resolvedTheme() {
      if (this.data.theme === "auto") {
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      }
      return this.data.theme;
    },
    toggleTheme() {
      this.set("theme", this.resolvedTheme() === "dark" ? "light" : "dark");
    },
    apply() {
      const root = document.documentElement;
      document.body.dataset.theme = this.resolvedTheme();
      document.body.dataset.wallpaper = this.data.wallpaper;
      root.style.setProperty("--accent", this.data.accent);
      root.style.setProperty("--dock-size", this.data.dockSize + "px");
      const dim = document.getElementById("brightness");
      if (dim) dim.style.opacity = String((1 - this.data.brightness) * 0.62);
      const dock = document.getElementById("dock");
      if (dock) dock.classList.toggle("no-dots", !this.data.dots);
      SHELL.updateClock && SHELL.updateClock();
    }
  });

  Settings.load();

  if (window.matchMedia) {
    try {
      window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
        if (Settings.get("theme") === "auto") Settings.apply();
      });
    } catch (err) { /* ignore */ }
  }

  /* ============================================================
     Sound
     ============================================================ */
  let audioCtx = null;
  function beep(freq, force) {
    if (!force && !Settings.get("sound")) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq || 740;
      const t = audioCtx.currentTime;
      const vol = Math.max(0.05, Settings.get("volume"));
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.045 * vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    } catch (err) { /* audio is optional */ }
  }
  SHELL.beep = beep;

  /* ============================================================
     Clock
     ============================================================ */
  SHELL.formatClock = function (date, withDate) {
    const t = date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: !Settings.get("clock24")
    });
    if (!withDate || !Settings.get("showDate")) return t;
    const d = date.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
    return d + "  " + t;
  };

  SHELL.updateClock = function () {
    const now = new Date();
    const mb = document.getElementById("mbTime");
    if (mb) mb.textContent = SHELL.formatClock(now, true);
    const lt = document.getElementById("lockTime");
    if (lt) lt.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
    const ld = document.getElementById("lockDate");
    if (ld) ld.textContent = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
    const ncTime = document.getElementById("ncTime");
    if (ncTime) ncTime.textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  };

  setInterval(SHELL.updateClock, 1000);

  /* ============================================================
     UI: dialogs, toasts, menus
     ============================================================ */
  const UI = (window.UI = {});
  UI.notifications = [];

  UI.toast = function (title, text, opts) {
    opts = opts || {};
    UI.notifications.unshift({ title, text, icon: opts.icon || "finder", time: Date.now() });
    UI.notifications = UI.notifications.slice(0, 8);
    if (window.NOTIF_RENDER) window.NOTIF_RENDER();
    beep(860);
    if (Settings.get("focus") && !opts.force) return;

    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML =
      '<div class="t-ico">' + appIcon(opts.icon || "finder") + "</div>" +
      '<div class="t-body"><div class="t-title">' + U.esc(title) + "</div>" +
        '<div class="t-text">' + U.esc(text || "") + "</div></div>" +
      '<button class="t-close" aria-label="Close">×</button>';
    document.getElementById("toasts").appendChild(el);
    const dismiss = () => {
      if (!el.isConnected) return;
      el.classList.add("out");
      setTimeout(() => el.remove(), 240);
    };
    el.querySelector(".t-close").addEventListener("click", dismiss);
    if (opts.sticky) el.addEventListener("mouseenter", () => clearTimeout(timer));
    const timer = setTimeout(dismiss, opts.duration || 4600);
  };

  UI.dialog = function (opts) {
    return new Promise((resolve) => {
      const backdrop = document.createElement("div");
      backdrop.className = "dialog-backdrop";
      const hasInput = !!opts.input;
      backdrop.innerHTML =
        '<div class="dialog" role="dialog">' +
          '<div class="dialog-body">' +
            (opts.icon ? '<div class="dialog-icon">' + appIcon(opts.icon) + "</div>" : "") +
            '<div class="dialog-title">' + U.esc(opts.title || "") + "</div>" +
            '<div class="dialog-text">' + U.esc(opts.message || "") + "</div>" +
            (hasInput ? '<input class="dialog-input" value="' + U.esc(opts.value || "") + '" />' : "") +
          "</div>" +
          '<div class="dialog-buttons">' +
            (opts.cancelLabel === null ? "" : '<button class="dialog-btn cancel">' + U.esc(opts.cancelLabel || "Cancel") + "</button>") +
            '<button class="dialog-btn primary' + (opts.danger ? " danger" : "") + '">' + U.esc(opts.okLabel || "OK") + "</button>" +
          "</div>" +
        "</div>";
      document.body.appendChild(backdrop);
      const input = backdrop.querySelector(".dialog-input");
      const close = (val) => {
        document.removeEventListener("keydown", onKey, true);
        backdrop.remove();
        resolve(val);
      };
      function onKey(e) {
        if (e.key === "Escape") { e.stopPropagation(); close(hasInput ? null : false); }
        else if (e.key === "Enter") { e.stopPropagation(); close(hasInput ? (input.value.trim() || null) : true); }
      }
      document.addEventListener("keydown", onKey, true);
      backdrop.querySelector(".primary").addEventListener("click", () =>
        close(hasInput ? (input.value.trim() || null) : true)
      );
      const cancel = backdrop.querySelector(".cancel");
      if (cancel) cancel.addEventListener("click", () => close(hasInput ? null : false));
      backdrop.addEventListener("mousedown", (e) => {
        if (e.target === backdrop) close(hasInput ? null : false);
      });
      if (input) setTimeout(() => { input.focus(); input.select(); }, 30);
      else setTimeout(() => backdrop.querySelector(".primary").focus(), 30);
    });
  };

  UI.alert = function (opts) {
    return UI.dialog(Object.assign({ okLabel: "OK", cancelLabel: null }, opts));
  };
  UI.confirm = function (opts) {
    return UI.dialog(Object.assign({ okLabel: "OK", cancelLabel: "Cancel" }, opts));
  };
  UI.prompt = function (opts) {
    return UI.dialog(Object.assign({ input: true, okLabel: "OK", cancelLabel: "Cancel" }, opts));
  };
  UI.beep = (freq) => beep(freq, true);

  /* ---------- menus ---------- */
  let openMenu = null;
  let openMenuAnchor = null;

  function closeMenu() {
    if (openMenu) openMenu.remove();
    openMenu = null;
    openMenuAnchor = null;
    document.querySelectorAll(".mb-item.open").forEach((b) => b.classList.remove("open"));
  }

  function placeMenu(menu, x, y) {
    menu.style.left = "0px";
    menu.style.top = "0px";
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    let left = Math.max(6, Math.min(window.innerWidth - w - 6, x));
    let top = y;
    if (top + h > window.innerHeight - 8) top = Math.max(6, y - h - 24);
    menu.style.left = left + "px";
    menu.style.top = top + "px";
  }

  function buildMenu(items) {
    const menu = document.createElement("div");
    menu.className = "menu";
    menu.setAttribute("role", "menu");
    items.forEach((item) => {
      if (item.sep) {
        const sep = document.createElement("div");
        sep.className = "menu-sep";
        menu.appendChild(sep);
        return;
      }
      if (item.header) {
        const h = document.createElement("div");
        h.className = "menu-header";
        h.textContent = item.header;
        menu.appendChild(h);
        return;
      }
      const btn = document.createElement("button");
      btn.className = "menu-item" + (item.disabled ? " disabled" : "");
      btn.setAttribute("role", "menuitem");
      btn.innerHTML =
        "<span>" + U.esc(item.label) + "</span>" +
        (item.shortcut ? '<span class="shortcut">' + U.esc(item.shortcut) + "</span>" : "");
      if (!item.disabled && item.action) {
        btn.addEventListener("click", () => {
          closeMenu();
          item.action();
        });
      }
      menu.appendChild(btn);
    });
    return menu;
  }

  function showMenuAt(x, y, items) {
    closeMenu();
    const menu = buildMenu(items);
    document.getElementById("menuLayer").appendChild(menu);
    placeMenu(menu, x, y);
    openMenu = menu;
    return menu;
  }

  function showMenu(anchor, items) {
    closeMenu();
    closePanels();
    const menu = buildMenu(items);
    document.getElementById("menuLayer").appendChild(menu);
    const r = anchor.getBoundingClientRect();
    placeMenu(menu, r.left, r.bottom + 3);
    openMenu = menu;
    openMenuAnchor = anchor;
    anchor.classList.add("open");
  }

  function closePanels() {
    const layer = document.getElementById("panelLayer");
    if (layer) layer.innerHTML = "";
    document.querySelectorAll("#ccBtn, #clockBtn, #wifiBtn").forEach((b) => b.classList.remove("open"));
  }

  SHELL.closeMenu = closeMenu;
  SHELL.showMenu = showMenu;
  SHELL.showMenuAt = showMenuAt;
  SHELL.closePanels = closePanels;

  /* ============================================================
     Dock
     ============================================================ */
  const dock = document.getElementById("dock");
  const dockTooltip = document.getElementById("dockTooltip");

  function updateBadges() {
    dock.querySelectorAll(".dock-item").forEach((item) => {
      const id = item.dataset.app;
      if (!id) return;
      const app = APPS[id];
      const badge = item.querySelector(".dock-badge");
      if (!badge) return;
      const count = app && app.badge ? app.badge() : 0;
      badge.textContent = count > 99 ? "99+" : String(count);
      badge.style.display = count > 0 ? "flex" : "none";
    });
  }

  function updateRunning() {
    const running = WM.runningApps();
    dock.querySelectorAll(".dock-item[data-app]").forEach((item) => {
      item.classList.toggle("running", running.has(item.dataset.app));
    });
  }

  function updateDockState() {
    updateRunning();
    updateBadges();
  }
  SHELL.updateDockState = updateDockState;

  function dockClick(appId, item) {
    if (WM.bringApp(appId)) return;
    WM.open(appId);
    if (item) {
      item.classList.remove("bounce");
      void item.offsetWidth;
      item.classList.add("bounce");
      setTimeout(() => item.classList.remove("bounce"), 700);
    }
  }

  function buildDock() {
    dock.innerHTML = "";
    Object.entries(APPS)
      .filter(([, app]) => app.inDock)
      .sort((a, b) => (a[1].order || 0) - (b[1].order || 0))
      .forEach(([id, app]) => {
        const item = document.createElement("button");
        item.className = "dock-item";
        item.dataset.app = id;
        item.setAttribute("aria-label", app.name);
        item.innerHTML =
          appIcon(app.icon) +
          '<span class="dock-dot"></span>' +
          '<span class="dock-badge" style="display:none"></span>';
        item.addEventListener("click", () => dockClick(id, item));
        item.addEventListener("mouseenter", () => showDockTip(item, app.name));
        item.addEventListener("mousemove", () => positionDockTip(item));
        item.addEventListener("mouseleave", hideDockTip);
        item.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          showMenuAt(e.clientX, e.clientY, [
            { label: "Open", action: () => dockClick(id, item) },
            { label: "Show All Windows", action: () => WM.bringApp(id) },
            { sep: true },
            { label: "Quit " + app.name, action: () => WM.closeApp(id), disabled: WM.count(id) === 0 }
          ]);
        });
        dock.appendChild(item);
      });

    const sep = document.createElement("div");
    sep.className = "dock-sep";
    dock.appendChild(sep);

    const trash = document.createElement("button");
    trash.className = "dock-item";
    trash.dataset.special = "trash";
    trash.setAttribute("aria-label", "Trash");
    trash.innerHTML = appIcon("trash") + '<span class="dock-dot"></span>';
    trash.addEventListener("click", (e) => {
      const count = FS.list(FS.home + "/.Trash").length;
      if (count === 0 && !e.shiftKey) {
        UI.toast("Trash", "The Trash is empty.");
        return;
      }
      WM.open("finder", { title: "Trash", props: { path: FS.home + "/.Trash" } });
    });
    trash.addEventListener("mouseenter", () => showDockTip(trash, "Trash"));
    trash.addEventListener("mouseleave", hideDockTip);
    trash.addEventListener("contextmenu", async (e) => {
      e.preventDefault();
      const items = FS.list(FS.home + "/.Trash");
      if (!items.length) {
        UI.toast("Trash", "The Trash is empty.");
        return;
      }
      showMenuAt(e.clientX, e.clientY, [
        { label: "Open Trash", action: () => WM.open("finder", { title: "Trash", props: { path: FS.home + "/.Trash" } }) },
        { sep: true },
        {
          label: "Empty Trash…",
          action: async () => {
            const ok = await UI.confirm({
              title: "Empty Trash?",
              message: "The " + items.length + " item(s) in the Trash will be deleted permanently.",
              okLabel: "Empty",
              danger: true
            });
            if (!ok) return;
            items.forEach((n) => FS.remove(FS.join(FS.home + "/.Trash", n.name)));
            UI.toast("Trash", "Trash emptied.");
          }
        }
      ]);
    });
    dock.appendChild(trash);

    updateDockState();
    wireMagnification();
  }

  function showDockTip(item, label) {
    dockTooltip.textContent = label;
    dockTooltip.classList.add("show");
    positionDockTip(item);
  }
  function positionDockTip(item) {
    const r = item.getBoundingClientRect();
    dockTooltip.style.left = r.left + r.width / 2 + "px";
    dockTooltip.style.bottom = window.innerHeight - r.top + 10 + "px";
  }
  function hideDockTip() {
    dockTooltip.classList.remove("show");
  }

  function wireMagnification() {
    const items = () => Array.from(dock.querySelectorAll(".dock-item"));
    dock.addEventListener("mousemove", (e) => {
      if (!Settings.get("magnify")) return;
      dock.classList.add("magnifying");
      items().forEach((item) => {
        const r = item.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const dist = Math.abs(e.clientX - cx);
        const s = 1 + 0.55 * Math.exp(-Math.pow(dist / 88, 2));
        item.style.transform = "translateY(" + -(s - 1) * 24 + "px) scale(" + s.toFixed(3) + ")";
        item.style.setProperty("--s", s.toFixed(3));
      });
    });
    dock.addEventListener("mouseleave", () => {
      dock.classList.remove("magnifying");
      requestAnimationFrame(() => {
        items().forEach((item) => {
          item.style.transform = "";
          item.style.setProperty("--s", "1");
        });
      });
    });
  }

  document.addEventListener("badge:update", updateBadges);
  SHELL.buildDock = buildDock;

  /* ============================================================
     Menu bar
     ============================================================ */
  const appMenusEl = document.getElementById("appMenus");
  const appleBtn = document.getElementById("appleBtn");
  const ccBtn = document.getElementById("ccBtn");
  const clockBtn = document.getElementById("clockBtn");
  const wifiBtn = document.getElementById("wifiBtn");
  const searchBtn = document.getElementById("spotBtn");

  function activeAppId() {
    const win = WM.active();
    return win ? win.appId : "finder";
  }

  function aboutApp(app) {
    UI.alert({
      title: app.name,
      message: "Version 1.0 · Web Build\n\nPart of macOS Web, an interactive desktop environment built with HTML, CSS and JavaScript.",
      icon: app.icon,
      okLabel: "OK",
      cancelLabel: null
    });
  }

  function menusFor(appId) {
    const app = APPS[appId] || APPS.finder;
    const win = WM.active();
    return [
      {
        title: app.name,
        items: [
          { label: "About " + app.name, action: () => aboutApp(app) },
          { sep: true },
          { label: "Settings…", shortcut: "⌘,", action: () => WM.open("settings") },
          { sep: true },
          { label: "Hide " + app.name, shortcut: "⌘H", action: () => WM.minimizeActive(), disabled: !win },
          { label: "Quit " + app.name, shortcut: "⌘Q", action: () => WM.closeApp(appId), disabled: !WM.count(appId) }
        ]
      },
      {
        title: "File",
        items: [
          {
            label: appId === "terminal" ? "New Terminal Window" : "New Window",
            shortcut: "⌘N",
            action: () => WM.open(appId)
          },
          { label: "Close Window", shortcut: "⌘W", action: () => WM.closeActive(), disabled: !win },
          { sep: true },
          { label: "Save", shortcut: "⌘S", disabled: true },
          { label: "Export as PDF…", disabled: true }
        ]
      },
      {
        title: "Edit",
        items: [
          { label: "Undo", shortcut: "⌘Z", disabled: true },
          { label: "Redo", shortcut: "⇧⌘Z", disabled: true },
          { sep: true },
          { label: "Cut", shortcut: "⌘X", disabled: true },
          { label: "Copy", shortcut: "⌘C", disabled: true },
          { label: "Paste", shortcut: "⌘V", disabled: true },
          { label: "Select All", shortcut: "⌘A", disabled: true }
        ]
      },
      {
        title: "View",
        items: [
          { label: "Enter Full Screen", shortcut: "⌃⌘F", action: () => WM.zoomActive(), disabled: !win },
          { sep: true },
          {
            label: "Toggle Dark Mode",
            action: () => Settings.set("theme", Settings.resolvedTheme() === "dark" ? "light" : "dark")
          },
          { label: "Change Wallpaper…", action: () => WM.open("settings") },
          { label: "Open Spotlight", shortcut: "⌘Space", action: () => SHELL.openSpotlight() }
        ]
      },
      {
        title: "Window",
        items: [
          { label: "Minimize", shortcut: "⌘M", action: () => WM.minimizeActive(), disabled: !win },
          { label: "Zoom", action: () => WM.zoomActive(), disabled: !win },
          { sep: true },
          { label: "Bring All to Front", action: () => { WM.list.forEach((w) => { if (!w.minimized) WM.focus(w.id); }) } }
        ]
      },
      {
        title: "Help",
        items: [
          {
            label: app.name + " Help",
            action: () =>
              UI.alert({
                title: app.name + " Help",
                message:
                  "This is a fully client-side demo of macOS. Use the Dock to launch apps, drag windows by their title bars, and press ⌘/Ctrl + Space for Spotlight.",
                icon: app.icon,
                cancelLabel: null
              })
          },
          { sep: true },
          {
            label: "About macOS Web",
            action: () =>
              UI.alert({
                title: "macOS Web",
                message: "Version 1.0 · Web Build\n\nA desktop environment built with plain HTML, CSS and JavaScript. No frameworks were harmed in the making of this demo.",
                icon: "finder",
                cancelLabel: null
              })
          }
        ]
      }
    ];
  }

  function renderMenus() {
    const menus = menusFor(activeAppId());
    appMenusEl.innerHTML = "";
    menus.forEach((m) => {
      const btn = document.createElement("button");
      btn.className = "mb-item mb-menu-btn";
      btn.textContent = m.title;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (openMenuAnchor === btn) closeMenu();
        else showMenu(btn, m.items);
      });
      btn.addEventListener("mouseenter", () => {
        if (openMenu && openMenuAnchor !== btn) showMenu(btn, m.items);
      });
      appMenusEl.appendChild(btn);
    });
  }
  SHELL.renderMenus = renderMenus;

  appleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (openMenuAnchor === appleBtn) return closeMenu();
    showMenu(appleBtn, [
      { header: "macOS Web" },
      {
        label: "About This Mac",
        action: () =>
          UI.alert({
            title: "macOS Web",
            icon: "finder",
            message:
              "Version 1.0 · Web Build\n\nMacBook Web · 14-inch\nApple M-Web · 64 GB\n\nBuilt with HTML, CSS and vanilla JavaScript.\nNo dependencies, no build step.",
            cancelLabel: null,
            okLabel: "Nice"
          })
      },
      { sep: true },
      { label: "System Settings…", shortcut: "⌘,", action: () => WM.open("settings") },
      { label: "App Store…", action: () => UI.toast("App Store", "Everything here is already free."), disabled: false },
      { sep: true },
      { label: "Recent Items", disabled: true },
      { sep: true },
      { label: "Sleep", action: () => SHELL.lockScreen() },
      { label: "Restart…", action: () => SHELL.restart() },
      { label: "Shut Down…", action: () => SHELL.shutdown() },
      { sep: true },
      { label: "Lock Screen", shortcut: "⌃⌘Q", action: () => SHELL.lockScreen() },
      { label: "Log Out Student…", shortcut: "⇧⌘Q", action: () => SHELL.lockScreen() }
    ]);
  });

  ccBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeMenu();
    SHELL.toggleControlCenter();
  });
  clockBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeMenu();
    SHELL.toggleNotificationCenter();
  });
  wifiBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeMenu();
    SHELL.toggleControlCenter();
  });
  searchBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeMenu();
    SHELL.openSpotlight();
  });

  document.getElementById("batteryBtn").addEventListener("click", () => {
    UI.toast("Battery", "100% — power adapter connected.", { icon: "settings" });
  });

  document.addEventListener("wm:focus", () => {
    closeMenu();
    closePanels();
    renderMenus();
  });
  document.addEventListener("wm:change", () => {
    updateDockState();
    renderMenus();
  });

  window.addEventListener("mousedown", (e) => {
    if (e.target.closest(".menu")) return;
    if (e.target.closest(".panel")) return;
    if (e.target.closest(".mb-menu-btn, #appleBtn, #ccBtn, #clockBtn, #wifiBtn, #spotBtn")) return;
    closeMenu();
    closePanels();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMenu();
      closePanels();
    }
  });

  /* expose */
  SHELL.activeAppId = activeAppId;
  SHELL.menusFor = menusFor;
})();
