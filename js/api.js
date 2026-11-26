/* ============================================================
   macOS Web — API client
   Talks to the serverless routes in /api. Every call degrades
   gracefully: the apps fall back to localStorage when the API or
   MySQL is not available.
   ============================================================ */
(function () {
  const USER_KEY = "macosweb.uid.v1";

  function makeUserId() {
    const random =
      window.crypto && window.crypto.randomUUID
        ? window.crypto.randomUUID().replace(/-/g, "")
        : Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    return "u" + random.slice(0, 32);
  }

  function getUserId() {
    let id = null;
    try { id = localStorage.getItem(USER_KEY); } catch (err) { /* ignore */ }
    if (!id || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      id = makeUserId();
      try { localStorage.setItem(USER_KEY, id); } catch (err) { /* ignore */ }
    }
    return id;
  }

  const USER = getUserId();

  async function request(path, options) {
    options = options || {};
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeout || 12000);
    const headers = { "x-macosweb-user": USER };
    if (options.body !== undefined) headers["content-type"] = "application/json";

    try {
      const res = await fetch("/api" + path, {
        method: options.method || "GET",
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
        cache: "no-store"
      });

      const text = await res.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; } catch (err) { data = {}; }

      if (!res.ok) {
        const error = new Error((data && data.message) || "HTTP " + res.status);
        error.code = (data && data.error) || "http_" + res.status;
        error.status = res.status;
        throw error;
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  let healthPromise = null;

  const API = (window.API = {
    user: USER,

    proxy(url) {
      return "/api/proxy?url=" + encodeURIComponent(url);
    },

    health() {
      if (!healthPromise) {
        healthPromise = request("/health").catch((err) => {
          healthPromise = null;
          throw err;
        });
      }
      return healthPromise;
    },

    search(query) {
      return request("/search?q=" + encodeURIComponent(query), { timeout: 15000 });
    },

    bookmarks: {
      list() {
        return request("/bookmarks").then((data) => data.bookmarks || []);
      },
      add(url, title) {
        return request("/bookmarks", {
          method: "POST",
          body: { url, title }
        }).then((data) => data.bookmark || null);
      },
      remove(bookmark) {
        let path;
        if (bookmark && bookmark.id) {
          path = "/bookmarks?id=" + encodeURIComponent(bookmark.id);
        } else {
          const url = bookmark && bookmark.url ? bookmark.url : String(bookmark);
          path = "/bookmarks?url=" + encodeURIComponent(url);
        }
        return request(path, { method: "DELETE" });
      }
    },

    history: {
      list() {
        return request("/history").then((data) => data.history || []);
      },
      add(url, title, visited) {
        return request("/history", {
          method: "POST",
          body: { url, title, visited: visited || Date.now() }
        });
      },
      remove(id) {
        return request("/history?id=" + encodeURIComponent(id), { method: "DELETE" });
      },
      clear() {
        return request("/history?all=1", { method: "DELETE" });
      }
    },

    notes: {
      list() {
        return request("/notes").then((data) => data.notes || []);
      },
      save(note) {
        return request("/notes", {
          method: "POST",
          body: { id: note.id, body: note.text, updated: note.updated }
        }).then((data) => data.note || null);
      },
      remove(id) {
        return request("/notes?id=" + encodeURIComponent(id), { method: "DELETE" });
      }
    }
  });
})();
