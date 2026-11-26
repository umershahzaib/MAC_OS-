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
      const BOOKMARK_KEY = "macosweb.bookmarks.v1";
      const HISTORY_KEY = "macosweb.history.v1";

      let stack = [{ kind: "home" }];
      let index = 0;
      let bookmarks = readStore(BOOKMARK_KEY);
      let history = readStore(HISTORY_KEY);
      let visit = null;
      let apiState = window.API ? "checking" : "offline";
      let cloudState = "local";
      let pageTitle = "";

      function readStore(key) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const value = JSON.parse(raw);
            if (Array.isArray(value)) return value;
          }
        } catch (err) { /* ignore */ }
        return [];
      }

      function writeStore(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* ignore */ }
      }

      function persist() {
        writeStore(BOOKMARK_KEY, bookmarks);
        writeStore(HISTORY_KEY, history);
      }

      function hostOf(url) {
        try { return new URL(url).hostname.replace(/^www\./, ""); } catch (err) { return String(url); }
      }

      function prettyUrl(url) {
        try {
          const parsed = new URL(url);
          const path = parsed.pathname === "/" ? "" : parsed.pathname;
          return parsed.hostname.replace(/^www\./, "") + path;
        } catch (err) {
          return String(url);
        }
      }

      function trimText(value, max) {
        const text = String(value || "").replace(/\s+/g, " ").trim();
        return text.length > max ? text.slice(0, max - 1) + "…" : text;
      }

      function favLetter(url) {
        return (hostOf(url).charAt(0) || "?").toUpperCase();
      }

      function favColor(url) {
        let hue = 0;
        const text = String(url);
        for (let i = 0; i < text.length; i++) hue = (hue * 31 + text.charCodeAt(i)) % 360;
        return "linear-gradient(145deg, hsl(" + hue + ",58%,58%), hsl(" + ((hue + 42) % 360) + ",58%,38%))";
      }

      body.innerHTML =
        '<div class="safari-app app-root">' +
          '<div class="safari-toolbar">' +
            '<div class="safari-nav">' +
              '<button class="icon-btn" data-nav="back" title="Back">' + uiIcon("left") + "</button>" +
              '<button class="icon-btn" data-nav="fwd" title="Forward">' + uiIcon("right") + "</button>" +
            "</div>" +
            '<div class="safari-address">' + uiIcon("search") + '<input spellcheck="false" aria-label="Address and search" placeholder="Search the web or enter a website name" /></div>' +
            '<button class="icon-btn star-btn" data-nav="star" title="Add Bookmark" aria-label="Add Bookmark">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.8 2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
            "</button>" +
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
      const starBtn = body.querySelector('[data-nav="star"]');
      const refreshBtn = body.querySelector('[data-nav="reload"]');
      const homeBtn = body.querySelector('[data-nav="home"]');
      const externalBtn = body.querySelector('[data-nav="external"]');

      let frame = null;

      function current() {
        return stack[index];
      }

      function isStarred(url) {
        return bookmarks.some((bookmark) => bookmark.url === url);
      }

      function syncChrome() {
        const entry = current();
        backBtn.disabled = index <= 0;
        fwdBtn.disabled = index >= stack.length - 1;
        refreshBtn.disabled = entry.kind === "home";
        externalBtn.disabled = entry.kind !== "url";
        starBtn.disabled = entry.kind !== "url";

        const starred = entry.kind === "url" && isStarred(entry.url);
        starBtn.classList.toggle("active", starred);
        starBtn.title = starred ? "Remove Bookmark" : "Add Bookmark";

        if (entry.kind === "url") address = entry.url;
        else if (entry.kind === "search") address = entry.q;
        else address = "";
        addressInput.value = address;

        if (entry.kind === "url") ctx.setTitle(prettyUrl(entry.url));
        else if (entry.kind === "search") ctx.setTitle("Search — " + entry.q);
        else ctx.setTitle("Safari");
      }

      function navigate(entry, push) {
        if (entry.kind === "url") {
          let parsed;
          try {
            parsed = new URL(entry.url);
          } catch (err) {
            UI.toast("Safari", "That address is not valid.");
            return;
          }
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            UI.toast("Safari", "Only http and https addresses can be opened.");
            return;
          }
          entry = { kind: "url", url: parsed.href };
        }

        if (entry.kind === "search") {
          const query = String(entry.q || "").trim();
          if (!query) return;
          entry = { kind: "search", q: query };
        }

        if (push !== false) {
          stack = stack.slice(0, index + 1);
          stack.push(entry);
          index = stack.length - 1;
        }
        commitVisit();
        render();
      }

      function goBack() {
        commitVisit();
        if (index > 0) { index--; render(); }
      }

      function goForward() {
        commitVisit();
        if (index < stack.length - 1) { index++; render(); }
      }

      function render() {
        const entry = current();
        syncChrome();
        frame = null;
        view.innerHTML = "";

        if (entry.kind === "home") return renderHome();
        if (entry.kind === "search") return renderSearch(entry.q);
        return renderUrl(entry.url);
      }

      /* ---------------- history ---------------- */

      function commitVisit() {
        if (!visit) return;
        const pending = visit;
        visit = null;
        clearTimeout(pending.timer);
        addHistory(pending.url, pending.title);
      }

      function startVisit(url) {
        commitVisit();
        visit = { url: url, title: hostOf(url), timer: null };
        visit.timer = setTimeout(commitVisit, 1500);
      }

      function addHistory(url, title) {
        if (!url) return;
        const entry = {
          url: url,
          title: trimText(title || hostOf(url), 160),
          visited: Date.now()
        };
        history = history.filter((item) => item.url !== url);
        history.unshift(entry);
        history = history.slice(0, 120);
        persist();

        if (apiState === "online" && window.API) {
          API.history.add(entry.url, entry.title, entry.visited).catch(() => {});
        }
      }

      /* ---------------- start page ---------------- */

      function cloudMessage() {
        if (apiState === "offline") {
          return "The cloud API is not reachable. Browsing uses direct embeds, and data stays in this browser.";
        }
        if (apiState === "checking") return "Checking the proxy and cloud sync…";
        if (cloudState === "online") return "Web proxy online · bookmarks, history and notes sync to MySQL.";
        return "Web proxy online · MySQL is not configured, so data stays in this browser.";
      }

      function renderHome() {
        view.innerHTML =
          '<div class="safari-start"><div class="start-inner">' +
            "<h1>Start Page</h1>" +
            "<p>Search the web or type an address. Pages load through the built-in proxy, so most sites open right inside this window.</p>" +
            '<div class="safari-cloud ' + cloudState + '">' + U.esc(cloudMessage()) + "</div>" +
            '<div class="fav-grid"></div>' +
            '<section class="safari-section" data-bookmarks hidden></section>' +
            '<section class="safari-section" data-history hidden></section>' +
          "</div></div>";

        renderFavorites();
        renderBookmarks();
        renderHistory();
      }

      function renderFavorites() {
        const grid = view.querySelector(".fav-grid");
        if (!grid) return;

        FAVORITES.forEach((favorite) => {
          const tile = document.createElement("button");
          tile.className = "fav-tile";
          tile.innerHTML =
            '<span class="fav-ic" style="background:' + favorite.color + '">' +
              (favorite.name === "Apple" ? window.uiIcon("apple") : favorite.letter) +
            "</span><span>" + U.esc(favorite.name) + "</span>";
          tile.addEventListener("click", () => {
            if (favorite.search) navigate({ kind: "search", q: favorite.search });
            else navigate({ kind: "url", url: favorite.url });
          });
          grid.appendChild(tile);
        });
      }

      function renderBookmarks() {
        const section = view.querySelector("[data-bookmarks]");
        if (!section) return;

        if (!bookmarks.length) {
          section.hidden = true;
          return;
        }

        section.hidden = false;
        section.innerHTML =
          '<div class="safari-section-head"><h3>Bookmarks</h3><span>' + bookmarks.length + "</span></div>" +
          '<div class="link-list">' +
            bookmarks.slice(0, 8).map((bookmark) =>
              '<div class="link-row" data-open="' + U.esc(bookmark.url) + '">' +
                '<span class="link-fav" style="background:' + favColor(bookmark.url) + '">' + U.esc(favLetter(bookmark.url)) + "</span>" +
                '<span class="link-text">' +
                  '<span class="link-title">' + U.esc(trimText(bookmark.title || prettyUrl(bookmark.url), 90)) + "</span>" +
                  '<span class="link-url">' + U.esc(prettyUrl(bookmark.url)) + "</span>" +
                "</span>" +
                '<button class="link-x" data-remove="' + U.esc(bookmark.url) + '" title="Remove bookmark" aria-label="Remove bookmark">×</button>' +
              "</div>"
            ).join("") +
          "</div>";
      }

      function renderHistory() {
        const section = view.querySelector("[data-history]");
        if (!section) return;

        if (!history.length) {
          section.hidden = true;
          return;
        }

        section.hidden = false;
        section.innerHTML =
          '<div class="safari-section-head"><h3>Recently Visited</h3>' +
            '<button data-clear-history>Clear</button></div>' +
          '<div class="link-list">' +
            history.slice(0, 6).map((item) =>
              '<div class="link-row" data-open="' + U.esc(item.url) + '">' +
                '<span class="link-fav" style="background:' + favColor(item.url) + '">' + U.esc(favLetter(item.url)) + "</span>" +
                '<span class="link-text">' +
                  '<span class="link-title">' + U.esc(trimText(item.title || prettyUrl(item.url), 90)) + "</span>" +
                  '<span class="link-url">' + U.esc(prettyUrl(item.url)) + "</span>" +
                "</span>" +
              "</div>"
            ).join("") +
          "</div>";
      }

      /* ---------------- browsing ---------------- */

      function renderUrl(url) {
        startVisit(url);
        pageTitle = hostOf(url);

        const useProxy = apiState !== "offline" && window.API;
        const src = useProxy ? API.proxy(url) : url;
        const label = useProxy ? "Loading through the macOS Web proxy" : "Direct embed — the cloud API is offline";

        view.innerHTML =
          '<div class="safari-loading"><div class="spinner"></div></div>' +
          '<iframe class="safari-frame" title="Web content" referrerpolicy="no-referrer" ' +
            'sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads" ' +
            'src="' + U.esc(src) + '"></iframe>' +
          '<div class="safari-note">' +
            "<span>" + U.esc(label) + "</span>" +
            '<span class="safari-note-actions">' +
              '<a class="btn ghost" href="' + U.esc(url) + '" target="_blank" rel="noopener">Open ↗</a>' +
            "</span>" +
          "</div>";

        frame = view.querySelector("iframe");
        const loading = view.querySelector(".safari-loading");

        frame.addEventListener("load", () => {
          if (loading && loading.isConnected) loading.remove();
          const title = readFrameTitle();
          if (title) pageTitle = title;
          if (visit && visit.url === url && title) visit.title = title;
        });

        setTimeout(() => {
          if (loading && loading.isConnected) loading.remove();
        }, 20000);
      }

      function readFrameTitle() {
        try {
          return frame && frame.contentDocument ? frame.contentDocument.title : "";
        } catch (err) {
          return "";
        }
      }

      async function renderSearch(query) {
        view.innerHTML =
          '<div class="safari-page">' +
            '<div class="safari-search-head"><h2>' + U.esc(query) + "</h2><p>Searching the web…</p></div>" +
            '<div class="safari-loading" style="position:static;height:140px;background:transparent"><div class="spinner"></div></div>' +
          "</div>";

        let results = [];
        let source = "";

        if (apiState !== "offline" && window.API) {
          try {
            const data = await API.search(query);
            results = (data && data.results) || [];
            source = (data && data.source) || "web";
          } catch (err) { /* fall back to Wikipedia */ }
        }

        if (!results.length) {
          try {
            results = await searchWikipedia(query);
            source = "wikipedia";
          } catch (err) { /* show the error state */ }
        }

        if (!view.isConnected) return;
        if (!results.length) return renderSearchError(query);
        renderSearchResults(query, results, source);
      }

      async function searchWikipedia(query) {
        const endpoint =
          "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*" +
          "&generator=search&gsrsearch=" + encodeURIComponent(query) +
          "&gsrlimit=10&prop=extracts|pageimages&exintro=1&explaintext=1&exlimit=max" +
          "&piprop=thumbnail&pithumbsize=240";

        const res = await fetch(endpoint);
        if (!res.ok) throw new Error("HTTP " + res.status);

        const data = await res.json();
        const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
        pages.sort((a, b) => (a.index || 0) - (b.index || 0));

        return pages.map((page) => ({
          title: page.title,
          url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(String(page.title).replace(/ /g, "_")),
          snippet: page.extract || "",
          thumb: page.thumbnail && page.thumbnail.source ? page.thumbnail.source : "",
          source: "wikipedia"
        }));
      }

      function renderSearchResults(query, results, source) {
        const label = source === "wikipedia" ? "Wikipedia" : source === "duckduckgo" ? "DuckDuckGo" : "the web";
        view.innerHTML =
          '<div class="safari-page">' +
            '<div class="safari-search-head"><h2>' + U.esc(query) + "</h2><p>" + results.length + " results from " + label + "</p></div>" +
            '<div class="search-list"></div>' +
            '<div class="safari-search-foot">' +
              '<a href="https://duckduckgo.com/?q=' + encodeURIComponent(query) + '" target="_blank" rel="noopener">DuckDuckGo</a>' +
              '<a href="https://www.google.com/search?q=' + encodeURIComponent(query) + '" target="_blank" rel="noopener">Google</a>' +
              '<a href="https://www.bing.com/search?q=' + encodeURIComponent(query) + '" target="_blank" rel="noopener">Bing</a>' +
            "</div>" +
          "</div>";

        const list = view.querySelector(".search-list");
        results.forEach((result) => {
          const item = document.createElement("div");
          item.className = "search-result";
          item.innerHTML =
            (result.thumb ? '<img class="sr-thumb" src="' + U.esc(result.thumb) + '" alt="" loading="lazy" />' : "") +
            "<div class='sr-body'><h3>" + U.esc(result.title || result.url) + "</h3>" +
              "<p>" + U.esc(trimText(result.snippet || "", 320)) + "</p>" +
              '<span class="sr-url">' + U.esc(prettyUrl(result.url)) + "</span>" +
            "</div>";
          item.addEventListener("click", () => navigate({ kind: "url", url: result.url }));
          list.appendChild(item);
        });
      }

      function renderSearchError(query) {
        view.innerHTML =
          '<div class="safari-page">' +
            '<div class="safari-search-head"><h2>' + U.esc(query) + "</h2></div>" +
            '<div class="safari-error">Could not reach a search provider.<br />Check your connection or try a direct link below.<br /><br />' +
              '<a class="art-link" href="https://duckduckgo.com/?q=' + encodeURIComponent(query) + '" target="_blank" rel="noopener">Search on DuckDuckGo ↗</a> · ' +
              '<a class="art-link" href="https://www.google.com/search?q=' + encodeURIComponent(query) + '" target="_blank" rel="noopener">Google ↗</a>' +
            "</div>" +
          "</div>";
      }

      /* ---------------- bookmarks ---------------- */

      function toggleBookmark() {
        const entry = current();
        if (entry.kind !== "url") return;

        if (isStarred(entry.url)) {
          bookmarks = bookmarks.filter((bookmark) => bookmark.url !== entry.url);
          persist();
          if (apiState === "online" && window.API) {
            API.bookmarks.remove({ url: entry.url }).catch(() => {});
          }
          UI.toast("Safari", "Bookmark removed.");
        } else {
          const bookmark = {
            url: entry.url,
            title: pageTitle || (visit ? visit.title : prettyUrl(entry.url)),
            created: Date.now()
          };
          bookmarks.unshift(bookmark);
          persist();
          if (apiState === "online" && window.API) {
            API.bookmarks.add(bookmark.url, bookmark.title)
              .then((saved) => {
                if (saved) {
                  bookmark.id = saved.id;
                  persist();
                }
              })
              .catch(() => {});
          }
          UI.toast("Safari", "Bookmark added.");
        }
        syncChrome();
      }

      /* ---------------- cloud sync ---------------- */

      async function loadCloud() {
        if (!window.API) {
          apiState = "offline";
          cloudState = "local";
          if (current().kind === "home") renderHome();
          return;
        }

        try {
          const health = await API.health();
          apiState = "online";
          cloudState = health && health.database === "connected" ? "online" : "local";
        } catch (err) {
          apiState = "offline";
          cloudState = "local";
        }

        if (current().kind === "home") renderHome();
        if (cloudState !== "online") return;

        try {
          const remote = await API.bookmarks.list();
          const byUrl = new Map(remote.map((bookmark) => [bookmark.url, bookmark]));

          for (const bookmark of bookmarks) {
            if (!byUrl.has(bookmark.url)) {
              const saved = await API.bookmarks.add(bookmark.url, bookmark.title);
              if (saved) byUrl.set(bookmark.url, saved);
            }
          }

          bookmarks = Array.from(byUrl.values());
          persist();
        } catch (err) { /* keep local bookmarks */ }

        try {
          const remoteHistory = await API.history.list();
          if (remoteHistory && remoteHistory.length) {
            const seen = new Set();
            history = remoteHistory
              .concat(history)
              .filter((item) => {
                if (!item || !item.url || seen.has(item.url)) return false;
                seen.add(item.url);
                return true;
              })
              .slice(0, 120);
            persist();
          }
        } catch (err) { /* keep local history */ }

        if (current().kind === "home") renderHome();
      }

      /* ---------------- events ---------------- */

      view.addEventListener("click", (event) => {
        const remove = event.target.closest("[data-remove]");
        if (remove) {
          event.stopPropagation();
          const url = remove.getAttribute("data-remove");
          bookmarks = bookmarks.filter((bookmark) => bookmark.url !== url);
          persist();
          if (apiState === "online" && window.API) {
            API.bookmarks.remove({ url: url }).catch(() => {});
          }
          renderBookmarks();
          return;
        }

        const clear = event.target.closest("[data-clear-history]");
        if (clear) {
          history = [];
          persist();
          if (apiState === "online" && window.API) API.history.clear().catch(() => {});
          renderHistory();
          return;
        }

        const open = event.target.closest("[data-open]");
        if (open) {
          const url = open.getAttribute("data-open");
          if (url) navigate({ kind: "url", url: url });
        }
      });

      function onMessage(event) {
        if (!frame || event.source !== frame.contentWindow) return;
        const data = event.data || {};

        if (data.__macosweb === "navigate" && typeof data.url === "string" && /^https?:\/\//i.test(data.url)) {
          navigate({ kind: "url", url: data.url });
        } else if (data.__macosweb === "open" && typeof data.url === "string" && /^https?:\/\//i.test(data.url)) {
          window.open(data.url, "_blank", "noopener");
        } else if (data.__macosweb === "title" && typeof data.title === "string") {
          const title = trimText(data.title, 160);
          if (visit) visit.title = title;
          if (current().kind === "url") {
            pageTitle = title;
            ctx.setTitle(title || prettyUrl(current().url));
          }
        }
      }

      window.addEventListener("message", onMessage);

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

      addressInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          submit();
        }
      });
      addressInput.addEventListener("focus", () => addressInput.select());

      backBtn.addEventListener("click", goBack);
      fwdBtn.addEventListener("click", goForward);
      starBtn.addEventListener("click", toggleBookmark);
      refreshBtn.addEventListener("click", render);
      homeBtn.addEventListener("click", () => navigate({ kind: "home" }));
      externalBtn.addEventListener("click", () => {
        const entry = current();
        if (entry.kind === "url") window.open(entry.url, "_blank", "noopener");
      });

      renderHome();
      syncChrome();
      loadCloud();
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
