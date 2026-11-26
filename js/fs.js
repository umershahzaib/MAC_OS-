/* ============================================================
   macOS Web — virtual file system
   ============================================================ */
(function () {
  const STORE = "macosweb.fs.v1";
  const HOME = "/Users/student";

  function file(name, content, kind, extra) {
    return Object.assign({ type: "file", name, content: content || "", kind: kind || "text" }, extra || {});
  }
  function appFile(name, app) {
    return { type: "file", name, content: "", kind: "app", app };
  }
  function dirNode(name, children) {
    return { type: "dir", name, children: children || {} };
  }

  function seed() {
    return dirNode("/", {
      Applications: dirNode("Applications", {
        "Finder.app": appFile("Finder.app", "finder"),
        "Safari.app": appFile("Safari.app", "safari"),
        "Mail.app": appFile("Mail.app", "mail"),
        "Notes.app": appFile("Notes.app", "notes"),
        "Calendar.app": appFile("Calendar.app", "calendar"),
        "Photos.app": appFile("Photos.app", "photos"),
        "Music.app": appFile("Music.app", "music"),
        "Terminal.app": appFile("Terminal.app", "terminal"),
        "Calculator.app": appFile("Calculator.app", "calculator"),
        "TextEdit.app": appFile("TextEdit.app", "textedit"),
        "System Settings.app": appFile("System Settings.app", "settings")
      }),
      System: dirNode("System", {
        "About This Mac.txt": file(
          "About This Mac.txt",
          `macOS Web\n=========\n\nVersion 1.1 (Web Build)\n\nThis desktop is a hand-built recreation of macOS that runs entirely in your browser using HTML, CSS and vanilla JavaScript.\n\n• Window manager with drag, resize, minimize and zoom\n• Dock with magnification and running-app indicators\n• Menu bar, Control Center, Spotlight and Notification Center\n• A small suite of working apps\n• A real web proxy for Safari (deployed as a serverless function)\n• Optional MySQL sync for bookmarks, history and notes\n\nNo frameworks. No build step. Just the platform.`
        )
      }),
      Users: dirNode("Users", {
        student: dirNode("student", {
          Desktop: dirNode("Desktop", {
            "Welcome.txt": file(
              "Welcome.txt",
              `Hey — welcome to macOS Web.\n\nEverything you see here is built with plain HTML, CSS and JavaScript. Nothing is installed, nothing is downloaded, and the whole desktop fits in a handful of files.\n\nA few things to try:\n\n1. Press ⌘/Ctrl + Space to open Spotlight and launch an app.\n2. Drag a window by its title bar. Grab any edge to resize it.\n3. Click the Control Center icon in the menu bar to change brightness, volume or appearance.\n4. Open Finder, Safari, Notes, Terminal and the Calculator — they all work.\n5. Right-click the desktop to change the wallpaper.\n\nHave fun.`
            ),
            "Try This.txt": file(
              "Try This.txt",
              `Quick tour\n----------\n\nSafari      Search the web or open any site. Pages load through the built-in proxy.\nTerminal    Type "help" for the list of commands, then try "neofetch".\nNotes       Notes save locally and sync to MySQL when the database is configured.\nCalendar    Click a day, then add an event on the right.\nPhotos      Click any photo for a full-screen preview.\nMusic       Press play. The ambient loop is generated in real time with the Web Audio API.`
            )
          }),
          Documents: dirNode("Documents", {
            "Project Ideas.txt": file(
              "Project Ideas.txt",
              `Ideas worth building\n--------------------\n\n• A browser desktop environment — you are looking at it.\n• A tiny synthesizer with a step sequencer.\n• A local-first notes app with backlinks.\n• An interactive map of your reading list.\n• A CSS-only aquarium.`
            ),
            "Reading List.txt": file(
              "Reading List.txt",
              `Reading list\n------------\n\n1. The Design of Everyday Things — Don Norman\n2. Refactoring UI — Adam Wathan & Steve Schoger\n3. The Pragmatic Programmer — Hunt & Thomas\n4. Thinking with Type — Ellen Lupton\n5. A Philosophy of Software Design — John Ousterhout`
            ),
            "Resume.txt": file(
              "Resume.txt",
              `STUDENT\nWeb Developer & Interface Tinkerer\n\nEXPERIENCE\n-----------\n• Built a macOS-style desktop environment in the browser.\n• Spent an unreasonable amount of time on window shadows.\n• Once fixed a bug by deleting one semicolon.\n\nSKILLS\n------\nHTML, CSS, JavaScript, design systems, pixel-peeping, coffee.`
            ),
            Courses: dirNode("Courses", {
              "Syllabus.txt": file(
                "Syllabus.txt",
                `Web Interfaces — Syllabus\n\nWeek 1  The box model and why everything is rectangles\nWeek 2  Layout: flexbox, grid, and compromise\nWeek 3  State, events and the DOM\nWeek 4  Animation and motion\nWeek 5  Build a desktop environment\nWeek 6  Ship it`
              ),
              "Notes.txt": file(
                "Notes.txt",
                `Lecture notes\n\n• transform + transition are the cheapest way to make things feel alive.\n• Pointer events beat mouse events for drag interactions.\n• Always clamp dragged windows to the viewport.\n• backdrop-filter is criminally underused.`
              )
            })
          }),
          Downloads: dirNode("Downloads", {
            "Wallpaper Pack.txt": file(
              "Wallpaper Pack.txt",
              `Six wallpapers are included: Ventura, Sonoma, Monterey, Big Sur, Graphite and Mint.\n\nChange them in System Settings → Wallpaper, or right-click the desktop.`
            ),
            "Changelog.txt": file(
              "Changelog.txt",
              `1.0  Initial release\n     - Window manager, dock, menu bar\n     - Finder, Safari, Notes, Terminal, Calculator\n     - Mail, Calendar, Photos, Music, Settings\n     - Spotlight, Control Center, Notification Center\n\n1.1  Planned\n     - Mission Control\n     - Widgets on the desktop\n     - Even more gradients`
            )
          }),
          Pictures: dirNode("Pictures", {
            "Golden Hour.png": file("Golden Hour.png", "A warm desert sunset rendered in gradients.", "image", { art: 0 }),
            "Aurora.png": file("Aurora.png", "Green and violet ribbons over a polar sky.", "image", { art: 1 }),
            "Neon City.png": file("Neon City.png", "Pink and cyan light bleeding through rain.", "image", { art: 2 }),
            "Misty Peaks.png": file("Misty Peaks.png", "Layered mountains fading into fog.", "image", { art: 3 }),
            "Deep Water.png": file("Deep Water.png", "Slow blue light at the bottom of the sea.", "image", { art: 4 }),
            "Paper Sky.png": file("Paper Sky.png", "A soft pastel sky, folded like paper.", "image", { art: 5 }),
            "Ember.png": file("Ember.png", "Red and amber sparks in darkness.", "image", { art: 6 }),
            "Glass Garden.png": file("Glass Garden.png", "Translucent greens in morning light.", "image", { art: 7 }),
            "Night Drive.png": file("Night Drive.png", "Headlights and long exposure streaks.", "image", { art: 8 })
          }),
          Music: dirNode("Music", {
            "Ambient Sessions.txt": file(
              "Ambient Sessions.txt",
              `Four generative ambient tracks live in the Music app.\n\nThey are synthesized in real time with the Web Audio API — no audio files required.`
            )
          }),
          ".Trash": dirNode(".Trash", {})
        })
      })
    });
  }

  function normalize(input) {
    if (input === undefined || input === null || input === "") return "/";
    let p = String(input).replace(/\\/g, "/");
    if (p === "~") p = HOME;
    else if (p.startsWith("~/")) p = HOME + p.slice(1);
    if (!p.startsWith("/")) p = "/" + p;
    const out = [];
    for (const seg of p.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") { out.pop(); continue; }
      out.push(seg);
    }
    return "/" + out.join("/");
  }

  function dirname(p) {
    p = normalize(p);
    if (p === "/") return "/";
    const i = p.lastIndexOf("/");
    return i <= 0 ? "/" : p.slice(0, i);
  }
  function basename(p) {
    p = normalize(p);
    return p === "/" ? "Macintosh HD" : p.slice(p.lastIndexOf("/") + 1);
  }
  function join(base, name) {
    return normalize(normalize(base) + "/" + name);
  }

  let root = seed();

  function load() {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.v === 1 && parsed.root && parsed.root.type === "dir" && parsed.root.children) {
        root = parsed.root;
      }
    } catch (err) {
      console.warn("FS: could not restore, starting fresh", err);
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ v: 1, root }));
    } catch (err) {
      console.warn("FS: could not save", err);
    }
    document.dispatchEvent(new CustomEvent("fs:change"));
  }

  const FS = {
    get home() { return HOME; },
    normalize, dirname, basename, join,

    get(path) {
      const p = normalize(path);
      if (p === "/") return root;
      let node = root;
      for (const seg of p.slice(1).split("/")) {
        if (!node || node.type !== "dir") return null;
        const child = node.children[seg];
        if (!child) return null;
        node = child;
      }
      return node;
    },

    exists(path) { return !!this.get(path); },
    isDir(path) { const n = this.get(path); return !!n && n.type === "dir"; },

    list(path) {
      const node = this.get(path);
      if (!node || node.type !== "dir") return [];
      return Object.values(node.children).sort((a, b) => {
        if ((a.type === "dir") !== (b.type === "dir")) return a.type === "dir" ? -1 : 1;
        return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      });
    },

    listPaths(path) {
      const base = normalize(path);
      return this.list(path).map((n) => ({ path: join(base, n.name), node: n }));
    },

    read(path) {
      const n = this.get(path);
      return n && n.type === "file" && n.kind !== "image" ? n.content : "";
    },

    writeFile(path, content) {
      const p = normalize(path);
      const parentPath = dirname(p);
      const parent = this.get(parentPath);
      if (!parent || parent.type !== "dir") return false;
      const name = basename(p);
      const existing = parent.children[name];
      if (existing && existing.type !== "file") return false;
      if (existing) {
        existing.content = content;
      } else {
        parent.children[name] = file(name, content);
      }
      save();
      return true;
    },

    mkdir(path) {
      const p = normalize(path);
      if (p === "/") return true;
      let node = root;
      const segs = p.slice(1).split("/");
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        if (node.type !== "dir") return false;
        let child = node.children[seg];
        if (!child) {
          child = dirNode(seg, {});
          node.children[seg] = child;
        } else if (child.type !== "dir") {
          return false;
        }
        node = child;
      }
      save();
      return true;
    },

    remove(path) {
      const p = normalize(path);
      if (p === "/" || p === HOME) return false;
      const parent = this.get(dirname(p));
      if (!parent || parent.type !== "dir") return false;
      if (!parent.children[basename(p)]) return false;
      delete parent.children[basename(p)];
      save();
      return true;
    },

    walk(path, cb, depth) {
      const max = depth === undefined ? 6 : depth;
      const walkInternal = (p, d) => {
        const node = this.get(p);
        if (!node) return;
        if (node.type === "dir") {
          if (d >= max) return;
          for (const child of Object.values(node.children)) {
            const cp = join(p, child.name);
            if (cb(cp, child, d) === false) return;
            if (child.type === "dir") walkInternal(cp, d + 1);
          }
        }
      };
      walkInternal(normalize(path), 0);
    },

    reset() {
      root = seed();
      save();
    }
  };

  load();
  window.FS = FS;
})();
