import { dbConfigured, ensureSchema } from "../lib/db.js";
import { requireMethod, sendJson, fail, userIdOf } from "../lib/http.js";

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export default async function handler(req, res) {
  try {
    requireMethod(req, ["GET"]);

    let user = null;
    try { user = userIdOf(req); } catch (err) { /* optional here */ }

    let database = "not_configured";
    let detail = null;

    if (dbConfigured()) {
      try {
        await withTimeout(ensureSchema(), 6000);
        database = "connected";
      } catch (err) {
        database = "error";
        detail = (err && err.code) || "timeout";
        console.error("[health] database check failed:", detail, (err && err.message) || err);
      }
    }

    sendJson(res, 200, {
      ok: true,
      database,
      detail,
      user,
      proxy: true,
      search: true,
      time: Date.now()
    });
  } catch (err) {
    fail(res, err);
  }
}
