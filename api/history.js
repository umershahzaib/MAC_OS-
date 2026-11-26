import { query, ensureUser, dbError } from "../lib/db.js";
import {
  HttpError,
  requireMethod,
  userIdOf,
  readJson,
  queryOf,
  sendJson,
  fail
} from "../lib/http.js";

function cleanUrl(value) {
  let url;
  try {
    url = new URL(String(value || "").trim());
  } catch (err) {
    throw new HttpError(400, "invalid_url", "That history URL is not valid.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new HttpError(400, "invalid_url", "History entries must use http:// or https://.");
  }
  if (url.href.length > 2048) {
    throw new HttpError(400, "url_too_long", "That history URL is too long.");
  }
  return url.href;
}

function cleanTitle(value, url) {
  let title = String(value || "").replace(/\s+/g, " ").trim();
  if (!title) {
    try { title = new URL(url).hostname.replace(/^www\./, ""); } catch (err) { title = url; }
  }
  return title.slice(0, 512);
}

function mapRow(row) {
  return {
    id: Number(row.id),
    url: row.url,
    title: row.title || "",
    visited: Number(row.visited_at)
  };
}

export default async function handler(req, res) {
  try {
    requireMethod(req, ["GET", "POST", "DELETE"]);
    const userId = userIdOf(req);

    if (req.method === "GET") {
      const rows = await query(
        "SELECT id, url, title, visited_at FROM history WHERE user_id = ? ORDER BY visited_at DESC, id DESC LIMIT ?",
        [userId, 120]
      );
      return sendJson(res, 200, { ok: true, history: rows.map(mapRow) });
    }

    if (req.method === "POST") {
      const body = await readJson(req);
      const url = cleanUrl(body.url);
      const title = cleanTitle(body.title, url);
      const visited = Number(body.visited) > 0 ? Number(body.visited) : Date.now();

      await ensureUser(userId);
      const result = await query(
        "INSERT INTO history (user_id, url, title, visited_at) VALUES (?, ?, ?, ?)",
        [userId, url, title, visited]
      );

      // Keep the table small without relying on subquery deletes (PlanetScale
      // and Vitess are happier with simple, indexed deletes).
      if (result && result.insertId && Number(result.insertId) % 25 === 0) {
        try {
          await query(
            "DELETE FROM history WHERE user_id = ? AND visited_at < ?",
            [userId, Date.now() - 90 * 24 * 60 * 60 * 1000]
          );
        } catch (err) {
          console.warn("[history] cleanup failed:", (err && err.code) || err);
        }
      }

      return sendJson(res, 200, { ok: true, id: Number(result.insertId) || null });
    }

    const params = queryOf(req);
    if (params.get("all") === "1" || params.get("all") === "true") {
      await query("DELETE FROM history WHERE user_id = ?", [userId]);
    } else {
      const id = Number(params.get("id") || 0);
      if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, "missing_id", "Provide an id, or all=1 to clear history.");
      }
      await query("DELETE FROM history WHERE user_id = ? AND id = ?", [userId, id]);
    }
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    fail(res, dbError(err));
  }
}
