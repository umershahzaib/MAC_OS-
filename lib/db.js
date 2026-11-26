/* MySQL access layer.
   The schema is created automatically on first use (CREATE TABLE IF NOT
   EXISTS), so a fresh database works without a manual migration step.
   Foreign keys are intentionally avoided for PlanetScale / Vitess compatibility. */
import crypto from "node:crypto";
import mysql from "mysql2/promise";
import { HttpError } from "./http.js";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS bookmarks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id VARCHAR(64) NOT NULL,
    url VARCHAR(2048) NOT NULL,
    url_hash CHAR(64) NOT NULL,
    title VARCHAR(512) NOT NULL DEFAULT '',
    created_at BIGINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uniq_bookmark (user_id, url_hash),
    KEY idx_bookmark_user (user_id, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id VARCHAR(64) NOT NULL,
    url VARCHAR(2048) NOT NULL,
    title VARCHAR(512) NOT NULL DEFAULT '',
    visited_at BIGINT NOT NULL,
    PRIMARY KEY (id),
    KEY idx_history_user (user_id, visited_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS notes (
    id VARCHAR(64) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    body MEDIUMTEXT NOT NULL,
    updated_at BIGINT NOT NULL,
    PRIMARY KEY (user_id, id),
    KEY idx_notes_user (user_id, updated_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

let pool = null;
let schemaPromise = null;

export function dbConfigured() {
  return Boolean(
    process.env.MYSQL_URL ||
    process.env.DATABASE_URL ||
    process.env.MYSQL_HOST
  );
}

export function hashUrl(url) {
  return crypto.createHash("sha256").update(String(url)).digest("hex");
}

function parseSsl(value) {
  const mode = String(value || "").toLowerCase();
  if (mode === "false" || mode === "0" || mode === "off" || mode === "disabled") return null;
  if (mode === "no-verify" || mode === "skip-verify" || mode === "insecure") {
    return { rejectUnauthorized: false };
  }
  if (mode === "true" || mode === "1" || mode === "on" || mode === "required") {
    return { rejectUnauthorized: true };
  }
  if (mode.startsWith("{")) {
    try { return JSON.parse(value); } catch (err) { /* fall through */ }
  }
  return { rejectUnauthorized: true };
}

function defaultSsl(host) {
  const ca = process.env.MYSQL_SSL_CA;
  if (ca) {
    return { ca: ca.replace(/\\n/g, "\n"), rejectUnauthorized: true };
  }

  const explicit = process.env.MYSQL_SSL;
  if (explicit !== undefined && explicit !== "") return parseSsl(explicit);

  const local = host === "localhost" || host === "127.0.0.1" || host === "::1";
  return local ? null : { rejectUnauthorized: true };
}

function buildConfig() {
  const uri = process.env.MYSQL_URL || process.env.DATABASE_URL;
  const config = {
    waitForConnections: true,
    connectionLimit: Math.max(1, Number(process.env.MYSQL_POOL || 3)),
    maxIdle: 2,
    idleTimeout: 60000,
    connectTimeout: 5000,
    queueLimit: 0,
    charset: "utf8mb4",
    timezone: "Z",
    supportBigNumbers: true,
    bigNumberStrings: false,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
  };

  let host = "localhost";
  let ssl = null;
  let sslSpecified = false;

  if (uri) {
    let parsed;
    try {
      parsed = new URL(uri);
    } catch (err) {
      throw new HttpError(500, "database_config", "MYSQL_URL is not a valid connection string.");
    }

    host = parsed.hostname;
    config.host = host;
    config.port = parsed.port ? Number(parsed.port) : 3306;
    config.user = decodeURIComponent(parsed.username);
    config.password = decodeURIComponent(parsed.password);
    config.database = decodeURIComponent(parsed.pathname.replace(/^\//, "")) || undefined;

    const sslParam = parsed.searchParams.get("ssl");
    if (sslParam !== null) {
      sslSpecified = true;
      ssl = parseSsl(sslParam);
    }
  } else {
    host = process.env.MYSQL_HOST || "localhost";
    config.host = host;
    config.port = Number(process.env.MYSQL_PORT || 3306);
    config.user = process.env.MYSQL_USER;
    config.password = process.env.MYSQL_PASSWORD;
    config.database = process.env.MYSQL_DATABASE;
  }

  if (!sslSpecified) ssl = defaultSsl(host);
  if (ssl) config.ssl = ssl;

  return config;
}

export function getPool() {
  if (!dbConfigured()) return null;
  if (!pool) pool = mysql.createPool(buildConfig());
  return pool;
}

export async function ensureSchema() {
  const active = getPool();
  if (!active) {
    throw new HttpError(
      503,
      "database_not_configured",
      "MySQL is not configured. Set MYSQL_URL (or MYSQL_HOST/MYSQL_USER/MYSQL_PASSWORD/MYSQL_DATABASE)."
    );
  }

  if (!schemaPromise) {
    schemaPromise = (async () => {
      for (const statement of SCHEMA) {
        await active.query(statement);
      }
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

export async function query(sql, params) {
  await ensureSchema();
  const [rows] = await pool.query(sql, params || []);
  return rows;
}

export async function ensureUser(userId) {
  await query(
    "INSERT IGNORE INTO users (id, created_at) VALUES (?, ?)",
    [userId, Date.now()]
  );
}

export function dbError(err) {
  if (err instanceof HttpError) return err;

  console.error("[db]", (err && err.code) || "", (err && err.message) || err);

  const code = err && err.code;
  if (
    code === "ER_NO_SUCH_TABLE" ||
    code === "ER_BAD_DB_ERROR" ||
    code === "ER_DBACCESS_DENIED_ERROR" ||
    code === "ER_TABLEACCESS_DENIED_ERROR" ||
    code === "ER_SPECIFIC_ACCESS_DENIED_ERROR"
  ) {
    return new HttpError(
      503,
      "database_schema_error",
      "The database schema is missing or the user cannot create tables. Run db/schema.sql in your MySQL console."
    );
  }

  if (
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "ETIMEDOUT" ||
    code === "EHOSTUNREACH" ||
    code === "ER_ACCESS_DENIED_ERROR" ||
    code === "HANDSHAKE_SSL_ERROR" ||
    code === "ER_NOT_SUPPORTED_AUTH_MODE"
  ) {
    return new HttpError(503, "database_unavailable", "The database is not reachable. Check the connection settings.");
  }

  return new HttpError(500, "database_error", "The database query failed.");
}
