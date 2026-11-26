/* Server-side web proxy for the Safari app.
   Fetches a page, removes frame-blocking headers/meta tags, injects a <base>
   tag so assets resolve against the original site, and injects a tiny script
   that routes link clicks back to the parent window. */
import {
  HttpError,
  queryOf,
  sendJson,
  sendHtml,
  fail,
  readRawBody
} from "../lib/http.js";
import { assertPublicUrl } from "../lib/ssrf.js";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const MAX_HTML = 4 * 1024 * 1024;
const MAX_BINARY = 4 * 1024 * 1024;
const TOTAL_BUDGET = 22000;
const SANDBOX_CSP = "sandbox allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads";

const CLIENT_SCRIPT = `
(function () {
  function absolute(value) {
    try { return new URL(value, document.baseURI).href; } catch (err) { return null; }
  }
  function send(type, url) {
    try { parent.postMessage({ __macosweb: type, url: url }, "*"); } catch (err) {}
  }
  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0) return;
    var el = event.target;
    while (el && el.nodeName !== "A") el = el.parentElement;
    if (!el) return;
    var raw = el.getAttribute("href");
    if (!raw || raw.charAt(0) === "#" || /^(javascript|mailto|tel|data|blob):/i.test(raw)) return;
    var url = absolute(raw);
    if (!url || !/^https?:/i.test(url)) return;
    if (el.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey) {
      event.preventDefault();
      send("open", url);
      return;
    }
    event.preventDefault();
    send("navigate", url);
  }, true);
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || String(form.method).toLowerCase() !== "get") return;
    event.preventDefault();
    var url;
    try { url = new URL(form.getAttribute("action") || document.baseURI, document.baseURI); } catch (err) { return; }
    try {
      new FormData(form).forEach(function (value, key) {
        if (typeof value === "string") url.searchParams.set(key, value);
      });
    } catch (err) {}
    send("navigate", url.href);
  }, true);
  window.open = function (url) {
    if (url) {
      var target = absolute(String(url));
      if (target) send("open", target);
    }
    return { focus: function () {}, close: function () {}, closed: true };
  };
  function report() {
    try { parent.postMessage({ __macosweb: "title", title: document.title }, "*"); } catch (err) {}
  }
  report();
  setTimeout(report, 700);
  window.addEventListener("load", report);
})();
`;

function decodeText(buffer, contentType) {
  const match = /charset\s*=\s*["']?([^;"'\s]+)/i.exec(contentType || "");
  try {
    return new TextDecoder(match ? match[1] : "utf-8").decode(buffer);
  } catch (err) {
    return buffer.toString("utf8");
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wantsJson(req) {
  if (queryOf(req).get("format") === "json") return true;
  return String(req.headers.accept || "").includes("application/json");
}

function errorPage(err, target) {
  const status = err instanceof HttpError ? err.status : 502;
  const title = err && err.code ? String(err.code).replace(/_/g, " ") : "Proxy error";
  const message = (err && err.message) || "That page could not be loaded.";
  const direct = target && /^https?:\/\//i.test(target)
    ? '<a class="direct" href="' + escapeHtml(target) + '" target="_blank" rel="noopener">Open the site directly ↗</a>'
    : "";

  return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>Can’t open this page</title><style>" +
    "html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;" +
    "background:#f5f5f7;color:#1d1d1f;font:14px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:24px}" +
    ".card{max-width:430px;text-align:center}.badge{display:inline-block;padding:3px 9px;border-radius:999px;" +
    "background:#e8e8ed;color:#6e6e73;font-size:11px;font-weight:600;letter-spacing:.04em}" +
    "h1{margin:14px 0 8px;font-size:22px;font-weight:600;text-transform:capitalize}p{margin:0 0 18px;color:#6e6e73}" +
    ".direct{display:inline-block;padding:8px 16px;border-radius:8px;background:#0a84ff;color:#fff;text-decoration:none;font-weight:500}" +
    ".hint{margin-top:18px;font-size:11.5px;color:#8e8e93}" +
    "@media (prefers-color-scheme:dark){body{background:#1c1c1e;color:#f5f5f7}.badge{background:#2c2c2e;color:#aeaeb2}" +
    "p{color:#aeaeb2}.hint{color:#8e8e93}}" +
    "</style></head><body><div class=\"card\"><span class=\"badge\">" + status + "</span>" +
    "<h1>" + escapeHtml(title) + "</h1><p>" + escapeHtml(message) + "</p>" + direct +
    '<p class="hint">Some sites block proxies, require a login, or depend on JavaScript that cannot run in this sandbox.</p>' +
    "</div></body></html>";
}

async function readLimited(response, limit) {
  if (!response.body) return Buffer.alloc(0);

  const declared = Number(response.headers.get("content-length") || 0);
  if (declared > limit) {
    try { await response.body.cancel(); } catch (err) { /* ignore */ }
    throw new HttpError(413, "upstream_too_large", "That page is too large to proxy.");
  }

  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      try { await reader.cancel(); } catch (err) { /* ignore */ }
      throw new HttpError(413, "upstream_too_large", "That page is too large to proxy.");
    }
    chunks.push(Buffer.from(value));
  }

  return Buffer.concat(chunks);
}

async function fetchFollowing(input, req, body) {
  let current = input;
  let method = req.method;
  let payload = body;
  const started = Date.now();

  for (let hop = 0; hop <= 5; hop++) {
    const url = await assertPublicUrl(current);
    const remaining = TOTAL_BUDGET - (Date.now() - started);
    if (remaining < 1000) {
      throw new HttpError(504, "upstream_timeout", "That page took too long to load.");
    }

    const headers = {
      "user-agent": UA,
      "accept": req.headers.accept || "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "accept-language": "en-US,en;q=0.9"
    };
    if (method === "POST") {
      headers["content-type"] = req.headers["content-type"] || "application/x-www-form-urlencoded";
    }

    let response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: method === "POST" ? payload : undefined,
        redirect: "manual",
        signal: AbortSignal.timeout(Math.min(15000, remaining))
      });
    } catch (err) {
      if (err && (err.name === "TimeoutError" || err.name === "AbortError")) {
        throw new HttpError(504, "upstream_timeout", "That page took too long to load.");
      }
      throw new HttpError(502, "upstream_error", "The site could not be reached.");
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (response.body) {
        try { await response.body.cancel(); } catch (err) { /* ignore */ }
      }
      if (!location) return { response, finalUrl: url.href };

      current = new URL(location, url).href;
      if (response.status === 303 || ((response.status === 301 || response.status === 302) && method === "POST")) {
        method = "GET";
        payload = undefined;
      }
      continue;
    }

    return { response, finalUrl: url.href };
  }

  throw new HttpError(508, "too_many_redirects", "That site redirected too many times.");
}

function rewriteAttr(html, tag, attr, base) {
  const re = new RegExp("(<" + tag + "\\b[^>]*?\\s" + attr + "\\s*=\\s*)([\"'])([^\"']*)\\2", "gi");
  return html.replace(re, (full, prefix, quote, value) => {
    const raw = value.trim();
    if (!raw || raw.charAt(0) === "#" || /^(javascript|mailto|tel|data|blob|about):/i.test(raw)) {
      return full;
    }
    let absolute;
    try {
      absolute = new URL(raw, base).href;
    } catch (err) {
      return full;
    }
    if (!/^https?:/i.test(absolute)) return full;
    return prefix + quote + "/api/proxy?url=" + encodeURIComponent(absolute) + quote;
  });
}

function rewriteHtml(html, finalUrl) {
  const base = new URL(".", finalUrl).href;

  html = html.replace(/<base\b[^>]*>/gi, "");
  html = html.replace(/<meta\b[^>]*http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/gi, "");

  // POST forms go back through the proxy. GET forms are handled by the
  // injected script, but this keeps the fallback working too.
  html = rewriteAttr(html, "form", "action", base);

  const baseTag = '<base href="' + escapeHtml(base) + '">';
  if (/<head\b[^>]*>/i.test(html)) {
    html = html.replace(/<head\b[^>]*>/i, (match) => match + baseTag);
  } else {
    html = baseTag + html;
  }

  const injection = '<script data-macosweb="1">' + CLIENT_SCRIPT + "</script>";
  if (/<\/body\s*>/i.test(html)) {
    html = html.replace(/<\/body\s*>/i, injection + "</body>");
  } else {
    html += injection;
  }

  return html;
}

export default async function handler(req, res) {
  let target = "";
  try {
    if (req.method !== "GET" && req.method !== "POST") {
      throw new HttpError(405, "method_not_allowed", "Use GET or POST for the proxy.");
    }

    target = String(queryOf(req).get("url") || "").trim();
    if (!target) throw new HttpError(400, "missing_url", "Provide a URL with ?url=...");

    let body;
    if (req.method === "POST") {
      body = await readRawBody(req, 2 * 1024 * 1024);
    }

    const { response, finalUrl } = await fetchFollowing(target, req, body);
    const contentType = String(response.headers.get("content-type") || "").toLowerCase();

    if (response.status === 204 || response.status === 304) {
      res.statusCode = response.status;
      res.end();
      return;
    }

    if (contentType.includes("text/html") || contentType.includes("application/xhtml+xml")) {
      const raw = await readLimited(response, MAX_HTML);
      const html = rewriteHtml(decodeText(raw, contentType), finalUrl);
      res.setHeader("Content-Security-Policy", SANDBOX_CSP);
      sendHtml(res, response.status, html);
      return;
    }

    if (contentType.startsWith("text/") || contentType.includes("javascript") || contentType.includes("json")) {
      const raw = await readLimited(response, MAX_BINARY);
      res.statusCode = response.status;
      res.setHeader("Content-Type", contentType || "text/plain; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=300");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.end(raw);
      return;
    }

    const raw = await readLimited(response, MAX_BINARY);
    res.statusCode = response.status;
    res.setHeader("Content-Type", contentType || "application/octet-stream");
    res.setHeader("Content-Disposition", "inline");
    res.setHeader("Cache-Control", "public, max-age=300");
    res.end(raw);
  } catch (err) {
    if (wantsJson(req)) {
      fail(res, err);
      return;
    }
    res.setHeader("Content-Security-Policy", SANDBOX_CSP);
    sendHtml(res, err instanceof HttpError ? err.status : 502, errorPage(err, target));
  }
}
