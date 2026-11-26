/* Minimal .env loader for local development.
   On Vercel the variables are injected by the platform, so this is a no-op there. */
import { readFileSync } from "node:fs";

export function loadEnv(file = ".env") {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (err) {
    return;
  }

  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    const key = match[1];
    if (process.env[key] !== undefined) continue;

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value.replace(/\\n/g, "\n");
  }
}
