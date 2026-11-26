/* Shared HTTP helpers. The handlers use plain Node request/response objects,
   which works both on Vercel and in the local dev server. */

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message || code);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

export function queryOf(req) {
  return new URL(req.url || "/", "http://localhost").searchParams;
}

export function header(req, name) {
  return req.headers ? req.headers[String(name).toLowerCase()] : undefined;
}

export function requireMethod(req, methods) {
  const allowed = Array.isArray(methods) ? methods : [methods];
  if (!allowed.includes(req.method)) {
    throw new HttpError(405, "method_not_allowed", "Use " + allowed.join(", ") + " for this endpoint.");
  }
}

export function sendJson(res, status, payload, headers) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (headers) {
    for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  }
  res.end(body);
}

export function sendHtml(res, status, html) {
  res.statusCode = status;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.end(html);
}

export function sendText(res, status, text, contentType) {
  res.statusCode = status;
  res.setHeader("Content-Type", contentType || "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(text);
}

export async function readRawBody(req, limit = 2 * 1024 * 1024) {
  // Vercel may have parsed the body already.
  if (req.body !== undefined && req.body !== null) {
    if (Buffer.isBuffer(req.body)) return req.body;
    if (typeof req.body === "string") return Buffer.from(req.body);

    const contentType = String(header(req, "content-type") || "");
    if (contentType.includes("application/x-www-form-urlencoded")) {
      return Buffer.from(new URLSearchParams(req.body).toString());
    }
    return Buffer.from(JSON.stringify(req.body));
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) {
      throw new HttpError(413, "payload_too_large", "The request body is too large.");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function readJson(req, limit = 1 * 1024 * 1024) {
  const raw = await readRawBody(req, limit);
  if (!raw.length) return {};
  try {
    const value = JSON.parse(raw.toString("utf8"));
    return value && typeof value === "object" ? value : {};
  } catch (err) {
    throw new HttpError(400, "invalid_json", "The request body is not valid JSON.");
  }
}

export function userIdOf(req) {
  const raw = header(req, "x-macosweb-user") || queryOf(req).get("uid") || "";
  const id = String(raw).trim();
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
    throw new HttpError(401, "missing_user", "A valid client id is required.");
  }
  return id;
}

export function fail(res, err) {
  if (res.headersSent) {
    try { res.end(); } catch (e) { /* ignore */ }
    return;
  }

  const isHttp = err instanceof HttpError;
  if (!isHttp) console.error("[api]", (err && err.stack) || err);

  sendJson(res, isHttp ? err.status : 500, {
    ok: false,
    error: isHttp ? err.code : "internal_error",
    message: isHttp ? err.message : "Something went wrong."
  });
}
