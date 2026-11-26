/* Creates the schema (if needed) and verifies the MySQL connection. */
import { loadEnv } from "../lib/env.js";

loadEnv();

const { dbConfigured, ensureSchema, getPool } = await import("../lib/db.js");

if (!dbConfigured()) {
  console.error(
    "MySQL is not configured.\n" +
    "Copy .env.example to .env and set MYSQL_URL, for example:\n" +
    "  MYSQL_URL=mysql://user:password@host:3306/database?ssl=true"
  );
  process.exit(1);
}

try {
  await ensureSchema();
  const pool = getPool();
  const [rows] = await pool.query("SELECT VERSION() AS version, DATABASE() AS db");
  console.log("Connected to MySQL " + rows[0].version + " (database: " + rows[0].db + ")");
  console.log("Schema is ready.");
  await pool.end();
} catch (err) {
  console.error("Database setup failed:", err.code || "", err.message || err);
  process.exit(1);
}
