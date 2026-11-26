import { HttpError, queryOf, sendJson, fail } from "../lib/http.js";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const TIMEOUT = 9000;

const NAMED = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–"
};

function decodeEntities(input) {
  return String(input).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code) => {
    if (code.charAt(0) === "#") {
      const hex = code.charAt(1).toLowerCase() === "x";
      const value = parseInt(hex ? code.slice(2) : code.slice(1), hex ? 16 : 10);
      return Number.isFinite(value) && value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : match;
    }
    const named = NAMED[code.toLowerCase()];
    return named === undefined ? match : named;
  });
}

function cleanText(input) {
  return decodeEntities(String(input).replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function realUrl(href) {
  let url;
  try {
    url = new URL(href, "https://duckduckgo.com");
  } catch (err) {
    return null;
  }

  const redirect = url.searchParams.get("uddg");
  if (redirect) {
    try { return new URL(redirect).href; } catch (err) { return null; }
  }
  if (/(^|\.)duckduckgo\.com$/i.test(url.hostname)) return null;
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return url.href;
}

async function duckduckgo(query) {
  const res = await fetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(query), {
    headers: {
      "user-agent": UA,
      "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "accept-language": "en-US,en;q=0.9"
    },
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT)
  });
  if (!res.ok) throw new Error("HTTP " + res.status);

  const html = await res.text();
  const snippets = [];
  const snippetRe = /<(?:a|div|span)\b[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|div|span)>/gi;
  let snippetMatch;
  while ((snippetMatch = snippetRe.exec(html))) snippets.push(cleanText(snippetMatch[1]));

  const results = [];
  const seen = new Set();
  const linkRe = /<a\b[^>]*class="[^"]*result__a[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = linkRe.exec(html))) {
    const hrefMatch = /href\s*=\s*"([^"]+)"/i.exec(match[0]);
    if (!hrefMatch) continue;

    const url = realUrl(decodeEntities(hrefMatch[1]));
    if (!url || seen.has(url)) continue;

    const title = cleanText(match[1]);
    if (!title) continue;

    seen.add(url);
    results.push({
      title,
      url,
      snippet: snippets[results.length] || "",
      source: "duckduckgo"
    });
    if (results.length >= 12) break;
  }
  return results;
}

async function wikipedia(query) {
  const endpoint =
    "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*" +
    "&generator=search&gsrsearch=" + encodeURIComponent(query) +
    "&gsrlimit=10&prop=extracts|pageimages&exintro=1&explaintext=1&exlimit=max" +
    "&piprop=thumbnail&pithumbsize=240";

  const res = await fetch(endpoint, {
    headers: { "user-agent": UA, "accept": "application/json" },
    signal: AbortSignal.timeout(TIMEOUT)
  });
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

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") {
      throw new HttpError(405, "method_not_allowed", "Use GET for search.");
    }

    const query = String(queryOf(req).get("q") || "").replace(/\s+/g, " ").trim();
    if (!query) throw new HttpError(400, "missing_query", "Provide a search query with ?q=...");
    if (query.length > 200) throw new HttpError(400, "query_too_long", "Search queries are limited to 200 characters.");

    let results = [];
    let source = "duckduckgo";

    try {
      results = await duckduckgo(query);
    } catch (err) {
      console.warn("[search] DuckDuckGo failed:", (err && err.message) || err);
    }

    if (!results.length) {
      source = "wikipedia";
      try {
        results = await wikipedia(query);
      } catch (err) {
        console.warn("[search] Wikipedia failed:", (err && err.message) || err);
        results = [];
      }
    }

    if (!results.length) {
      throw new HttpError(502, "search_unavailable", "No search provider could be reached. Try a direct website address.");
    }

    sendJson(
      res,
      200,
      { ok: true, query, source, results: results.slice(0, 12) },
      { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" }
    );
  } catch (err) {
    fail(res, err);
  }
}
