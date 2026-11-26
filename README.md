# macOS Web

A macOS-style desktop environment built with plain HTML, CSS and JavaScript — now with a real server-side web proxy for Safari and optional MySQL persistence for bookmarks, history and notes.

![stack](https://img.shields.io/badge/frontend-vanilla%20JS-0a84ff) ![stack](https://img.shields.io/badge/backend-Vercel%20Functions-000) ![stack](https://img.shields.io/badge/database-MySQL-00758f)

## What was added

- **Real internet in Safari.** `/api/proxy` fetches pages server-side, strips `X-Frame-Options` / CSP, rewrites forms and routes link clicks back through the proxy. Relative assets resolve against the original site with an injected `<base>` tag.
- **Web search.** `/api/search` tries DuckDuckGo HTML results and falls back to the Wikipedia API. The Safari start page also keeps its built-in Wikipedia search as a last resort.
- **MySQL persistence.** Bookmarks, browsing history and Notes are stored per browser profile. The API creates its tables automatically on first use.
- **Graceful offline mode.** If the API or MySQL is unavailable, everything still works from `localStorage`, so the static site can be hosted anywhere.
- **Vercel-ready.** Serverless routes in `api/`, a `vercel.json`, and a local dev server that mirrors the Vercel API.

## Project layout

```
index.html              desktop shell
css/                    desktop + app styles
js/                     window manager, apps, API client
api/proxy.js            server-side web proxy
api/search.js           DuckDuckGo + Wikipedia search
api/bookmarks.js        bookmark CRUD
api/history.js          history CRUD
api/notes.js            note CRUD
api/health.js           proxy + database status
lib/                    shared HTTP, MySQL, SSRF helpers
db/schema.sql           manual schema (also auto-created)
scripts/init-db.js      connection test + schema setup
dev-server.js           local static + API server
```

## Local development

Requirements: **Node.js 20+** and, optionally, a MySQL 8 / MariaDB database.

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
# edit .env with your MySQL connection string
npm run db:init           # optional: verify the connection and create tables
npm run dev
```

Open <http://localhost:3000>. Without MySQL the proxy still works and the apps fall back to browser storage.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `MYSQL_URL` | Full connection string, e.g. `mysql://user:pass@host:3306/db?ssl=true` |
| `MYSQL_HOST` / `MYSQL_PORT` / `MYSQL_USER` / `MYSQL_PASSWORD` / `MYSQL_DATABASE` | Used when `MYSQL_URL` is empty |
| `MYSQL_SSL` | `true` (verify), `no-verify`, or `false`. Remote hosts default to verification |
| `MYSQL_SSL_CA` | Optional PEM certificate; use `\n` for newlines in `.env` |
| `MYSQL_POOL` | Pool size per serverless instance (default `3`) |
| `PORT` | Local dev port (default `3000`) |

URL-encode special characters in the password (`@` → `%40`, `#` → `%23`, etc.).

## Deploy to Vercel

1. Push this folder to GitHub, GitLab or Bitbucket.
2. Import the repository at [vercel.com/new](https://vercel.com/new). Vercel detects the static site and the `api/` functions automatically — **no build command is needed**.
3. Add the MySQL environment variables under **Project → Settings → Environment Variables** (Production, Preview and Development).
4. Deploy. After changing environment variables, trigger a new deployment.

Or with the CLI:

```bash
npm i -g vercel
vercel
vercel --prod
```

### Important: Vercel does not host MySQL

Vercel Functions are stateless and cannot run a database server. Use a hosted MySQL-compatible service and point `MYSQL_URL` at it:

- **PlanetScale** (MySQL, generous free tier)
- **TiDB Cloud Serverless** (MySQL-compatible, free tier)
- **Aiven for MySQL**
- **Railway / Hostinger / any managed MySQL 8**

Example PlanetScale-style value:

```
MYSQL_URL=mysql://USER:PASSWORD@aws.connect.psdb.cloud/macos_web?ssl={"rejectUnauthorized":true}
```

If your provider uses a certificate that Node does not trust, either supply `MYSQL_SSL_CA` or set `MYSQL_SSL=no-verify` (less strict). The schema is created automatically; you can also run `db/schema.sql` manually if the database user cannot create tables.

## API routes

| Route | Methods | Description |
| --- | --- | --- |
| `/api/health` | `GET` | Proxy status, database status, client id |
| `/api/search?q=...` | `GET` | Web search results as JSON |
| `/api/proxy?url=...` | `GET`, `POST` | Fetch a page through the server |
| `/api/bookmarks` | `GET`, `POST`, `DELETE` | `{ url, title }`; delete with `?id=` or `?url=` |
| `/api/history` | `GET`, `POST`, `DELETE` | Delete with `?id=` or `?all=1` |
| `/api/notes` | `GET`, `POST`, `PUT`, `DELETE` | `{ id, body, updated }`; delete with `?id=` |

All data routes use an anonymous client id stored in `localStorage` and sent as the `x-macosweb-user` header. There is no login system — this is a personal demo, not multi-tenant auth.

## How the proxy works

1. The browser loads `/api/proxy?url=https%3A%2F%2Fexample.com`.
2. The function validates the URL (HTTP/HTTPS only, public IPs only), follows redirects manually and re-validates every hop.
3. HTML responses get:
   - a `<base href="...">` so relative images/CSS/JS load from the original site;
   - rewritten form actions;
   - an injected script that forwards link clicks, GET form submissions and `window.open` to the parent Safari window via `postMessage`.
4. The iframe is sandboxed **without** `allow-same-origin`, so proxied pages cannot read the desktop's DOM, `localStorage` or the API client id. Proxied HTML also carries a CSP `sandbox` header, so opening a `/api/proxy?url=...` link directly cannot run site code with the app's origin.

### Known limitations

- Sites that require login, cookies, or heavy client-side JavaScript (Google, YouTube, X, banking sites) usually will not work inside the proxy. Use **Open ↗** for those.
- Some providers block datacenter IPs (DuckDuckGo sometimes does); search then falls back to Wikipedia.
- The proxy is intentionally open. On a public deployment, add rate limiting (Vercel WAF, Upstash, or a reverse proxy) and watch bandwidth.
- SSRF protection blocks private IPs, localhost and cloud metadata endpoints, but DNS rebinding cannot be fully prevented in a serverless runtime.

## Notes about the database

- Tables: `users`, `bookmarks`, `history`, `notes`.
- Timestamps are stored as `BIGINT` milliseconds to avoid timezone issues.
- Bookmark uniqueness uses a SHA-256 `url_hash` instead of a prefix index, which keeps long URLs safe.
- Foreign keys are intentionally omitted for PlanetScale/Vitess compatibility.
- Notes merge local and remote copies by `updated` timestamp; local data wins only when it is newer.

## Credits

Original macOS Web desktop shell: plain HTML/CSS/JS, no frameworks. Proxy and MySQL layer added for deployment on Vercel.
