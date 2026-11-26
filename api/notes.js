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

const MAX_BODY = 200000;

function cleanId(value) {
  const id = String(value || "").trim();
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    throw new HttpError(400, "invalid_id", "Note ids may only contain letters, numbers, dashes and underscores.");
  }
  return id;
}

function cleanBody(value) {
  const body = String(value === undefined || value === null ? "" : value);
  if (body.length > MAX_BODY) {
    throw new HttpError(413, "note_too_large", "That note is too large (200,000 characters max).");
  }
  return body;
}

function mapRow(row) {
  return {
    id: row.id,
    body: row.body || "",
    updated: Number(row.updated_at)
  };
}

export default async function handler(req, res) {
  try {
    requireMethod(req, ["GET", "POST", "PUT", "DELETE"]);
    const userId = userIdOf(req);

    if (req.method === "GET") {
      const rows = await query(
        "SELECT id, body, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC LIMIT 500",
        [userId]
      );
      return sendJson(res, 200, { ok: true, notes: rows.map(mapRow) });
    }

    if (req.method === "POST" || req.method === "PUT") {
      const body = await readJson(req, 1024 * 1024);
      const id = cleanId(body.id);
      const text = cleanBody(body.body);
      const updated = Number(body.updated) > 0 ? Number(body.updated) : Date.now();

      await ensureUser(userId);
      await query(
        "INSERT INTO notes (id, user_id, body, updated_at) VALUES (?, ?, ?, ?) " +
        "ON DUPLICATE KEY UPDATE body = VALUES(body), updated_at = VALUES(updated_at)",
        [id, userId, text, updated]
      );
      return sendJson(res, 200, { ok: true, note: { id, body: text, updated } });
    }

    const id = cleanId(queryOf(req).get("id"));
    await query("DELETE FROM notes WHERE user_id = ? AND id = ?", [userId, id]);
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    fail(res, dbError(err));
  }
}
