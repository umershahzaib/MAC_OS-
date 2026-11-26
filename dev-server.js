/* Local development server: static files + the same /api handlers used on
   Vercel. Run with `npm run dev` after `npm install`. */
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadEnv } from "./lib/env.js";

loadEnv();

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.env.PORT || 3000);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8"
};

function notFound(res) {
  res.statusCode = 404;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("Not found");
}

async function serveFile(file, req, res) {
  try {
    const body = await readFile(file);
    res.statusCode = 200;
    res.setHeader("Content-Type", MIME[extname(file).toLowerCase()] || "application/octet-stream");
    res.setHeader("Cache-Control", "no-cache");
    if (req.method === "HEAD") {
      res.end();
    } else {
      res.end(body);
    }
  } catch (err) {
    notFound(res);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
    const name = url.pathname.replace(/^\/api\/?/, "").replace(/\/+$/, "");
    if (!/^[a-z0-9_-]+$/i.test(name)) return notFound(res);

    try {
      const moduleUrl = pathToFileURL(join(root, "api", name + ".js")).href + "?t=" + Date.now();
      const mod = await import(moduleUrl);
      if (typeof mod.default !== "function") throw new Error("API route has no default export");
      await mod.default(req, res);
    } catch (err) {
      console.error("[dev]", err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ ok: false, error: "dev_server_error", message: "The local API route failed." }));
      }
    }
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch (err) {
    return notFound(res);
  }

  if (pathname === "/") pathname = "/index.html";

  const file = resolve(join(root, pathname));
  if (file !== root && !file.startsWith(root + sep)) return notFound(res);

  try {
    const info = await stat(file);
    if (info.isDirectory()) return serveFile(join(file, "index.html"), req, res);
    return serveFile(file, req, res);
  } catch (err) {
    return notFound(res);
  }
});

server.listen(port, () => {
  console.log("macOS Web running at http://localhost:" + port);
  console.log("API routes are served from ./api (MySQL is " + (process.env.MYSQL_URL || process.env.MYSQL_HOST ? "configured" : "not configured") + ").");
});
