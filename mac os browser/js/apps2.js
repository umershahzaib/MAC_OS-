/* ============================================================
   macOS Web — apps, part 2: Photos data, Safari, Settings
   ============================================================ */
(function () {
  const APPS = (window.APPS = window.APPS || {});
  const U = window.U;

  /* ============================================================
     Photo library (shared by Photos, Preview, Finder)
     ============================================================ */
  window.PHOTOS = [
    { title: "Golden Hour", art: "radial-gradient(90% 70% at 25% 85%, #ffd08a 0%, transparent 60%), radial-gradient(70% 60% at 80% 20%, #ff7a5c 0%, transparent 60%), linear-gradient(160deg, #2b1055, #7b2d5e 55%, #ff8a5c)" },
    { title: "Aurora", art: "radial-gradient(80% 60% at 20% 25%, rgba(80,255,200,.8) 0%, transparent 60%), radial-gradient(90% 70% at 75% 70%, rgba(160,90,255,.8) 0%, transparent 60%), linear-gradient(160deg, #04121f, #072a3d 55%, #0b1d33)" },
    { title: "Neon City", art: "radial-gradient(60% 50% at 70% 80%, #ff2d95 0%, transparent 60%), radial-gradient(50% 40% at 25% 30%, #00e5ff 0%, transparent 60%), linear-gradient(200deg, #12002e, #3b0764 45%, #7e1d4f)" },
    { title: "Misty Peaks", art: "linear-gradient(180deg, #cfe3f2 0%, #8fb3cf 45%, #4f6d88 75%, #2c4257 100%)" },
    { title: "Deep Water", art: "radial-gradient(90% 70% at 50% 15%, #1b6fa8 0%, transparent 60%), linear-gradient(180deg, #03263c, #041a2e 60%, #010d18)" },
    { title: "Paper Sky", art: "linear-gradient(160deg, #ffd7e8 0%, #c9c2ff 45%, #a5e7ff 100%)" },
    { title: "Ember", art: "radial-gradient(70% 60% at 30% 80%, #ff7a18 0%, transparent 55%), radial-gradient(50% 50% at 75% 30%, #ffce00 0%, transparent 60%), linear-gradient(160deg, #1a0505, #3d0a0a 60%, #6b1208)" },
    { title: "Glass Garden", art: "radial-gradient(70% 70% at 20% 20%, #a8ffcf 0%, transparent 60%), radial-gradient(80% 70% at 80% 80%, #4affd4 0%, transparent 60%), linear-gradient(160deg, #052e24, #0a4a3a 55%, #0f6b52)" },
    { title: "Night Drive", art: "radial-gradient(50% 30% at 70% 60%, #ff3b30 0%, transparent 60%), radial-gradient(40% 25% at 30% 65%, #0a84ff 0%, transparent 60%), linear-gradient(200deg, #05060f, #0b1230 55%, #1a0b2e)" }
  ];

  /* ============================================================
     Safari
     ============================================================ */
  const FAVORITES = [
    { name: "Wikipedia", letter: "W", color: "linear-gradient(145deg,#8a8a92,#3c3c44)", search: "macOS" },
    { name: "Example", letter: "E", color: "linear-gradient(145deg,#7dc4ff,#2f6bff)", url: "https://example.com" },
    { name: "CERN", letter: "C", color: "linear-gradient(145deg,#ff9f6e,#e8402a)", url: "https://info.cern.ch" },
    { name: "GitHub", letter: "G", color: "linear-gradient(145deg,#5a5a62,#1c1c22)", url: "https://github.com" },
    { name: "Hacker News", letter: "Y", color: "linear-gradient(145deg,#ffab5e,#ff6600)", url: "https://news.ycombinator.com" },
    { name: "Apple", letter: "", color: "linear-gradient(145deg,#6e6e76,#2e2e34)", url: "https://www.apple.com" },
    { name: "OpenStreetMap", letter: "M", color: "linear-gradient(145deg,#a7e3a0,#4f9e45)", url: "https://www.openstreetmap.org" },
    { name: "MDN", letter: "M", color: "linear-gradient(145deg,#6cb6ff,#1a5fb4)", url: "https://developer.mozilla.org" }
  ];

  APPS.safari = {
    name: "Safari",
    icon: "safari",
    inDock: true,
    order: 1,
    singleton: true,
    width: 980,
    height: 640,

    mount(ctx) {
      const body = ctx.body;
      let stack = [{ kind: "home" }];
      let index = 0;
      let address = "";

      body.innerHTML =
        '<div class="safari-app app-root">' +
          '<div class="safari-toolbar">' +
            '<div class="safari-nav">' +
              '<button class="icon-btn" data-nav="back" title="Back">' + uiIcon("left") + "</button>" +
              '<button class="icon-btn" data-nav="fwd" title="Forward">' + uiIcon("right") + "</button>" +
            "</div>" +
            '<div class="safari-address">' + uiIcon("search") + '<input spellcheck="false" aria-label="Address and search" placeholder="Search or enter website name" /></div>' +
            '<button class="icon-btn" data-nav="reload" title="Reload">' + uiIcon("refresh") + "</button>" +
            '<button class="icon-btn" data-nav="home" title="Start Page">' + uiIcon("home") + "</button>" +
            '<button class="icon-btn" data-nav="external" title="Open in new tab">' + uiIcon("external") + "</button>" +
          "</div>" +
          '<div class="safari-view"></div>' +
        "</div>";

      const view = body.querySelector(".safari-view");
      const addressInput = body.querySelector(".safari-address input");
      const backBtn = body.querySelector('[data-nav="back"]');
      const fwdBtn = body.querySelector('[data-nav="fwd"]');
      const refreshBtn = body.querySelector('[data-nav="reload"]');
      const homeBtn = body.querySelector('[data-nav="home"]');
      const externalBtn = body.querySelector('[data-nav="external"]');

      function current() { return stack[index]; }

      function syncChrome() {
        const entry = current();
        backBtn.disabled = index <= 0;
        fwdBtn.disabled = index >= stack.length - 1;
        refreshBtn.disabled = entry.kind === "home";
        externalBtn.disabled = entry.kind === "home" || entry.kind === "search";

        if (entry.kind === "url") address = entry.url;
        else if (entry.kind === "search") address = entry.q;
        else if (entry.kind === "article") address = entry.article.title;
        else address = "";
        addressInput.value = address;
        ctx.setTitle(entry.kind === "home" ? "Safari" : entry.kind === "url" ? entry.url.replace(/^https?:\/\//, "") : entry.kind === "search" ? "Search — " + entry.q : entry.article.title);
      }

      function navigate(entry, push) {
        if (push !== false) {
          stack = stack.slice(0, index + 1);
          stack.push(entry);
          index = stack.length - 1;
        }
        render();
      }

      function goBack() {
        if (index > 0) { index--; render(); }
      }
      function goForward() {
        if (index < stack.length - 1) { index++; render(); }
      }

      function render() {
        const entry = current();
        syncChrome();
        view.innerHTML = "";

        if (entry.kind === "home") return renderHome();
        if (entry.kind === "url") return renderUrl(entry.url);
        if (entry.kind === "search") return renderSearch(entry.q);
        if (entry.kind === "article") return renderArticle(entry.article);
      }

      function renderHome() {
        view.innerHTML =
          '<div class="safari-start">' +
            "<h1>Start Page</h1>" +
            "<p>Type a search term to search Wikipedia, or enter a website address. Some sites refuse to be embedded in frames — use the open-in-new-tab button when that happens.</p>" +
            '<div class="fav-grid"></div>' +
          "</div>";
        const grid = view.querySelector(".fav-grid");
        FAVORITES.forEach((fav) => {
          const tile = document.createElement("button");
          tile.className = "fav-tile";
          tile.innerHTML =
            '<span class="fav-ic" style="background:' + fav.color + '">' +
              (fav.name === "Apple" ? window.uiIcon("apple") : fav.letter) +
            "</span><span>" + U.esc(fav.name) + "</span>";
          tile.addEventListener("click", () => {
            if (fav.search) navigate({ kind: "search", q: fav.search });
            else navigate({ kind: "url", url: fav.url });
          });
          grid.appendChild(tile);
        });
      }

      async function renderSearch(q) {
        view.innerHTML =
          '<div class="safari-page">' +
            '<div class="safari-search-head"><h2>' + U.esc(q) + "</h2><p>Searching Wikipedia…</p></div>" +
            '<div class="safari-loading" style="position:static;height:120px;background:transparent"><div class="spinner"></div></div>' +
          "</div>";

        const head = view.querySelector(".safari-search-head p");
        try {
          const endpoint =
            "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*" +
            "&generator=search&gsrsearch=" + encodeURIComponent(q) +
            "&gsrlimit=8&prop=extracts|pageimages&exintro=1&explaintext=1&exlimit=max" +
            "&piprop=thumbnail&pithumbsize=240";
          const res = await fetch(endpoint);
          if (!res.ok) throw new Error("HTTP " + res.status);
          const data = await res.json();
          if (!view.isConnected) return;
          const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
          pages.sort((a, b) => (a.index || 0) - (b.index || 0));
          if (!pages.length) {
            head.parentElement.innerHTML = "<h2>" + U.esc(q) + "</h2><p>No Wikipedia results found. Check the spelling or try another search.</p>";
            return;
          }
          head.textContent = pages.length + " results from Wikipedia";
          const list = document.createElement("div");
          pages.forEach((page) => {
            const thumb = page.thumbnail && page.thumbnail.source;
            const item = document.createElement("div");
            item.className = "search-result";
            item.innerHTML =
              (thumb ? '<img class="sr-thumb" src="' + thumb + '" alt="" loading="lazy" />' : "") +
              "<div class='sr-body'><h3>" + U.esc(page.title) + "</h3><p>" +
                U.esc((page.extract || "No summary available.").slice(0, 320)) +
              "</p></div>";
            item.addEventListener("click", () => {
              navigate({
                kind: "article",
                article: {
                  title: page.title,
                  extract: page.extract || "",
                  thumb: thumb || "",
                  url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(page.title.replace(/ /g, "_"))
                }
              });
            });
            list.appendChild(item);
          });
          view.querySelector(".safari-page").appendChild(list);
        } catch (err) {
          if (!view.isConnected) return;
          const page = view.querySelector(".safari-page");
          if (page) {
            page.innerHTML =
              '<div class="safari-search-head"><h2>' + U.esc(q) + "</h2></div>" +
              '<div class="safari-error">Could not reach Wikipedia.<br />' +
              "You may be offline, or the request was blocked.<br /><br />" +
              '<a class="art-link" href="https://duckduckgo.com/?q=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">Search on DuckDuckGo ↗</a></div>';
          }
        }
      }

      function renderArticle(article) {
        view.innerHTML =
          '<div class="safari-page"><div class="article">' +
            "<h1>" + U.esc(article.title) + "</h1>" +
            '<div class="meta">From Wikipedia · excerpt</div>' +
            (article.thumb ? '<img src="' + article.thumb + '" alt="" style="max-width:100%;border-radius:10px;margin-bottom:16px" />' : "") +
            "<p>" + U.esc(article.extract || "No summary available.") + "</p>" +
            '<a class="art-link" href="' + article.url + '" target="_blank" rel="noopener">Open the full article on Wikipedia ↗</a>' +
          "</div></div>";
      }

      function renderUrl(url) {
        view.innerHTML =
          '<div class="safari-loading"><div class="spinner"></div></div>' +
          '<iframe class="safari-frame" title="Web content" src="' + U.esc(url) + '"></iframe>' +
          '<div class="safari-note">' +
            "<span>Some websites block embedding. If the page stays blank, open it in a new tab.</span>" +
            '<a class="btn ghost" href="' + U.esc(url) + '" target="_blank" rel="noopener">Open ↗</a>' +
          "</div>";
        const frame = view.querySelector("iframe");
        const loading = view.querySelector(".safari-loading");
        frame.addEventListener("load", () => { if (loading) loading.remove(); });
        setTimeout(() => { if (loading && loading.isConnected) loading.remove(); }, 4500);
      }

      function submit() {
        const raw = addressInput.value.trim();
        if (!raw) return;
        if (/^https?:\/\//i.test(raw)) {
          navigate({ kind: "url", url: raw });
        } else if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(raw) && !/\s/.test(raw)) {
          navigate({ kind: "url", url: "https://" + raw });
        } else {
          navigate({ kind: "search", q: raw });
        }
        addressInput.blur();
      }

      addressInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); submit(); }
      });
      addressInput.addEventListener("focus", () => addressInput.select());

      backBtn.addEventListener("click", goBack);
      fwdBtn.addEventListener("click", goForward);
      refreshBtn.addEventListener("click", render);
      homeBtn.addEventListener("click", () => navigate({ kind: "home" }));
      externalBtn.addEventListener("click", () => {
        const entry = current();
        let url = "";
        if (entry.kind === "url") url = entry.url;
        else if (entry.kind === "article") url = entry.article.url;
        if (url) window.open(url, "_blank", "noopener");
      });

      renderHome();
      syncChrome();
    }
  };

  /* ============================================================
     System Settings
     ============================================================ */
  APPS.settings = {
    name: "System Settings",
    icon: "settings",
    inDock: true,
    order: 10,
    singleton: true,
    width: 780,
    height: 580,

    mount(ctx) {
      let section = "appearance";
      const sections = [
        { id: "appearance", name: "Appearance", icon: "sun" },
        { id: "wallpaper", name: "Wallpaper", icon: "image" },
        { id: "dock", name: "Dock & Menu Bar", icon: "grid" },
        { id: "sound", name: "Sound", icon: "volume" },
        { id: "clock", name: "Clock", icon: "clock" },
        { id: "about", name: "About", icon: "apple" }
      ];

      ctx.body.innerHTML =
        '<div class="settings-app">' +
          '<div class="settings-side"><div class="fs-title">Settings</div><div class="set-nav"></div></div>' +
          '<div class="settings-main"></div>' +
        "</div>";

      const nav = ctx.body.querySelector(".set-nav");
      const main = ctx.body.querySelector(".settings-main");

      function renderNav() {
        nav.innerHTML = sections
          .map((s) =>
            '<button class="fs-row' + (s.id === section ? " active" : "") + '" data-section="' + s.id + '">' +
              uiIcon(s.icon) + "<span>" + s.name + "</span></button>"
          )
          .join("");
        nav.querySelectorAll("[data-section]").forEach((btn) => {
          btn.addEventListener("click", () => {
            section = btn.dataset.section;
            renderNav();
            renderPanel();
          });
        });
      }

      function renderPanel() {
        const s = Settings.data;
        if (section === "appearance") {
          main.innerHTML =
            "<h2>Appearance</h2><p class='sub'>Customize how macOS Web looks.</p>" +
            '<div class="set-section"><div class="set-title">Theme</div><div class="set-card-group">' +
              ["light", "dark", "auto"].map((t) =>
                '<button class="theme-card' + (s.theme === t ? " active" : "") + '" data-theme="' + t + '">' +
                  '<div class="theme-prev ' + t + '"><div class="tp-wp"></div><div class="tp-win"><div class="tp-bar"></div></div></div>' +
                  "<span>" + (t === "auto" ? "Auto" : t.charAt(0).toUpperCase() + t.slice(1)) + "</span>" +
                "</button>"
              ).join("") +
            "</div></div>" +
            '<div class="set-section"><div class="set-title">Accent colour</div><div class="accent-row">' +
              ["#0a84ff", "#5e5ce6", "#bf5af2", "#ff375f", "#ff9f0a", "#30d158", "#64d2ff", "#8e8e93"].map((c) =>
                '<button class="accent-dot' + (s.accent === c ? " active" : "") + '" data-accent="' + c + '" style="background:' + c + '" aria-label="Accent ' + c + '"></button>'
              ).join("") +
            "</div></div>" +
            '<div class="set-section"><div class="set-row"><div class="lbl">Menu bar clock<small>Use a 24-hour clock in the menu bar</small></div>' +
              '<button class="switch' + (s.clock24 ? " on" : "") + '" data-toggle="clock24" aria-label="24-hour clock"></button></div>' +
              '<div class="set-row"><div class="lbl">Notification sounds<small>Play a subtle sound for alerts</small></div>' +
              '<button class="switch' + (s.sound ? " on" : "") + '" data-toggle="sound" aria-label="Notification sounds"></button></div>' +
            "</div>";
        } else if (section === "wallpaper") {
          main.innerHTML =
            "<h2>Wallpaper</h2><p class='sub'>Choose a look for your desktop.</p>" +
            '<div class="wall-grid">' + WALLPAPERS.map((w) =>
              '<button class="wall-card' + (s.wallpaper === w.id ? " active" : "") + '" data-wall="' + w.id + '">' +
                '<div class="wc" style="background-image:' + w.css + '"></div>' +
                '<div class="wc-label">' + w.name + "</div>" +
              "</button>"
            ).join("") + "</div>";
        } else if (section === "dock") {
          main.innerHTML =
            "<h2>Dock &amp; Menu Bar</h2><p class='sub'>Adjust the size and behaviour of the Dock.</p>" +
            '<div class="set-section"><div class="set-row"><div class="lbl">Dock size<small>' + s.dockSize + " px</small></div>" +
              '<div class="set-slider"><input class="range" type="range" min="38" max="72" step="1" value="' + s.dockSize + '" data-range="dockSize" /></div>' +
            "</div>" +
            '<div class="set-row"><div class="lbl">Magnification<small>Icons grow as the pointer moves over them</small></div>' +
              '<button class="switch' + (s.magnify ? " on" : "") + '" data-toggle="magnify" aria-label="Magnification"></button></div>' +
            "</div>" +
            '<div class="set-section"><div class="set-row"><div class="lbl">Show running indicators<small>Dots below apps that are open</small></div>' +
              '<button class="switch' + (s.dots ? " on" : "") + '" data-toggle="dots" aria-label="Running indicators"></button></div></div>';
        } else if (section === "sound") {
          main.innerHTML =
            "<h2>Sound</h2><p class='sub'>Output volume and interface sounds.</p>" +
            '<div class="set-section"><div class="set-row"><div class="lbl">Output volume<small>' + Math.round(s.volume * 100) + "%</small></div>" +
              '<div class="set-slider"><input class="range" type="range" min="0" max="100" value="' + Math.round(s.volume * 100) + '" data-range="volume" /></div>' +
            "</div>" +
            '<div class="set-row"><div class="lbl">Interface sounds<small>Pop and click feedback</small></div>' +
              '<button class="switch' + (s.sound ? " on" : "") + '" data-toggle="sound" aria-label="Interface sounds"></button></div>' +
            '<div class="set-row"><div class="lbl">Test sound</div><button class="btn" data-test-sound>Play</button></div>' +
            "</div>" +
            '<div class="set-section"><div class="set-row"><div class="lbl">Now playing<small>Music app volume follows the system volume</small></div></div></div>';
        } else if (section === "clock") {
          main.innerHTML =
            "<h2>Clock</h2><p class='sub'>Control how time is displayed.</p>" +
            '<div class="set-section"><div class="set-row"><div class="lbl">24-hour time<small>Show 17:30 instead of 5:30 PM</small></div>' +
              '<button class="switch' + (s.clock24 ? " on" : "") + '" data-toggle="clock24" aria-label="24-hour time"></button></div>' +
            '<div class="set-row"><div class="lbl">Show date in menu bar<small>Adds the weekday next to the clock</small></div>' +
              '<button class="switch' + (s.showDate ? " on" : "") + '" data-toggle="showDate" aria-label="Show date"></button></div>' +
            "</div>";
        } else if (section === "about") {
          main.innerHTML =
            "<h2>About</h2><p class='sub'>System information and housekeeping.</p>" +
            '<div class="about-grid">' +
              '<div class="about-logo">' + U.icon("finder") + "</div>" +
              '<div class="about-lines"><b>macOS Web</b>Version 1.0 · Web Build<br />Window manager, Dock, Spotlight, and eleven apps<br />HTML · CSS · Vanilla JavaScript</div>' +
            "</div>" +
            '<div class="set-section">' +
              '<div class="set-row"><div class="lbl">Screen<small>' + window.innerWidth + " × " + window.innerHeight + " points</small></div></div>" +
              '<div class="set-row"><div class="lbl">Browser<small>' + U.esc(navigator.userAgent.split(")")[0] + ")") + "</small></div></div>" +
              '<div class="set-row"><div class="lbl">Virtual disk<small>Stored in localStorage</small></div></div>' +
            "</div>" +
            '<div class="set-section"><div class="set-row"><div class="lbl">Reset everything<small>Clears notes, files, events and settings</small></div>' +
              '<button class="btn danger" data-reset>Reset…</button></div></div>';
        }
        wirePanel();
      }

      function wirePanel() {
        main.querySelectorAll("[data-theme]").forEach((b) =>
          b.addEventListener("click", () => {
            Settings.set("theme", b.dataset.theme);
            renderPanel();
          })
        );
        main.querySelectorAll("[data-accent]").forEach((b) =>
          b.addEventListener("click", () => {
            Settings.set("accent", b.dataset.accent);
            renderPanel();
          })
        );
        main.querySelectorAll("[data-wall]").forEach((b) =>
          b.addEventListener("click", () => {
            Settings.set("wallpaper", b.dataset.wall);
            renderPanel();
          })
        );
        main.querySelectorAll("[data-toggle]").forEach((b) =>
          b.addEventListener("click", () => {
            const key = b.dataset.toggle;
            Settings.set(key, !Settings.get(key));
            renderPanel();
          })
        );
        main.querySelectorAll("[data-range]").forEach((r) => {
          const key = r.dataset.range;
          const update = () => {
            const v = Number(r.value);
            const val = key === "volume" ? v / 100 : v;
            Settings.set(key, val);
            if (key === "volume") {
              const lbl = r.closest(".set-row").querySelector("small");
              if (lbl) lbl.textContent = v + "%";
            }
            if (key === "dockSize") {
              const lbl = r.closest(".set-row").querySelector("small");
              if (lbl) lbl.textContent = v + " px";
            }
            r.style.setProperty("--val", ((v - Number(r.min)) / (Number(r.max) - Number(r.min))) * 100 + "%");
          };
          r.style.setProperty("--val", ((Number(r.value) - Number(r.min)) / (Number(r.max) - Number(r.min))) * 100 + "%");
          r.addEventListener("input", update);
        });
        const test = main.querySelector("[data-test-sound]");
        if (test) test.addEventListener("click", () => UI.beep(660));
        const reset = main.querySelector("[data-reset]");
        if (reset) {
          reset.addEventListener("click", async () => {
            const ok = await UI.confirm({
              title: "Reset macOS Web?",
              message: "This clears notes, files, calendar events and settings, then reloads the desktop.",
              okLabel: "Reset",
              danger: true
            });
            if (!ok) return;
            ["macosweb.notes.v1", "macosweb.fs.v1", "macosweb.calendar.v1", "macosweb.settings.v1"].forEach((k) => localStorage.removeItem(k));
            location.reload();
          });
        }
      }

      renderNav();
      renderPanel();
    }
  };
})();
