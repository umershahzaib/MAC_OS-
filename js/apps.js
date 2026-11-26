/* ============================================================
   macOS Web — apps, part 1: Finder, TextEdit, Preview,
   Terminal, Calculator, Notes
   ============================================================ */
(function () {
  const APPS = (window.APPS = window.APPS || {});

  const U = (window.U = {
    esc(s) {
      return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    },
    icon(name, size) {
      return window.appIcon(name, size);
    }
  });

  function download(name, text) {
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ============================================================
     Finder
     ============================================================ */
  APPS.finder = {
    name: "Finder",
    icon: "finder",
    inDock: true,
    order: 0,
    width: 900,
    height: 580,

    mount(ctx) {
      const { body } = ctx;
      let cwd = FS.normalize(ctx.props.path || FS.home);
      let history = [cwd];
      let hIndex = 0;
      let selected = null;
      let query = "";

      const favorites = [
        { name: "Desktop", path: FS.home + "/Desktop" },
        { name: "Documents", path: FS.home + "/Documents" },
        { name: "Downloads", path: FS.home + "/Downloads" },
        { name: "Pictures", path: FS.home + "/Pictures" },
        { name: "Music", path: FS.home + "/Music" },
        { name: "Applications", path: "/Applications" }
      ];

      body.innerHTML =
        '<div class="finder">' +
          '<aside class="finder-sidebar">' +
            '<div class="fs-title">Favorites</div>' +
            '<div class="fav-list"></div>' +
            '<div class="fs-title">Locations</div>' +
            '<button class="fs-row" data-path="/">' + uiIcon("drive") + "<span>Macintosh HD</span></button>" +
            '<button class="fs-row" data-path="' + FS.home + '/.Trash">' + uiIcon("trash") + "<span>Trash</span></button>" +
          "</aside>" +
          '<div class="finder-main">' +
            '<div class="finder-toolbar">' +
              '<div class="finder-nav">' +
                '<button class="icon-btn" data-act="back" title="Back">' + uiIcon("left") + "</button>" +
                '<button class="icon-btn" data-act="forward" title="Forward">' + uiIcon("right") + "</button>" +
              "</div>" +
              '<div class="finder-crumb"></div>' +
              '<button class="icon-btn" data-act="newfolder" title="New Folder">' + uiIcon("plus") + "</button>" +
              '<input class="pill-input finder-search" placeholder="Search" aria-label="Search files" />' +
            "</div>" +
            '<div class="finder-grid"></div>' +
            '<div class="finder-status"></div>' +
          "</div>" +
        "</div>";

      const grid = body.querySelector(".finder-grid");
      const crumb = body.querySelector(".finder-crumb");
      const statusEl = body.querySelector(".finder-status");
      const search = body.querySelector(".finder-search");
      const backBtn = body.querySelector('[data-act="back"]');
      const fwdBtn = body.querySelector('[data-act="forward"]');
      const favList = body.querySelector(".fav-list");

      favList.innerHTML = favorites
        .map((f) =>
          '<button class="fs-row" data-path="' + f.path + '">' + uiIcon("folder") + "<span>" + U.esc(f.name) + "</span></button>"
        )
        .join("");

      body.querySelectorAll(".fs-row").forEach((row) => {
        row.addEventListener("click", () => navigate(row.dataset.path));
      });

      function iconFor(node) {
        if (node.type === "dir") return U.icon("folder");
        if (node.kind === "app") return U.icon(node.app || "generic");
        if (node.kind === "image") return U.icon("image");
        return U.icon("doc");
      }

      function navigate(path, addHistory) {
        const p = FS.normalize(path);
        if (!FS.isDir(p)) {
          UI.toast("Finder", "That folder doesn’t exist.", { icon: "folder" });
          return;
        }
        cwd = p;
        selected = null;
        query = "";
        search.value = "";
        if (addHistory !== false) {
          history = history.slice(0, hIndex + 1);
          if (history[history.length - 1] !== p) history.push(p);
          hIndex = history.length - 1;
        }
        render();
        ctx.setTitle(FS.basename(cwd));
      }

      function openPath(path, node) {
        if (node.type === "dir") return navigate(path);
        if (node.kind === "app") return WM.open(node.app);
        if (node.kind === "image") {
          return WM.open("preview", {
            title: node.name,
            props: { art: node.art, title: node.name, subtitle: node.content, path }
          });
        }
        return WM.open("textedit", { title: node.name, props: { path } });
      }

      function renderCrumb() {
        const parts = cwd === "/" ? [] : cwd.slice(1).split("/");
        let html = '<span class="crumb" data-crumb="/">Macintosh HD</span>';
        let acc = "";
        parts.forEach((part, i) => {
          acc += "/" + part;
          html += '<span class="crumb-sep">›</span><span class="crumb' + (i === parts.length - 1 ? " last" : "") + '" data-crumb="' + acc + '">' + U.esc(part) + "</span>";
        });
        crumb.innerHTML = html;
        crumb.querySelectorAll(".crumb").forEach((c) => {
          c.addEventListener("click", () => navigate(c.dataset.crumb));
        });
        crumb.scrollLeft = crumb.scrollWidth;
      }

      function currentItems() {
        if (!query.trim()) {
          return FS.listPaths(cwd).filter(({ node }) => !node.name.startsWith("."));
        }
        const q = query.toLowerCase();
        const found = [];
        FS.walk(cwd, (p, node) => {
          if (found.length >= 60) return false;
          if (!node.name.startsWith(".") && node.name.toLowerCase().includes(q)) found.push({ path: p, node });
        }, 5);
        return found;
      }

      function render() {
        renderCrumb();
        const items = currentItems();
        if (!items.length) {
          grid.innerHTML =
            '<div class="finder-empty">' + U.icon(query ? "search" : "folder") +
            "<div>" + (query ? "No results for “" + U.esc(query) + "”" : "This folder is empty") + "</div></div>";
        } else {
          grid.innerHTML = items
            .map(({ path, node }) => {
              const isSel = selected === path;
              const sub = query ? path.slice(cwd === "/" ? 1 : cwd.length + 1).split("/").slice(0, -1).join("/") : "";
              return (
                '<div class="file-cell' + (isSel ? " selected" : "") + '" data-path="' + path + '" title="' + U.esc(node.name) + '">' +
                  iconFor(node) +
                  '<div class="fname">' + U.esc(node.name) + "</div>" +
                  (sub ? '<div class="fsub">' + U.esc(sub) + "</div>" : "") +
                "</div>"
              );
            })
            .join("");
        }

        statusEl.textContent =
          items.length + " item" + (items.length === 1 ? "" : "s") + (query ? " (search)" : "") + "   ·   64 GB available";

        body.querySelectorAll(".fs-row").forEach((row) => {
          row.classList.toggle("active", row.dataset.path === cwd);
        });
        backBtn.disabled = hIndex <= 0;
        fwdBtn.disabled = hIndex >= history.length - 1;
        ctx.setTitle(FS.basename(cwd));
      }

      function selectPath(path) {
        selected = path;
        grid.querySelectorAll(".file-cell").forEach((c) => c.classList.toggle("selected", c.dataset.path === path));
      }

      grid.addEventListener("click", (e) => {
        const cell = e.target.closest(".file-cell");
        if (!cell) {
          selected = null;
          grid.querySelectorAll(".file-cell").forEach((c) => c.classList.remove("selected"));
          return;
        }
        selectPath(cell.dataset.path);
      });

      grid.addEventListener("dblclick", (e) => {
        const cell = e.target.closest(".file-cell");
        if (!cell) return;
        const node = FS.get(cell.dataset.path);
        if (node) openPath(cell.dataset.path, node);
      });

      backBtn.addEventListener("click", () => {
        if (hIndex > 0) {
          hIndex--;
          cwd = history[hIndex];
          selected = null;
          render();
        }
      });
      fwdBtn.addEventListener("click", () => {
        if (hIndex < history.length - 1) {
          hIndex++;
          cwd = history[hIndex];
          selected = null;
          render();
        }
      });

      body.querySelector('[data-act="newfolder"]').addEventListener("click", async () => {
        const name = await UI.prompt({
          title: "New Folder",
          message: "Create a folder in " + (FS.basename(cwd) === "Macintosh HD" ? "Macintosh HD" : FS.basename(cwd)),
          value: "untitled folder",
          okLabel: "Create"
        });
        if (!name) return;
        const path = FS.join(cwd, name);
        if (FS.exists(path)) {
          UI.toast("Finder", "An item named “" + name + "” already exists.");
          return;
        }
        FS.mkdir(path);
        render();
        UI.toast("Finder", "Created “" + name + "”.");
      });

      search.addEventListener("input", () => {
        query = search.value;
        render();
      });

      const onFsChange = () => {
        if (!body.isConnected) {
          document.removeEventListener("fs:change", onFsChange);
          return;
        }
        render();
      };
      document.addEventListener("fs:change", onFsChange);

      render();
    }
  };

  /* ============================================================
     TextEdit
     ============================================================ */
  APPS.textedit = {
    name: "TextEdit",
    icon: "textedit",
    inDock: false,
    width: 640,
    height: 520,

    mount(ctx) {
      let path = ctx.props.path || null;
      const node = path ? FS.get(path) : null;
      let name = path ? FS.basename(path) : "Untitled.txt";
      let text = node && node.type === "file" ? node.content : ctx.props.text || "";

      ctx.body.innerHTML =
        '<div class="textedit-app">' +
          '<div class="te-bar">' +
            '<span class="te-path">' + U.esc(path ? path : "Untitled") + "</span>" +
            '<span class="te-status">Saved</span>' +
            '<button class="btn" data-save>Save</button>' +
          "</div>" +
          '<textarea class="te-editor" spellcheck="true"></textarea>' +
        "</div>";

      const ta = ctx.body.querySelector(".te-editor");
      const status = ctx.body.querySelector(".te-status");
      const pathEl = ctx.body.querySelector(".te-path");
      ta.value = text;
      ctx.setTitle(name);

      let timer = null;
      function save(silent) {
        if (!path) return saveAs();
        FS.writeFile(path, ta.value);
        status.textContent = "Saved";
        if (!silent) UI.toast("TextEdit", "Saved “" + name + "”.");
      }

      async function saveAs() {
        const suggested = name || "Untitled.txt";
        const input = await UI.prompt({
          title: "Save Document",
          message: "Save to Documents",
          value: suggested,
          okLabel: "Save"
        });
        if (!input) return;
        path = FS.join(FS.home + "/Documents", input);
        name = FS.basename(path);
        FS.writeFile(path, ta.value);
        pathEl.textContent = path;
        ctx.setTitle(name);
        status.textContent = "Saved";
        UI.toast("TextEdit", "Saved to Documents.");
      }

      ta.addEventListener("input", () => {
        status.textContent = "Edited";
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (path) {
            FS.writeFile(path, ta.value);
            status.textContent = "Saved";
          }
        }, 700);
      });

      ta.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
          e.preventDefault();
          save();
        }
      });

      ctx.body.querySelector("[data-save]").addEventListener("click", () => save());
      setTimeout(() => ta.focus(), 30);
    }
  };

  /* ============================================================
     Preview (images)
     ============================================================ */
  APPS.preview = {
    name: "Preview",
    icon: "preview",
    inDock: false,
    width: 700,
    height: 560,

    mount(ctx) {
      const photos = window.PHOTOS || [];
      const art = photos.length ? photos[Math.abs(ctx.props.art || 0) % photos.length] : null;
      const bg = art ? art.art : "linear-gradient(135deg,#444,#111)";
      ctx.setTitle(ctx.props.title || "Preview");
      ctx.body.innerHTML =
        '<div class="preview-app">' +
          '<div class="preview-stage"><div class="preview-art" style="background-image:' + bg + '"></div></div>' +
          '<div class="preview-bar">' + U.esc(ctx.props.title || (art && art.title) || "Image") + (ctx.props.subtitle ? " — " + U.esc(ctx.props.subtitle) : "") + "</div>" +
        "</div>";
    }
  };

  /* ============================================================
     Terminal
     ============================================================ */
  APPS.terminal = {
    name: "Terminal",
    icon: "terminal",
    inDock: true,
    order: 7,
    width: 720,
    height: 460,

    mount(ctx) {
      const { body, win } = ctx;
      let cwd = FS.home;
      let prevCwd = null;
      const history = [];
      let hIdx = 0;

      body.innerHTML =
        '<div class="terminal-app app-root">' +
          '<div class="terminal">' +
            '<div class="term-out"></div>' +
            '<div class="term-input-line">' +
              '<span class="term-prompt"></span>' +
              '<input class="term-input" spellcheck="false" autocomplete="off" aria-label="Terminal input" />' +
            "</div>" +
          "</div>" +
        "</div>";

      const term = body.querySelector(".terminal");
      const outEl = body.querySelector(".term-out");
      const promptEl = body.querySelector(".term-prompt");
      const input = body.querySelector(".term-input");

      ctx.setTitle("student — bash");

      const shortPath = () => (cwd === FS.home ? "~" : cwd.startsWith(FS.home + "/") ? "~" + cwd.slice(FS.home.length) : cwd);

      function promptHTML() {
        return '<span class="p-user">student@macbook</span> <span class="p-path">' + U.esc(shortPath()) + '</span> <span class="p-sign">%</span>';
      }

      function updatePrompt() {
        promptEl.innerHTML = promptHTML();
      }

      function scroll() {
        term.scrollTop = term.scrollHeight;
      }

      function add(html, cls) {
        const div = document.createElement("div");
        div.className = "term-line" + (cls ? " " + cls : "");
        div.innerHTML = html;
        outEl.appendChild(div);
        scroll();
      }

      function text(str, cls) {
        add(U.esc(str), cls);
      }

      function echo(line) {
        if (!line) return;
        const div = document.createElement("div");
        div.className = "term-line";
        div.innerHTML = '<span class="term-prompt">' + promptHTML() + "</span> " + U.esc(line);
        outEl.appendChild(div);
        scroll();
      }

      function resolvePath(target) {
        if (!target || target === "~") return FS.home;
        if (target === "/") return "/";
        if (target.startsWith("~")) return FS.normalize(FS.home + target.slice(1));
        if (target.startsWith("/")) return FS.normalize(target);
        return FS.normalize(cwd + "/" + target);
      }

      function tokenize(str) {
        const tokens = [];
        let cur = "";
        let quote = null;
        for (let i = 0; i < str.length; i++) {
          const ch = str[i];
          if (quote) {
            if (ch === quote) quote = null;
            else cur += ch;
          } else if (ch === '"' || ch === "'") {
            quote = ch;
          } else if (ch === " ") {
            if (cur) { tokens.push(cur); cur = ""; }
          } else {
            cur += ch;
          }
        }
        if (cur) tokens.push(cur);
        return tokens;
      }

      const commands = {
        help() {
          add('<span class="t-title">macOS Web Terminal — available commands</span>');
          add('<span class="t-ok">help</span>            show this list');
          add('<span class="t-ok">ls [-la] [dir]</span>   list directory contents');
          add('<span class="t-ok">cd [dir]</span>         change directory (try "cd -")');
          add('<span class="t-ok">pwd</span>              print working directory');
          add('<span class="t-ok">cat &lt;file&gt;</span>       print a text file');
          add('<span class="t-ok">mkdir &lt;name&gt;</span>     create a folder');
          add('<span class="t-ok">touch &lt;name&gt;</span>     create an empty file');
          add('<span class="t-ok">rm [-r] &lt;path&gt;</span>   remove a file or folder');
          add('<span class="t-ok">echo &lt;text&gt;</span>      print text');
          add('<span class="t-ok">open &lt;app|path&gt;</span>  open an app or folder');
          add('<span class="t-ok">apps</span>             list installed apps');
          add('<span class="t-ok">clear</span>            clear the screen');
          add('<span class="t-ok">date · whoami · uname -a · neofetch</span>');
          add('<span class="t-ok">say &lt;message&gt;</span>    send a notification');
          add('<span class="t-ok">sudo</span>             you know you want to');
          add('<span class="t-dim">Tip: ↑ / ↓ browses command history.</span>');
        },

        ls(args) {
          const target = args.find((a) => !a.startsWith("-"));
          const p = resolvePath(target);
          const node = FS.get(p);
          if (!node) return text("ls: " + (target || p) + ": No such file or directory", "t-err");
          if (node.type === "file") return text(node.name);
          const items = FS.listPaths(p);
          if (!items.length) return text("(empty directory)", "t-dim");
          const html = items
            .map(({ node: n }) => {
              if (n.type === "dir") return '<span class="t-dir">' + U.esc(n.name) + "/</span>";
              if (n.kind === "app") return '<span class="t-app">' + U.esc(n.name) + "</span>";
              if (n.kind === "image") return '<span class="t-dim">' + U.esc(n.name) + "</span>";
              return U.esc(n.name);
            })
            .join("    ");
          add(html);
        },

        cd(args) {
          let target = args[0] || "~";
          if (target === "-") {
            if (!prevCwd) return text("cd: OLDPWD not set", "t-err");
            target = prevCwd;
          }
          const p = resolvePath(target);
          const node = FS.get(p);
          if (!node) return text("cd: " + target + ": No such file or directory", "t-err");
          if (node.type !== "dir") return text("cd: " + target + ": Not a directory", "t-err");
          prevCwd = cwd;
          cwd = p;
          updatePrompt();
          ctx.setTitle(FS.basename(cwd) + " — bash");
        },

        pwd() { text(cwd); },

        cat(args) {
          if (!args.length) return text("usage: cat <file>", "t-dim");
          const p = resolvePath(args[0]);
          const node = FS.get(p);
          if (!node) return text("cat: " + args[0] + ": No such file or directory", "t-err");
          if (node.type === "dir") return text("cat: " + args[0] + ": Is a directory", "t-err");
          if (node.kind === "image") return text("cat: " + args[0] + ": Binary file (image)", "t-dim");
          text(node.content || "");
        },

        mkdir(args) {
          if (!args.length) return text("usage: mkdir <folder>", "t-dim");
          const p = resolvePath(args[0]);
          if (FS.exists(p)) return text("mkdir: " + args[0] + ": File exists", "t-err");
          FS.mkdir(p);
          text("created " + p, "t-ok");
        },

        touch(args) {
          if (!args.length) return text("usage: touch <file>", "t-dim");
          const p = resolvePath(args[0]);
          const existing = FS.get(p);
          if (existing) return text("touched " + p, "t-ok");
          FS.writeFile(p, "");
          text("created " + p, "t-ok");
        },

        rm(args) {
          const recursive = args.some((a) => a === "-r" || a === "-rf" || a === "-R");
          const target = args.find((a) => !a.startsWith("-"));
          if (!target) return text("usage: rm [-r] <path>", "t-dim");
          const p = resolvePath(target);
          const node = FS.get(p);
          if (!node) return text("rm: " + target + ": No such file or directory", "t-err");
          if (node.type === "dir" && !recursive) return text("rm: " + target + ": Is a directory (use -r)", "t-err");
          if (!FS.remove(p)) return text("rm: " + target + ": Operation not permitted", "t-err");
          text("removed " + p, "t-ok");
        },

        echo(args) { text(args.join(" ")); },

        open(args) {
          if (!args.length) return text("usage: open <app|path>", "t-dim");
          const target = args.join(" ");
          const key = target.toLowerCase();
          const appId = Object.keys(APPS).find(
            (id) => id === key || APPS[id].name.toLowerCase() === key || APPS[id].name.toLowerCase() === key.replace(" system settings", "s settings")
          );
          if (appId) {
            WM.open(appId);
            return text("opening " + APPS[appId].name + "…", "t-ok");
          }
          const p = resolvePath(target);
          if (FS.exists(p)) {
            const node = FS.get(p);
            if (node.type === "dir") WM.open("finder", { props: { path: p }, title: node.name });
            else if (node.kind === "app") WM.open(node.app);
            else WM.open("textedit", { props: { path: p }, title: node.name });
            return;
          }
          text("open: " + target + ": not found", "t-err");
        },

        apps() {
          const names = Object.keys(APPS)
            .filter((id) => APPS[id].inDock)
            .map((id) => APPS[id].name)
            .sort();
          add('<span class="t-title">Installed applications</span>');
          add(names.join("   "));
        },

        clear() {
          outEl.innerHTML = "";
        },

        date() { text(new Date().toString()); },

        whoami() { text("student"); },

        uname(args) {
          if (args.includes("-a")) text("Darwin macbook 24.0.0 Darwin Kernel Version 24.0.0: WebKit arm64");
          else text("Darwin");
        },

        neofetch() {
          const art = [
            "        .:'         ",
            "    __ :'__         ",
            " .'`  `-'  ``.      ",
            ":          .-'      ",
            " `-.-'.-'          ",
            "      `             "
          ];
          const info = [
            ['<span class="t-ok">student</span>@<span class="t-ok">macbook</span>', ""],
            ["-----------------", ""],
            ['<span class="t-dir">OS</span>: macOS Web 1.0', ""],
            ['<span class="t-dir">Host</span>: Your Browser', ""],
            ['<span class="t-dir">Kernel</span>: JavaScript', ""],
            ['<span class="t-dir">Shell</span>: bash 5.2', ""],
            ['<span class="t-dir">Resolution</span>: ' + window.innerWidth + "×" + window.innerHeight, ""],
            ['<span class="t-dir">DE</span>: Aqua (Web)', ""],
            ['<span class="t-dir">CPU</span>: Apple M-Web', ""],
            ['<span class="t-dir">Memory</span>: 64 GB', ""]
          ];
          const rows = Math.max(art.length, info.length);
          let html = "";
          for (let i = 0; i < rows; i++) {
            const a = (art[i] || "").padEnd(22, " ");
            const inf = info[i] ? info[i][0] : "";
            html += '<span style="color:#7ee787">' + U.esc(a) + "</span>" + inf + "\n";
          }
          add(html);
        },

        say(args) {
          const msg = args.join(" ");
          if (!msg) return text("usage: say <message>", "t-dim");
          UI.toast("Terminal", msg, { icon: "terminal" });
          text("spoken.", "t-ok");
        },

        history() {
          if (!history.length) return text("(no commands yet)", "t-dim");
          history.forEach((h, i) => add('<span class="t-dim">' + String(i + 1).padStart(3, " ") + "</span>  " + U.esc(h)));
        },

        sudo(args) {
          text("sudo: " + (args.join(" ") || "access denied") + ": this incident has been reported. 🚨", "t-err");
        },

        exit() {
          win.close();
        }
      };

      function run(raw) {
        const line = raw.trim();
        echo(line);
        input.value = "";
        if (!line) return;
        history.push(line);
        hIdx = history.length;
        const tokens = tokenize(line);
        const cmd = tokens[0];
        const args = tokens.slice(1);
        if (commands[cmd]) {
          try { commands[cmd](args); } catch (err) {
            text("bash: " + cmd + ": " + err.message, "t-err");
          }
        } else {
          add('<span class="t-err">bash: ' + U.esc(cmd) + ": command not found</span>" + '  <span class="t-dim">type "help" for a list</span>');
        }
        scroll();
      }

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          run(input.value);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (hIdx > 0) { hIdx--; input.value = history[hIdx]; }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (hIdx < history.length - 1) { hIdx++; input.value = history[hIdx]; }
          else { hIdx = history.length; input.value = ""; }
        } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
          e.preventDefault();
          outEl.innerHTML = "";
        }
      });

      term.addEventListener("click", () => input.focus());
      document.addEventListener("keydown", (e) => {
        if (!body.isConnected) return;
        if (WM.activeId === win.id && !e.target.closest("input, textarea")) input.focus();
      });

      updatePrompt();
      add('<span class="t-dim">Last login: ' + new Date().toLocaleString() + " on ttys000</span>");
      add('<span class="t-dim">Type <span class="t-ok">help</span> to see what this terminal can do.</span>');
      setTimeout(() => input.focus(), 60);
    }
  };

  /* ============================================================
     Calculator
     ============================================================ */
  APPS.calculator = {
    name: "Calculator",
    icon: "calculator",
    inDock: true,
    order: 9,
    width: 320,
    height: 470,

    mount(ctx) {
      const { body, win } = ctx;
      let current = "0";
      let acc = null;
      let op = null;
      let fresh = true;

      ctx.body.innerHTML =
        '<div class="calc-app app-root">' +
          '<div class="calc-display">0</div>' +
          '<div class="calc-keys"></div>' +
        "</div>";

      const display = ctx.body.querySelector(".calc-display");
      const keys = ctx.body.querySelector(".calc-keys");

      const layout = [
        ["AC", "fn"], ["±", "fn"], ["%", "fn"], ["÷", "op"],
        ["7", ""], ["8", ""], ["9", ""], ["×", "op"],
        ["4", ""], ["5", ""], ["6", ""], ["−", "op"],
        ["1", ""], ["2", ""], ["3", ""], ["+", "op"],
        ["0", "zero"], [".", ""], ["=", "op"]
      ];

      keys.innerHTML = layout
        .map(([label, cls]) => '<button class="calc-key ' + cls + '" data-key="' + label + '">' + label + "</button>")
        .join("");

      function format(n) {
        if (!isFinite(n)) return "Error";
        if (Number.isInteger(n)) return String(n);
        return String(parseFloat(n.toPrecision(12)));
      }

      function apply(a, b, operator) {
        switch (operator) {
          case "+": return a + b;
          case "−": return a - b;
          case "×": return a * b;
          case "÷": return b === 0 ? Infinity : a / b;
          default: return b;
        }
      }

      function render() {
        display.textContent = current;
        display.classList.toggle("small", current.length > 9);
        keys.querySelectorAll(".calc-key.op").forEach((b) => {
          b.classList.toggle("active", !!op && b.dataset.key === op && fresh);
        });
      }

      function press(key) {
        if (/^[0-9]$/.test(key)) {
          current = fresh || current === "0" || current === "Error" ? key : current + key;
          fresh = false;
        } else if (key === ".") {
          if (fresh || current === "Error") { current = "0."; fresh = false; }
          else if (!current.includes(".")) current += ".";
        } else if (key === "AC") {
          current = "0"; acc = null; op = null; fresh = true;
        } else if (key === "±") {
          current = current.startsWith("-") ? current.slice(1) : "-" + current;
        } else if (key === "%") {
          current = format(parseFloat(current) / 100);
        } else if (["+", "−", "×", "÷"].includes(key)) {
          if (op !== null && !fresh) {
            const result = apply(acc, parseFloat(current), op);
            current = format(result);
            acc = isFinite(result) ? result : 0;
          } else {
            acc = parseFloat(current);
          }
          op = key;
          fresh = true;
        } else if (key === "=") {
          if (op !== null) {
            const result = apply(acc, parseFloat(current), op);
            current = format(result);
            acc = null;
            op = null;
            fresh = true;
          }
        }
        render();
      }

      keys.addEventListener("click", (e) => {
        const btn = e.target.closest(".calc-key");
        if (btn) press(btn.dataset.key);
      });

      const onKey = (e) => {
        if (!body.isConnected) {
          document.removeEventListener("keydown", onKey);
          return;
        }
        if (WM.activeId !== win.id) return;
        if (e.target.closest("input, textarea")) return;
        const map = { "/": "÷", "*": "×", "-": "−", "+": "+", "=": "=", Enter: "=", Escape: "AC", "%": "%", ",": "." };
        let key = map[e.key] || e.key;
        if (key === "Backspace") {
          current = current.length > 1 ? current.slice(0, -1) : "0";
          render();
          e.preventDefault();
          return;
        }
        if (/^[0-9.]$/.test(key) || ["÷", "×", "−", "+", "=", "AC", "%", "±"].includes(key)) {
          e.preventDefault();
          press(key);
        }
      };
      document.addEventListener("keydown", onKey);

      render();
    }
  };

  /* ============================================================
     Notes
     ============================================================ */
  const NOTES_KEY = "macosweb.notes.v1";

  function loadNotes() {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (err) { /* ignore */ }
    const now = Date.now();
    return [
      {
        id: "n1",
        text:
          "Welcome to Notes\n\nThis note lives in localStorage, so it will still be here after a refresh.\n\n• Click + to create a note\n• Type to edit — notes save automatically\n• Use the search field to filter\n\nTry writing something.",
        updated: now
      },
      {
        id: "n2",
        text:
          "Design notes\n\nShadows are what make a window feel like it's floating.\n\n0 30px 70px rgba(0,0,0,.35)\n0 8px 22px rgba(0,0,0,.18)\n0 0 0 .5px rgba(0,0,0,.18)\n\nSmall details, large difference.",
        updated: now - 3600 * 1000
      }
    ];
  }

  function saveNotes(notes) {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch (err) { /* ignore */ }
  }

  APPS.notes = {
    name: "Notes",
    icon: "notes",
    inDock: true,
    order: 3,
    singleton: true,
    width: 780,
    height: 540,

    mount(ctx) {
      let notes = loadNotes();
      let activeId = notes[0].id;
      let filter = "";
      let saveTimer = null;

      function cloudSave(note) {
        if (!window.API || !note) return;
        API.notes.save(note).catch(() => {});
      }

      function cloudRemove(id) {
        if (!window.API) return;
        API.notes.remove(id).catch(() => {});
      }

      async function syncNotesFromCloud() {
        if (!window.API) return;
        try {
          const remote = await API.notes.list();
          if (!remote.length) {
            // Seed an empty database with the notes that already exist locally.
            notes.forEach((note) => cloudSave(note));
            return;
          }

          const byId = new Map(notes.map((note) => [note.id, note]));
          remote.forEach((row) => {
            const existing = byId.get(row.id);
            const candidate = {
              id: row.id,
              text: row.body || "",
              updated: Number(row.updated) || 0
            };
            if (!existing || candidate.updated > (existing.updated || 0)) {
              byId.set(row.id, candidate);
            }
          });

          notes = Array.from(byId.values());
          saveNotes(notes);
          activeId = notes.length
            ? notes.slice().sort((a, b) => b.updated - a.updated)[0].id
            : null;
          refresh();
        } catch (err) { /* offline: keep the local notes */ }
      }

      ctx.body.innerHTML =
        '<div class="notes-app">' +
          '<div class="notes-list">' +
            '<div class="notes-tools">' +
              '<button class="icon-btn" data-new title="New Note">' + uiIcon("plus") + "</button>" +
              '<input class="pill-input" data-search placeholder="Search" />' +
            "</div>" +
            '<div class="notes-items"></div>' +
          "</div>" +
          '<div class="notes-main">' +
            '<div class="notes-bar">' +
              '<span class="notes-status">2 notes</span>' +
              '<span class="notes-updated"></span>' +
              '<button class="icon-btn sm" data-del title="Delete Note">' + uiIcon("trash") + "</button>" +
            "</div>" +
            '<textarea class="notes-editor" placeholder="Start typing…" spellcheck="true"></textarea>' +
          "</div>" +
        "</div>";

      const itemsEl = ctx.body.querySelector(".notes-items");
      const editor = ctx.body.querySelector(".notes-editor");
      const statusEl = ctx.body.querySelector(".notes-status");
      const updatedEl = ctx.body.querySelector(".notes-updated");
      const search = ctx.body.querySelector("[data-search]");

      const titleOf = (n) => {
        const first = (n.text || "").split("\n").find((l) => l.trim());
        return (first || "New Note").slice(0, 60);
      };
      const previewOf = (n) => {
        const lines = (n.text || "").split("\n").filter((l) => l.trim());
        return lines.slice(1).join(" ").slice(0, 70) || "No additional text";
      };
      const dateOf = (n) => {
        const d = new Date(n.updated);
        const today = new Date();
        if (d.toDateString() === today.toDateString()) {
          return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        }
        return d.toLocaleDateString([], { month: "short", day: "numeric" });
      };

      function current() {
        return notes.find((n) => n.id === activeId) || null;
      }

      function renderList() {
        const q = filter.toLowerCase();
        const list = notes
          .filter((n) => !q || n.text.toLowerCase().includes(q))
          .sort((a, b) => b.updated - a.updated);
        if (!list.length) {
          itemsEl.innerHTML = '<div style="padding:18px 10px;font-size:11px;color:var(--text-faint)">No notes</div>';
        } else {
          itemsEl.innerHTML = list
            .map((n) =>
              '<div class="note-row' + (n.id === activeId ? " active" : "") + '" data-id="' + n.id + '">' +
                '<div class="n-title">' + U.esc(titleOf(n)) + "</div>" +
                '<div class="n-preview">' + U.esc(previewOf(n)) + "</div>" +
                '<div class="n-date">' + dateOf(n) + "</div>" +
              "</div>"
            )
            .join("");
        }
        statusEl.textContent = notes.length + " note" + (notes.length === 1 ? "" : "s");
      }

      function renderEditor() {
        const n = current();
        if (!n) {
          editor.value = "";
          editor.disabled = true;
          updatedEl.textContent = "";
          return;
        }
        editor.disabled = false;
        if (editor.value !== n.text) editor.value = n.text;
        updatedEl.textContent = "Edited " + dateOf(n);
      }

      function refresh() {
        renderList();
        renderEditor();
      }

      itemsEl.addEventListener("click", (e) => {
        const row = e.target.closest(".note-row");
        if (!row) return;
        activeId = row.dataset.id;
        refresh();
      });

      ctx.body.querySelector("[data-new]").addEventListener("click", () => {
        const note = { id: "n" + Date.now(), text: "", updated: Date.now() };
        notes.unshift(note);
        activeId = note.id;
        saveNotes(notes);
        cloudSave(note);
        filter = "";
        search.value = "";
        refresh();
        editor.focus();
      });

      ctx.body.querySelector("[data-del]").addEventListener("click", async () => {
        const n = current();
        if (!n) return;
        const ok = await UI.confirm({
          title: "Delete Note?",
          message: "“" + titleOf(n) + "” will be deleted. This cannot be undone.",
          okLabel: "Delete",
          danger: true
        });
        if (!ok) return;
        notes = notes.filter((x) => x.id !== n.id);
        saveNotes(notes);
        cloudRemove(n.id);
        activeId = notes.length ? notes[0].id : null;
        refresh();
        UI.toast("Notes", "Note deleted.");
      });

      editor.addEventListener("input", () => {
        const n = current();
        if (!n) return;
        n.text = editor.value;
        n.updated = Date.now();
        clearTimeout(saveTimer);
        updatedEl.textContent = "Saving…";
        saveTimer = setTimeout(() => {
          saveNotes(notes);
          cloudSave(n);
          renderList();
          updatedEl.textContent = "Edited " + dateOf(n);
        }, 450);
      });

      search.addEventListener("input", () => {
        filter = search.value;
        renderList();
      });

      refresh();
      if (!notes.length) {
        activeId = null;
        refresh();
      }
      syncNotesFromCloud();
    }
  };
})();
