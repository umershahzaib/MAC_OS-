import { query, ensureUser, hashUrl, dbError } from "../lib/db.js";
import {
  HttpError,
  requireMethod,
  userIdOf,
  readJson,
  queryOf,
  sendJson,
  fail
} from "../lib/http.js";

const MAX_BOOKMARKS = 300;

function cleanUrl(value) {
  let url;
  try {
    url = new URL(String(value || "").trim());
  } catch (err) {
    throw new HttpError(400, "invalid_url", "That bookmark URL is not valid.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new HttpError(400, "invalid_url", "Bookmarks must use http:// or https://.");
  }
  if (url.href.length > 2048) {
    throw new HttpError(400, "url_too_long", "That bookmark URL is too long.");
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
    created: Number(row.created_at)
  };
}

export default async function handler(req, res) {
  try {
    requireMethod(req, ["GET", "POST", "DELETE"]);
    const userId = userIdOf(req);

    if (req.method === "GET") {
      const rows = await query(
        "SELECT id, url, title, created_at FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT ?",
        [userId, MAX_BOOKMARKS]
      );
      return sendJson(res, 200, { ok: true, bookmarks: rows.map(mapRow) });
    }

    if (req.method === "POST") {
      const body = await readJson(req);
      const url = cleanUrl(body.url);
      const title = cleanTitle(body.title, url);

      await ensureUser(userId);
      await query(
        "INSERT INTO bookmarks (user_id, url, url_hash, title, created_at) VALUES (?, ?, ?, ?, ?) " +
        "ON DUPLICATE KEY UPDATE title = VALUES(title)",
        [userId, url, hashUrl(url), title, Date.now()]
      );

      const rows = await query(
        "SELECT id, url, title, created_at FROM bookmarks WHERE user_id = ? AND url_hash = ? LIMIT 1",
        [userId, hashUrl(url)]
      );
      return sendJson(res, 200, { ok: true, bookmark: mapRow(rows[0]) });
    }

    const params = queryOf(req);
    const id = Number(params.get("id") || 0);
    if (Number.isInteger(id) && id > 0) {
      await query("DELETE FROM bookmarks WHERE user_id = ? AND id = ?", [userId, id]);
    } else {
      const url = cleanUrl(params.get("url"));
      await query("DELETE FROM bookmarks WHERE user_id = ? AND url_hash = ?", [userId, hashUrl(url)]);
    }
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    fail(res, dbError(err));
  }
}
