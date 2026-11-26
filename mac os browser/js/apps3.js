/* ============================================================
   macOS Web — apps, part 3: Mail, Calendar, Photos, Music
   ============================================================ */
(function () {
  const APPS = (window.APPS = window.APPS || {});
  const U = window.U;

  /* ============================================================
     Mail
     ============================================================ */
  const MAIL = (window.MAIL = {
    messages: [
      {
        id: "m1",
        from: "Apple",
        email: "no_reply@apple.com",
        subject: "Your receipt from Apple",
        preview: "Order W1234567890. Total: £0.00. Thank you for choosing macOS Web.",
        body:
          "APPLE\n\nOrder ID: W1234567890\nDate: " + new Date().toLocaleDateString() + "\n\n" +
          "macOS Web — Personal Edition\nQuantity: 1\nPrice: £0.00\n\nTotal: £0.00\n\n" +
          "This receipt is entirely fictional, but the gradients are real.\n\n" +
          "Thanks for stopping by.\n\n— Apple",
        time: "9:41 AM",
        read: false,
        color: "linear-gradient(145deg,#8e8e96,#3a3a42)"
      },
      {
        id: "m2",
        from: "Maya Chen",
        email: "maya@studio.design",
        subject: "Design review moved to 3pm",
        preview: "Hey! Quick heads-up — the design review is moving an hour later. Same link as before.",
        body:
          "Hey!\n\nQuick heads-up — the design review is moving from 2pm to 3pm today, same meeting link as before.\n\n" +
          "I attached the latest frames to the shared doc. The window shadows still need a look, and I think the dock magnification is a little too strong at the edges.\n\n" +
          "See you at 3!\n\nMaya",
        time: "8:12 AM",
        read: false,
        color: "linear-gradient(145deg,#ffb1c8,#c2478a)"
      },
      {
        id: "m3",
        from: "GitHub",
        email: "notifications@github.com",
        subject: "Your weekly digest",
        preview: "3 commits, 1 pull request merged, and 2 issues closed in macos-web.",
        body:
          "Hi student,\n\nHere is what happened in your repositories this week:\n\n" +
          "• 3 commits pushed to main\n• 1 pull request merged: “Add Spotlight search”\n" +
          "• 2 issues closed\n• 14 stars earned ⭐\n\n" +
          "Keep building.\n\n— GitHub",
        time: "Yesterday",
        read: false,
        color: "linear-gradient(145deg,#6a6a72,#1b1b21)"
      },
      {
        id: "m4",
        from: "Calendar",
        email: "calendar@icloud.com",
        subject: "Invitation: Team sync @ Fri 10:00",
        preview: "You have been invited to “Team sync” on Friday at 10:00.",
        body:
          "You have been invited to:\n\nTeam sync\nFriday, 10:00 – 10:30\nRoom: Web\n\n" +
          "Agenda:\n1. Ship the desktop\n2. Fix the window shadows\n3. Ship it again\n\n" +
          "Accept · Maybe · Decline",
        time: "Yesterday",
        read: true,
        color: "linear-gradient(145deg,#7dc4ff,#2f6bff)"
      },
      {
        id: "m5",
        from: "Terminal",
        email: "cron@macbook.local",
        subject: "Cron job completed",
        preview: "backup.sh finished successfully in 2.31s.",
        body:
          "cron: backup.sh completed successfully.\n\nDuration: 2.31s\nFiles: 42\nErrors: 0\n\n" +
          "Everything is where you left it.",
        time: "Mon",
        read: true,
        color: "linear-gradient(145deg,#5f5f66,#222228)"
      },
      {
        id: "m6",
        from: "Notes",
        email: "notes@macos.web",
        subject: "Your note was saved",
        preview: "“Design notes” was saved automatically.",
        body:
          "Your note “Design notes” was saved automatically.\n\n" +
          "Notes saves as you type, so you never have to think about it.\n\n" +
          "— Notes",
        time: "Mon",
        read: true,
        color: "linear-gradient(145deg,#ffe27a,#f0b400)"
      }
    ],
    unread() {
      return this.messages.filter((m) => !m.read).length;
    }
  });

  APPS.mail = {
    name: "Mail",
    icon: "mail",
    inDock: true,
    order: 2,
    singleton: true,
    width: 940,
    height: 600,
    badge() { return MAIL.unread(); },

    mount(ctx) {
      let activeId = null;
      let filter = "";

      ctx.body.innerHTML =
        '<div class="mail-app">' +
          '<div class="mail-toolbar">' +
            '<span class="mail-count">Inbox <small>— 0 unread</small></span>' +
            '<input class="pill-input mail-search" placeholder="Search Mail" style="margin-left:auto;width:170px" />' +
            '<button class="btn ghost" data-markall>Mark All Read</button>' +
          "</div>" +
          '<div class="mail-body">' +
            '<div class="mail-list"></div>' +
            '<div class="mail-reader"></div>' +
          "</div>" +
        "</div>";

      const list = ctx.body.querySelector(".mail-list");
      const reader = ctx.body.querySelector(".mail-reader");
      const count = ctx.body.querySelector(".mail-count");
      const search = ctx.body.querySelector(".mail-search");

      function visible() {
        const q = filter.toLowerCase();
        return MAIL.messages.filter(
          (m) => !q || (m.from + " " + m.subject + " " + m.preview).toLowerCase().includes(q)
        );
      }

      function renderList() {
        const items = visible();
        list.innerHTML = items
          .map((m) =>
            '<div class="mail-row' + (m.read ? " read" : "") + (m.id === activeId ? " active" : "") + '" data-id="' + m.id + '">' +
              (!m.read ? '<span class="m-dot"></span>' : "") +
              '<div class="m-top"><span>' + U.esc(m.from) + '</span><span class="m-time">' + U.esc(m.time) + "</span></div>" +
              '<div class="m-sub">' + U.esc(m.subject) + "</div>" +
              '<div class="m-prev">' + U.esc(m.preview) + "</div>" +
            "</div>"
          )
          .join("");
        count.innerHTML = "Inbox <small>— " + MAIL.unread() + " unread</small>";
      }

      function renderReader() {
        const m = MAIL.messages.find((x) => x.id === activeId);
        if (!m) {
          reader.innerHTML =
            '<div class="mail-empty">' + uiIcon("mail") + "<div>No message selected</div></div>";
          return;
        }
        reader.innerHTML =
          '<div class="mail-head">' +
            "<h3>" + U.esc(m.subject) + "</h3>" +
            '<div class="mail-from">' +
              '<div class="mail-avatar" style="background:' + m.color + '">' + U.esc(m.from.charAt(0)) + "</div>" +
              '<div><div class="mf-name">' + U.esc(m.from) + '</div><div class="mf-mail">' + U.esc(m.email) + "</div></div>" +
              '<div class="mail-date">' + U.esc(m.time) + "</div>" +
            "</div>" +
          "</div>" +
          '<div class="mail-content"></div>';
        reader.querySelector(".mail-content").textContent = m.body;
      }

      function updateBadge() {
        document.dispatchEvent(new CustomEvent("badge:update"));
      }

      function select(id) {
        activeId = id;
        const m = MAIL.messages.find((x) => x.id === id);
        if (m && !m.read) {
          m.read = true;
          updateBadge();
        }
        renderList();
        renderReader();
      }

      list.addEventListener("click", (e) => {
        const row = e.target.closest(".mail-row");
        if (row) select(row.dataset.id);
      });

      search.addEventListener("input", () => {
        filter = search.value;
        renderList();
      });

      ctx.body.querySelector("[data-markall]").addEventListener("click", () => {
        MAIL.messages.forEach((m) => (m.read = true));
        updateBadge();
        renderList();
        if (activeId) renderReader();
        UI.toast("Mail", "All messages marked as read.");
      });

      renderList();
      renderReader();
      updateBadge();
    }
  };

  /* ============================================================
     Calendar
     ============================================================ */
  const CAL_KEY = "macosweb.calendar.v1";
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function dayKey(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function loadEvents() {
    try {
      const raw = localStorage.getItem(CAL_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (err) {
      return {};
    }
  }

  function saveEvents(events) {
    try { localStorage.setItem(CAL_KEY, JSON.stringify(events)); } catch (err) { /* ignore */ }
  }

  APPS.calendar = {
    name: "Calendar",
    icon: "calendar",
    inDock: true,
    order: 4,
    singleton: true,
    width: 820,
    height: 580,

    mount(ctx) {
      const today = new Date();
      let cursor = new Date(today.getFullYear(), today.getMonth(), 1);
      let selected = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      let events = loadEvents();

      ctx.body.innerHTML =
        '<div class="cal-app app-root">' +
          '<div class="cal-toolbar">' +
            '<button class="icon-btn" data-nav="prev" title="Previous month">' + uiIcon("left") + "</button>" +
            '<button class="icon-btn" data-nav="next" title="Next month">' + uiIcon("right") + "</button>" +
            '<span class="cal-month"></span>' +
            '<button class="btn" data-nav="today">Today</button>' +
          "</div>" +
          '<div class="cal-body">' +
            '<div class="cal-grid-wrap">' +
              '<div class="cal-dow">' + DOW.map((d) => "<span>" + d + "</span>").join("") + "</div>" +
              '<div class="cal-grid"></div>' +
            "</div>" +
            '<div class="cal-side">' +
              '<h4 class="cs-title"></h4>' +
              '<div class="cs-sub">Events for this day</div>' +
              '<div class="cal-events"></div>' +
              '<div class="cal-add"><input class="pill-input" placeholder="New event…" /><button class="btn primary">Add</button></div>' +
            "</div>" +
          "</div>" +
        "</div>";

      const grid = ctx.body.querySelector(".cal-grid");
      const monthEl = ctx.body.querySelector(".cal-month");
      const sideTitle = ctx.body.querySelector(".cs-title");
      const eventsEl = ctx.body.querySelector(".cal-events");
      const addInput = ctx.body.querySelector(".cal-add input");
      const addBtn = ctx.body.querySelector(".cal-add .btn");

      function render() {
        monthEl.textContent = MONTHS[cursor.getMonth()] + " " + cursor.getFullYear();

        const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
        const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1 - first.getDay());
        const todayKey = dayKey(today);
        const selKey = dayKey(selected);

        let html = "";
        for (let i = 0; i < 42; i++) {
          const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
          const k = dayKey(d);
          const other = d.getMonth() !== cursor.getMonth();
          const evts = events[k] || [];
          html +=
            '<div class="cal-day' + (other ? " other" : "") + (k === todayKey ? " today" : "") + (k === selKey ? " selected" : "") + '" data-key="' + k + '" data-date="' + d.toISOString() + '">' +
              '<span class="dnum">' + d.getDate() + "</span>" +
              evts.slice(0, 2).map((ev) => '<span class="evt">' + U.esc(ev) + "</span>").join("") +
              (evts.length > 2 ? '<span class="evt">+' + (evts.length - 2) + " more</span>" : "") +
            "</div>";
        }
        grid.innerHTML = html;

        const sel = new Date(selected);
        sideTitle.textContent = sel.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
        const list = events[selKey] || [];
        eventsEl.innerHTML = list.length
          ? list
              .map(
                (ev, i) =>
                  '<div class="cal-event"><span class="ce-dot"></span><span>' + U.esc(ev) +
                  '</span><button data-del="' + i + '" aria-label="Delete event">×</button></div>'
              )
              .join("")
          : '<div class="cal-empty-events">No events. Add one below.</div>';
        ctx.setTitle("Calendar");
      }

      grid.addEventListener("click", (e) => {
        const cell = e.target.closest(".cal-day");
        if (!cell) return;
        selected = new Date(cell.dataset.date);
        cursor = new Date(selected.getFullYear(), selected.getMonth(), 1);
        render();
      });

      eventsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-del]");
        if (!btn) return;
        const k = dayKey(selected);
        if (!events[k]) return;
        events[k].splice(Number(btn.dataset.del), 1);
        if (!events[k].length) delete events[k];
        saveEvents(events);
        render();
      });

      function addEvent() {
        const value = addInput.value.trim();
        if (!value) return;
        const k = dayKey(selected);
        if (!events[k]) events[k] = [];
        events[k].push(value);
        saveEvents(events);
        addInput.value = "";
        render();
      }

      addBtn.addEventListener("click", addEvent);
      addInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); addEvent(); }
      });

      ctx.body.querySelector('[data-nav="prev"]').addEventListener("click", () => {
        cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1);
        render();
      });
      ctx.body.querySelector('[data-nav="next"]').addEventListener("click", () => {
        cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
        render();
      });
      ctx.body.querySelector('[data-nav="today"]').addEventListener("click", () => {
        const now = new Date();
        cursor = new Date(now.getFullYear(), now.getMonth(), 1);
        selected = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        render();
      });

      render();
    }
  };

  /* ============================================================
     Photos
     ============================================================ */
  APPS.photos = {
    name: "Photos",
    icon: "photos",
    inDock: true,
    order: 5,
    singleton: true,
    width: 860,
    height: 600,

    mount(ctx) {
      const photos = window.PHOTOS;
      let lightboxIndex = -1;

      ctx.body.innerHTML =
        '<div class="photos-app app-root">' +
          '<div class="photos-toolbar">' +
            '<span class="photos-title">Library <small>' + photos.length + " photos</small></span>" +
            '<span style="font-size:10.5px;color:var(--text-faint)">Gradients, not JPEGs</span>' +
          "</div>" +
          '<div class="photos-grid"></div>' +
        "</div>";

      const grid = ctx.body.querySelector(".photos-grid");
      grid.innerHTML = photos
        .map(
          (p, i) =>
            '<div class="photo-cell" data-i="' + i + '">' +
              '<div class="art" style="background-image:' + p.art + '"></div>' +
              '<div class="pc-label">' + U.esc(p.title) + "</div>" +
            "</div>"
        )
        .join("");

      grid.addEventListener("click", (e) => {
        const cell = e.target.closest(".photo-cell");
        if (!cell) return;
        openLightbox(Number(cell.dataset.i));
      });

      function openLightbox(i) {
        closeLightbox();
        lightboxIndex = i;
        const p = photos[i];
        const box = document.createElement("div");
        box.className = "photo-lightbox";
        box.innerHTML =
          '<div class="pl-top">' +
            '<span class="pl-title">' + U.esc(p.title) + " · " + (i + 1) + " of " + photos.length + "</span>" +
            '<button class="icon-btn sm" data-close style="color:#fff">' + uiIcon("x") + "</button>" +
          "</div>" +
          '<div class="pl-stage"><div class="pl-art" style="background-image:' + p.art + '"></div></div>' +
          '<div class="pl-caption">Use ← and → to browse</div>' +
          '<button class="pl-nav prev" data-prev aria-label="Previous">' + uiIcon("left") + "</button>" +
          '<button class="pl-nav next" data-next aria-label="Next">' + uiIcon("right") + "</button>";

        ctx.body.appendChild(box);

        box.querySelector("[data-close]").addEventListener("click", closeLightbox);
        box.querySelector("[data-prev]").addEventListener("click", (e) => { e.stopPropagation(); move(-1); });
        box.querySelector("[data-next]").addEventListener("click", (e) => { e.stopPropagation(); move(1); });
        box.addEventListener("click", (e) => {
          if (e.target === box || e.target.classList.contains("pl-stage")) closeLightbox();
        });
        ctx.win.el.addEventListener("keydown", onKey);
        document.addEventListener("keydown", onKey);
      }

      function move(dir) {
        const next = (lightboxIndex + dir + photos.length) % photos.length;
        openLightbox(next);
      }

      function closeLightbox() {
        lightboxIndex = -1;
        const box = ctx.body.querySelector(".photo-lightbox");
        if (box) box.remove();
        document.removeEventListener("keydown", onKey);
        ctx.win.el.removeEventListener("keydown", onKey);
      }

      function onKey(e) {
        if (!ctx.body.querySelector(".photo-lightbox")) return;
        if (e.key === "Escape") { e.stopPropagation(); closeLightbox(); }
        if (e.key === "ArrowLeft") { e.stopPropagation(); move(-1); }
        if (e.key === "ArrowRight") { e.stopPropagation(); move(1); }
      }
    }
  };

  /* ============================================================
     Music
     ============================================================ */
  const TRACKS = [
    { name: "Slow Waves", artist: "Ambient Sessions", duration: 222, cover: "linear-gradient(145deg,#ff8a5c,#ff3d77 55%,#7b2bff)" },
    { name: "Night Window", artist: "Ambient Sessions", duration: 187, cover: "linear-gradient(145deg,#3b1b6b,#0e2a5e 55%,#0b6b7a)" },
    { name: "Glass Rain", artist: "Ambient Sessions", duration: 254, cover: "linear-gradient(145deg,#6ad4ff,#3b6bff 55%,#7b2bff)" },
    { name: "After Hours", artist: "Ambient Sessions", duration: 208, cover: "linear-gradient(145deg,#ffb36b,#ff5c8a 55%,#8b2bff)" }
  ];

  const CHORDS = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 329.63]
  ];
  const BASS = [65.41, 55.0, 87.31, 98.0];

  const Engine = {
    ctx: null,
    master: null,
    timer: null,
    chord: 0,
    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
    },
    setVolume(v) {
      if (!this.ctx) return;
      this.master.gain.setTargetAtTime(Math.max(0, Math.min(1, v)) * 0.2, this.ctx.currentTime, 0.15);
    },
    start() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.setVolume(window.Settings ? Settings.get("volume") : 0.7);
      if (this.timer) return;
      this.schedule();
      this.timer = setInterval(() => this.schedule(), 3800);
    },
    stop() {
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      if (this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    },
    note(freq, at, dur, gain) {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(gain, at + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(at);
      osc.stop(at + dur + 0.05);
    },
    schedule() {
      if (!this.ctx) return;
      this.setVolume(window.Settings ? Settings.get("volume") : 0.7);
      const t = this.ctx.currentTime + 0.06;
      const chord = CHORDS[this.chord % CHORDS.length];
      const bass = BASS[this.chord % BASS.length];
      this.note(bass, t, 3.6, 0.11);
      chord.forEach((f, i) => this.note(f, t + i * 0.42, 2.6, 0.075));
      this.note(chord[1] * 2, t + 1.8, 1.5, 0.03);
      this.chord++;
    }
  };

  APPS.music = {
    name: "Music",
    icon: "music",
    inDock: true,
    order: 6,
    singleton: true,
    width: 420,
    height: 630,

    mount(ctx) {
      const body = ctx.body;
      let index = 0;
      let playing = false;
      let elapsed = 0;
      let ticker = null;

      const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

      body.innerHTML =
        '<div class="music-app app-root">' +
          '<div class="music-hero">' +
            '<div class="music-cover"><div class="mc-bars">' +
              "<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>" +
            "</div></div>" +
            '<div class="music-meta">' +
              '<div class="mm-tag">Now Playing</div>' +
              "<h3></h3><p></p>" +
            "</div>" +
          "</div>" +
          '<div class="music-body">' +
            '<div class="music-progress"><span class="elapsed">0:00</span><div class="track"><div class="fill"></div></div><span class="total">0:00</span></div>' +
            '<div class="music-controls">' +
              '<button class="mc-btn" data-prev aria-label="Previous">' + uiIcon("prev") + "</button>" +
              '<button class="mc-btn play" data-play aria-label="Play">' + uiIcon("play") + "</button>" +
              '<button class="mc-btn" data-next aria-label="Next">' + uiIcon("next") + "</button>" +
            "</div>" +
            '<div class="music-volume">' + uiIcon("volume") +
              '<input class="range" type="range" min="0" max="100" data-vol />' +
            "</div>" +
            '<div class="music-list"></div>' +
          "</div>" +
        "</div>";

      const root = ctx.body.querySelector(".music-app");
      const cover = ctx.body.querySelector(".music-cover");
      const titleEl = ctx.body.querySelector(".music-meta h3");
      const artistEl = ctx.body.querySelector(".music-meta p");
      const elapsedEl = ctx.body.querySelector(".elapsed");
      const totalEl = ctx.body.querySelector(".total");
      const fill = ctx.body.querySelector(".track .fill");
      const playBtn = ctx.body.querySelector("[data-play]");
      const volume = ctx.body.querySelector("[data-vol]");
      const listEl = ctx.body.querySelector(".music-list");

      volume.value = Math.round((window.Settings ? Settings.get("volume") : 0.7) * 100);
      volume.style.setProperty("--val", volume.value + "%");

      function renderTrack() {
        const t = TRACKS[index];
        titleEl.textContent = t.name;
        artistEl.textContent = t.artist;
        cover.style.backgroundImage = t.cover;
        totalEl.textContent = fmt(t.duration);
        elapsedEl.textContent = fmt(elapsed);
        fill.style.width = (elapsed / t.duration) * 100 + "%";
        ctx.setTitle("Music — " + t.name);
        listEl.innerHTML = TRACKS.map(
          (tr, i) =>
            '<div class="music-track-row' + (i === index ? " active" : "") + '" data-i="' + i + '">' +
              '<span class="mt-num">' + (i === index && playing ? "▶" : i + 1) + "</span>" +
              '<span class="mt-name"><b>' + U.esc(tr.name) + "</b><small>" + U.esc(tr.artist) + "</small></span>" +
              '<span class="mt-dur">' + fmt(tr.duration) + "</span>" +
            "</div>"
        ).join("");
      }

      function renderPlayState() {
        root.classList.toggle("music-playing", playing);
        playBtn.innerHTML = playing ? uiIcon("pause") : uiIcon("play");
        playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
        listEl.querySelectorAll(".music-track-row").forEach((row) => {
          const i = Number(row.dataset.i);
          const num = row.querySelector(".mt-num");
          if (num) num.textContent = i === index && playing ? "▶" : String(i + 1);
        });
      }

      function tick() {
        if (!body.isConnected) {
          clearInterval(ticker);
          ticker = null;
          Engine.stop();
          return;
        }
        elapsed++;
        const t = TRACKS[index];
        if (elapsed >= t.duration) {
          next();
          return;
        }
        elapsedEl.textContent = fmt(elapsed);
        fill.style.width = (elapsed / t.duration) * 100 + "%";
      }

      function play() {
        if (playing) return;
        playing = true;
        Engine.start();
        if (!ticker) ticker = setInterval(tick, 1000);
        renderPlayState();
      }

      function pause() {
        playing = false;
        Engine.stop();
        if (ticker) { clearInterval(ticker); ticker = null; }
        renderPlayState();
      }

      function next() {
        index = (index + 1) % TRACKS.length;
        elapsed = 0;
        renderTrack();
        renderPlayState();
        if (playing) Engine.chord = 0;
      }

      function prev() {
        index = (index - 1 + TRACKS.length) % TRACKS.length;
        elapsed = 0;
        renderTrack();
        renderPlayState();
      }

      playBtn.addEventListener("click", () => (playing ? pause() : play()));
      ctx.body.querySelector("[data-next]").addEventListener("click", next);
      ctx.body.querySelector("[data-prev]").addEventListener("click", prev);

      listEl.addEventListener("click", (e) => {
        const row = e.target.closest(".music-track-row");
        if (!row) return;
        index = Number(row.dataset.i);
        elapsed = 0;
        renderTrack();
        renderPlayState();
        if (playing) Engine.start();
      });

      ctx.body.querySelector(".music-progress .track").addEventListener("click", (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        elapsed = Math.floor(ratio * TRACKS[index].duration);
        elapsedEl.textContent = fmt(elapsed);
        fill.style.width = ratio * 100 + "%";
      });

      volume.addEventListener("input", () => {
        const v = Number(volume.value);
        volume.style.setProperty("--val", v + "%");
        if (window.Settings) Settings.set("volume", v / 100);
        Engine.setVolume(v / 100);
      });

      renderTrack();
      renderPlayState();
    }
  };
})();
