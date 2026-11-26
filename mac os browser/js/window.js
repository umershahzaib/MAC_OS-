/* ============================================================
   macOS Web — window manager
   ============================================================ */
(function () {
  const layer = document.getElementById("windowsLayer");
  const MENUBAR_H = 28;
  let seq = 0;

  const WM = (window.WM = {
    list: new Map(),
    zTop: 100,
    activeId: null
  });

  function dockHeight() {
    const dock = document.getElementById("dockWrap");
    return dock ? dock.getBoundingClientRect().height : 76;
  }

  WM.workArea = function () {
    const dh = dockHeight();
    return {
      left: 0,
      top: MENUBAR_H,
      width: window.innerWidth,
      height: window.innerHeight - MENUBAR_H,
      bottom: window.innerHeight - dh - 20
    };
  };

  WM.active = function () {
    return WM.activeId ? WM.list.get(WM.activeId) || null : null;
  };

  WM.count = function (appId) {
    let n = 0;
    WM.list.forEach((w) => { if (w.appId === appId) n++; });
    return n;
  };

  WM.runningApps = function () {
    const set = new Set();
    WM.list.forEach((w) => set.add(w.appId));
    return set;
  };

  WM.open = function (appId, opts) {
    opts = opts || {};
    const app = window.APPS && window.APPS[appId];
    if (!app) {
      console.warn("WM: unknown app", appId);
      return null;
    }

    if (app.singleton) {
      const existing = Array.from(WM.list.values()).find((w) => w.appId === appId);
      if (existing) {
        if (existing.minimized) WM.restore(existing.id);
        WM.focus(existing.id);
        return existing;
      }
    }

    const area = WM.workArea();
    const maxW = window.innerWidth - 40;
    const maxH = window.innerHeight - MENUBAR_H - dockHeight() - 34;
    const width = Math.round(Math.min(opts.width || app.width || 820, maxW));
    const height = Math.round(Math.min(opts.height || app.height || 560, maxH));
    const shift = (WM.list.size % 5) * 26;
    let x = opts.x;
    let y = opts.y;
    if (x === undefined) x = Math.round((window.innerWidth - width) / 2 - 50 + shift);
    if (y === undefined) y = Math.round(MENUBAR_H + 26 + shift);
    x = Math.max(14, Math.min(window.innerWidth - width - 14, x));
    y = Math.max(MENUBAR_H + 8, Math.min(area.bottom - height - 4, y));

    const id = "win-" + ++seq;
    const el = document.createElement("div");
    el.className = "window";
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.width = width + "px";
    el.style.height = height + "px";
    el.dataset.id = id;

    const title = opts.title || app.name || "Window";

    const resizeDirs = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
    el.innerHTML =
      '<div class="titlebar">' +
        '<div class="traffic">' +
          '<button class="tl close" aria-label="Close" tabindex="-1"><span>×</span></button>' +
          '<button class="tl min" aria-label="Minimize" tabindex="-1"><span>−</span></button>' +
          '<button class="tl max" aria-label="Zoom" tabindex="-1"><span>↗</span></button>' +
        "</div>" +
        '<div class="window-title"></div>' +
        '<div class="window-tools"></div>' +
      "</div>" +
      '<div class="window-body"></div>' +
      resizeDirs.map((d) => '<div class="rz ' + d + '" data-dir="' + d + '"></div>').join("");

    const win = {
      id,
      appId,
      el,
      body: el.querySelector(".window-body"),
      title,
      x, y, w: width, h: height,
      prev: null,
      minimized: false,
      maximized: false,
      props: opts.props || {},
      dragging: false,
      setTitle(t) {
        this.title = t;
        el.querySelector(".window-title").textContent = t;
      },
      setSubtitle() {},
      close() { WM.close(id); },
      focus() { WM.focus(id); }
    };

    el.querySelector(".window-title").textContent = title;
    WM.list.set(id, win);

    const toolArea = el.querySelector(".window-tools");
    if (app.tools) {
      try { app.tools(toolArea, win); } catch (err) { console.warn(err); }
    }

    layer.appendChild(el);

    el.querySelector('.tl.close').addEventListener("click", (e) => {
      e.stopPropagation();
      WM.close(id);
    });
    el.querySelector('.tl.min').addEventListener("click", (e) => {
      e.stopPropagation();
      WM.minimize(id);
    });
    el.querySelector('.tl.max').addEventListener("click", (e) => {
      e.stopPropagation();
      WM.toggleZoom(id);
    });

    el.addEventListener("pointerdown", () => WM.focus(id), true);

    /* ---- drag ---- */
    const titlebar = el.querySelector(".titlebar");
    let drag = null;

    titlebar.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (e.target.closest("button")) return;
      if (win.maximized) return;
      WM.focus(id);
      drag = {
        startX: e.clientX,
        startY: e.clientY,
        left: win.x,
        top: win.y,
        pointerId: e.pointerId,
        moved: false
      };
      el.classList.add("dragging");
      titlebar.setPointerCapture(e.pointerId);
    });

    titlebar.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
      drag.moved = true;
      const minVisible = 120;
      let left = drag.left + dx;
      let top = drag.top + dy;
      left = Math.max(-win.w + minVisible, Math.min(window.innerWidth - minVisible, left));
      top = Math.max(MENUBAR_H, Math.min(window.innerHeight - 40, top));
      win.x = left;
      win.y = top;
      el.style.left = left + "px";
      el.style.top = top + "px";
    });

    function endDrag(e) {
      if (!drag) return;
      if (drag.moved && e && e.clientY !== undefined) {
        // snap to the top edge to zoom
        if (e.clientY <= MENUBAR_H + 2 && !win.maximized) {
          win.x = 8;
          win.y = MENUBAR_H + 6;
          WM.toggleZoom(id);
        }
      }
      drag = null;
      el.classList.remove("dragging");
    }
    titlebar.addEventListener("pointerup", endDrag);
    titlebar.addEventListener("pointercancel", endDrag);

    titlebar.addEventListener("dblclick", (e) => {
      if (e.target.closest("button")) return;
      WM.toggleZoom(id);
    });

    /* ---- resize ---- */
    el.querySelectorAll(".rz").forEach((handle) => {
      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        WM.focus(id);
        const dir = handle.dataset.dir;
        const start = {
          x: e.clientX,
          y: e.clientY,
          left: win.x,
          top: win.y,
          w: win.w,
          h: win.h
        };
        handle.setPointerCapture(e.pointerId);

        const move = (ev) => {
          const dx = ev.clientX - start.x;
          const dy = ev.clientY - start.y;
          let left = start.left;
          let top = start.top;
          let w = start.w;
          let h = start.h;
          const minW = 320;
          const minH = 180;

          if (dir.indexOf("e") !== -1) w = Math.max(minW, start.w + dx);
          if (dir.indexOf("s") !== -1) h = Math.max(minH, start.h + dy);
          if (dir.indexOf("w") !== -1) {
            w = Math.max(minW, start.w - dx);
            left = start.left + (start.w - w);
          }
          if (dir.indexOf("n") !== -1) {
            h = Math.max(minH, start.h - dy);
            top = start.top + (start.h - h);
          }
          top = Math.max(MENUBAR_H + 4, top);
          win.x = left;
          win.y = top;
          win.w = Math.round(w);
          win.h = Math.round(h);
          el.style.left = win.x + "px";
          el.style.top = win.y + "px";
          el.style.width = win.w + "px";
          el.style.height = win.h + "px";
        };
        const up = () => {
          handle.removeEventListener("pointermove", move);
          handle.removeEventListener("pointerup", up);
          handle.removeEventListener("pointercancel", up);
        };
        handle.addEventListener("pointermove", move);
        handle.addEventListener("pointerup", up);
        handle.addEventListener("pointercancel", up);
      });
    });

    WM.focus(id);
    document.dispatchEvent(new CustomEvent("wm:change"));

    if (app.mount) {
      try {
        app.mount({
          win,
          body: win.body,
          el,
          props: win.props,
          setTitle: (t) => win.setTitle(t)
        });
      } catch (err) {
        console.error("WM: mount failed for " + appId, err);
        win.body.innerHTML = '<div style="padding:24px;color:#ff453a;font-size:12px">This app failed to open. Check the console for details.</div>';
      }
    }

    return win;
  };

  WM.focus = function (id) {
    const win = WM.list.get(id);
    if (!win || win.minimized) return;
    WM.activeId = id;
    win.el.style.zIndex = String(++WM.zTop);
    WM.list.forEach((w) => w.el.classList.toggle("inactive", w.id !== id));
    document.dispatchEvent(new CustomEvent("wm:focus", { detail: { appId: win.appId, win } }));
  };

  WM.blur = function () {
    WM.activeId = null;
    WM.list.forEach((w) => w.el.classList.add("inactive"));
    document.dispatchEvent(new CustomEvent("wm:focus", { detail: { appId: null, win: null } }));
  };

  WM.close = function (id) {
    const win = WM.list.get(id);
    if (!win) return;
    win.el.style.pointerEvents = "none";
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      win.el.remove();
      WM.list.delete(id);
      if (WM.activeId === id) {
        WM.activeId = null;
        WM.focusTop();
      }
      document.dispatchEvent(new CustomEvent("wm:change"));
    };
    try {
      const anim = win.el.animate(
        [
          { opacity: 1, transform: "scale(1)" },
          { opacity: 0, transform: "scale(0.96)" }
        ],
        { duration: 140, easing: "ease-in" }
      );
      anim.onfinish = finish;
      setTimeout(finish, 220);
    } catch (err) {
      finish();
    }
  };

  WM.closeActive = function () {
    if (WM.activeId) WM.close(WM.activeId);
  };

  WM.closeApp = function (appId) {
    Array.from(WM.list.values())
      .filter((w) => w.appId === appId)
      .forEach((w) => WM.close(w.id));
  };

  WM.focusTop = function () {
    let best = null;
    WM.list.forEach((w) => {
      if (w.minimized) return;
      const z = Number(w.el.style.zIndex || 0);
      if (!best || z >= best.z) best = { w, z };
    });
    if (best) WM.focus(best.w.id);
    else WM.blur();
  };

  WM.minimize = function (id) {
    const win = WM.list.get(id);
    if (!win || win.minimized) return;
    const dockIcon = document.querySelector('.dock-item[data-app="' + win.appId + '"]');
    const elRect = win.el.getBoundingClientRect();
    let tx = 0;
    let ty = 0;
    let scale = 0.08;
    if (dockIcon) {
      const r = dockIcon.getBoundingClientRect();
      tx = r.left + r.width / 2 - (elRect.left + elRect.width / 2);
      ty = r.top + r.height / 2 - (elRect.top + elRect.height / 2);
    }
    win.minimized = true;
    win.el.style.pointerEvents = "none";
    const anim = win.el.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: "translate(" + tx + "px," + ty + "px) scale(" + scale + ")", opacity: 0.15 }
      ],
      { duration: 260, easing: "cubic-bezier(.4,0,.7,.5)" }
    );
    anim.onfinish = () => {
      if (win.minimized) win.el.style.display = "none";
    };
    if (WM.activeId === id) {
      WM.activeId = null;
      WM.focusTop();
    }
    document.dispatchEvent(new CustomEvent("wm:change"));
  };

  WM.minimizeActive = function () {
    if (WM.activeId) WM.minimize(WM.activeId);
  };

  WM.restore = function (id) {
    const win = WM.list.get(id);
    if (!win || !win.minimized) return;
    const dockIcon = document.querySelector('.dock-item[data-app="' + win.appId + '"]');
    win.minimized = false;
    win.el.style.display = "flex";
    win.el.style.pointerEvents = "";
    let tx = 0;
    let ty = 0;
    if (dockIcon) {
      const r = dockIcon.getBoundingClientRect();
      const er = win.el.getBoundingClientRect();
      tx = r.left + r.width / 2 - (er.left + er.width / 2);
      ty = r.top + r.height / 2 - (er.top + er.height / 2);
    }
    win.el.animate(
      [
        { transform: "translate(" + tx + "px," + ty + "px) scale(.1)", opacity: 0.2 },
        { transform: "none", opacity: 1 }
      ],
      { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
    WM.focus(id);
    document.dispatchEvent(new CustomEvent("wm:change"));
  };

  WM.toggleZoom = function (id) {
    const win = WM.list.get(id);
    if (!win) return;
    if (!win.maximized) {
      win.prev = { x: win.x, y: win.y, w: win.w, h: win.h };
      const area = WM.workArea();
      const left = 8;
      const top = MENUBAR_H + 6;
      const width = window.innerWidth - 16;
      const height = area.bottom - top;
      win.x = left;
      win.y = top;
      win.w = width;
      win.h = Math.max(240, height);
      win.el.classList.add("maximized");
      win.maximized = true;
      win.el.style.left = left + "px";
      win.el.style.top = top + "px";
      win.el.style.width = width + "px";
      win.el.style.height = win.h + "px";
    } else {
      const p = win.prev || { x: 80, y: 80, w: 820, h: 560 };
      win.x = p.x;
      win.y = p.y;
      win.w = p.w;
      win.h = p.h;
      win.el.classList.remove("maximized");
      win.maximized = false;
      win.el.style.left = p.x + "px";
      win.el.style.top = p.y + "px";
      win.el.style.width = p.w + "px";
      win.el.style.height = p.h + "px";
    }
    WM.focus(id);
    document.dispatchEvent(new CustomEvent("window:rect"));
  };

  WM.zoomActive = function () {
    if (WM.activeId) WM.toggleZoom(WM.activeId);
  };

  /* focus newest app window if minimized, otherwise just focus */
  WM.bringApp = function (appId) {
    const wins = Array.from(WM.list.values()).filter((w) => w.appId === appId);
    if (!wins.length) return false;
    const minimized = wins.find((w) => w.minimized);
    if (minimized) {
      WM.restore(minimized.id);
      return true;
    }
    const top = wins.reduce((a, b) =>
      Number(a.el.style.zIndex || 0) >= Number(b.el.style.zIndex || 0) ? a : b
    );
    WM.focus(top.id);
    return true;
  };

  WM.isMinimized = function (appId) {
    return Array.from(WM.list.values()).some((w) => w.appId === appId && w.minimized);
  };

  window.addEventListener("resize", () => {
    const area = WM.workArea();
    WM.list.forEach((win) => {
      if (win.maximized) {
        win.el.style.left = "8px";
        win.el.style.top = MENUBAR_H + 6 + "px";
        win.el.style.width = window.innerWidth - 16 + "px";
        win.el.style.height = Math.max(240, area.bottom - (MENUBAR_H + 6)) + "px";
      }
      if (win.x > window.innerWidth - 80) {
        win.x = Math.max(8, window.innerWidth - win.w - 20);
        win.el.style.left = win.x + "px";
      }
    });
  });
})();
