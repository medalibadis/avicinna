# AVICINNA — Technical Handover, Deployment & Operations Guide

## 1. Source Code & GitHub Ownership Transfer
- **Current Git Remote (`origin`):** `https://github.com/medalibadis/avicinna` (`main` branch).
- **Transfer to Avicinna Account (preserving full history):**
  - **Option A (GitHub Ownership Transfer):** Current owner (`medalibadis`) -> Repository *Settings* -> *Danger Zone* -> *Transfer ownership* -> target Avicinna GitHub organization/account.
  - **Option B (Mirror Push):**
    ```bash
    git clone --mirror https://github.com/medalibadis/avicinna.git
    cd avicinna.git
    git remote set-url origin https://github.com/<AVICINNA_ORG>/avicinna.git
    git push --mirror origin
    ```

---

## 2. Production Runtime, Memory & Auto-Restart Architecture
- **Node.js Runtime:** **Node.js 24** (`/opt/alt/alt-nodejs24/root/usr/bin/node` on Hostinger) — required for native built-in `node:sqlite` (`DatabaseSync`, zero C++ compilation needed).
- **Memory & Request Limits:**
  - `ecosystem.config.cjs` launches Next.js standalone with `--max-old-space-size=2048` (**2 GB Node heap**, `max_memory_restart: '1850M'`), `autorestart: true`, exponential backoff, and graceful `kill_timeout`.
  - `next.config.ts` sets `experimental.proxyClientMaxBodySize: '20mb'`, `experimental.serverActions.bodySizeLimit: '20mb'`, and `images.unoptimized: true` (serves static images directly without `/_next/image` loopback bottlenecks).
  - `public_html/index.php` reconstructs `multipart/form-data` payloads (`CURLFile` + nested form fields) up to **20 MB+** cleanly and waits up to 120s for uploads.
- **Process Auto-Restart & Self-Healing:**
  - `scripts/ensure_running.sh` checks `/api/health` (supporting both `127.0.0.1` and Hostinger container IP `213.130.145.126`), resurrects or restarts PM2 cleanly if down, logs tail errors to `$AVICINNA_DATA_DIR/watchdog.log`, and posts alerts to `UPTIME_ALERT_WEBHOOK` or Telegram (`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`) if configured.
  - On shared Hostinger environments (where `crontab` / `systemctl` may be disabled in the jail), `public_html/index.php` uses an atomic file lock (`restart.lock`) to invoke `scripts/ensure_running.sh` automatically on `502` / connection-refused errors and retries the request once recovered.
  - **External Uptime Monitor (Recommended):** Configure free HTTP monitoring (UptimeRobot or Better Stack) against `https://avicinna.com/api/health` every 5 minutes (keyword/status HTTP 200). This both emails your team immediately on downtime AND automatically wakes/recovers `index.php` after host reboots.

---

## 3. Database Scaling Architecture (SQLite Normalized Tables)
Built to scale smoothly to **2,500+ doctors**, articles, stories, and hospitals:
- **SQLite (`$AVICINNA_DATA_DIR/avicinna.db`):** Uses built-in `node:sqlite` in WAL mode with normalized relational tables (`doctors`, `hospitals`, `treatments`, `articles`, `patient_stories`, `redirects`, `social_videos`, `sections`, `settings`, `inquiries`, `users`, `activity_logs`, `media_items`, `translation_cache`) plus indexes on `hospital_id`, `specialty_slug`, `is_hidden`, and `slug`.
- **Automatic One-Time Migration:** On first boot with no `avicinna.db`, `src/lib/db.ts` backs up existing `store.json` to `store.json.pre-sqlite.bak` and imports every record atomically without data loss.
- **Paginated Single-Doctor API (`src/app/api/doctors/`):**
  - `GET /api/doctors?page=1&limit=24&hospital=...&specialty=...&search=...&visibility=visible|hidden|all&missingPhoto=1` returns paginated doctors, totals, and specialty/hospital facets.
  - `POST /api/doctors` saves a **single doctor** (or executes bulk actions `hide-missing-photo` / `bulk-visibility`).
  - `GET / PUT / PATCH / DELETE /api/doctors/[id]` reads, updates, or deletes a single doctor without rewriting the rest of the database.
- **Zero-Dump Public & Admin Pages:** Public pages and `/api/cms?lite=1` query only the slices they render instead of serializing thousands of doctor objects per request.

---

## 4. Exact Publish Steps (Zero Data Loss)
> Never run bare `git clean -fd` or overwrite `$AVICINNA_DATA_DIR` (`avicinna.db`, `store.json`, `medical-files/`, `media-uploads/`) or `.env.production`.

**Important Note for Hostinger Shared Cloud Hosting:**
`next build` (Turbopack / Webpack) spawns multi-process Rust/Jest workers during compilation, which can hit CloudLinux LVE `nproc`/`EAGAIN` limits if built directly on shared Hostinger. Build locally (or on a VPS / GitHub Actions runner) and deploy the compiled `.next/standalone` + `.next/static` bundle (or run `pack_and_deploy.py` from the workspace root):

1. Build & typecheck locally with Node 24:
   ```bash
   npx next typegen && npx tsc --noEmit --incremental false
   npm run build
   ```
2. Copy static assets & public files into `.next/standalone`:
   ```bash
   mkdir -p .next/standalone/.next
   cp -rf .next/static .next/standalone/.next/static
   cp -rf public .next/standalone/public
   ```
3. Upload `.next/standalone`, `.next/static`, `public`, and `scripts` to `/home/<user>/avicinna_app`, copy server `.env.production` into `.next/standalone/.env.production`, and sync static assets to Hostinger `public_html` (without deleting `.htaccess`, `index.php`, `.well-known`, or `uploads`):
   ```bash
   WEB_ROOT="/home/<user>/domains/avicinna.com/public_html"
   mkdir -p "$WEB_ROOT/_next/static"
   cp -rf .next/static/* "$WEB_ROOT/_next/static/"
   cp -rf public/* "$WEB_ROOT/"
   ```
4. Reload PM2 cleanly under Node 24 (`instances: 1`, `fork` mode):
   ```bash
   export PATH="/opt/alt/alt-nodejs24/root/usr/bin:$HOME/bin:$PATH"
   ./node_modules/.bin/pm2 reload ecosystem.config.cjs --update-env || ./node_modules/.bin/pm2 start ecosystem.config.cjs
   ./node_modules/.bin/pm2 save
   ```

---

## 5. SEO, Media & API Reference
- **Health Check:** `GET /api/health` -> returns `{ status: "ok", uptimeSeconds, nodeVersion, sqlite, counts, memory }` (HTTP 200 when SQLite is healthy, HTTP 503 otherwise).
- **SEO Routes:**
  - `/doctors` & `/[lang]/doctors` — full SSR pagination (`?page=&specialty=&hospital=&search=`). Hidden (`isHidden`) photo-less doctors are excluded from browsable listings while remaining searchable and indexed in `sitemap.xml`.
  - `/hospitals/[slug]` & `/[lang]/hospitals/[slug]` — lists hospital doctors grouped by specialty with links to both individual doctor profiles and dedicated `/hospitals/[slug]/[specialty]` landing pages.
  - `/patient-stories` & `/stories` (`/stories` and `/stories/[slug]` permanently redirect with 308 to `/patient-stories`...) — supports `sourceHospitalId`, `sourceLink`, `treatmentSlug`, and `doctorIds`.
  - `/sitemap.xml` — dynamically generated from SQLite across `ar`, `en`, `fr`, and `ru` with `lastmod` for all doctors (including hidden), hospitals, hospital-specialty pages, treatments, articles, stories, and core pages.
- **Media Uploads (`POST /api/media` & `POST /api/upload`):** Supports up to **20 MB** per file, stores SEO `alt`/`altAr`/`altEn`/`altFr`/`altRu` metadata in SQLite, and serves Media Library assets via `/api/media/file/<filename>`.
- **4-Language Support (`AR | FR | EN | RU`):** Full public routes (`/`, `/fr`, `/en`, `/ru`), `hreflang` alternates (`ar`, `fr`, `en`, `ru`, `x-default`), admin UI + forms, and `POST /api/translate` AI auto-translation all support Arabic, French, English, and Russian.

---

## 6. Automated Backups & Restore
`scripts/backup.sh` archives the entire `$AVICINNA_DATA_DIR` directory (including `avicinna.db`, `media-uploads/`, and `medical-files/`) and `.env.production`:
- **Manual UI Backups:** `/admin/settings` -> *Database & Sync* -> **Export JSON Backup** (calls `/api/cms?admin=true&full=true`); `/admin/inquiries` -> **Export CSV**.
- **Restore from Archive:**
  ```bash
  tar -xzf /home/<user>/avicinna_backups/avicinna-backup-YYYY-MM-DD_HH-MM-SS.tar.gz -C /tmp/avicinna_restore
  cp -a /tmp/avicinna_restore/data/. /home/<user>/avicinna_persistent_data/
  ./node_modules/.bin/pm2 restart avicinna-production
  ```

---

## 7. WordPress Status
The production Next.js site does **not** depend on WordPress (`https://cms.avicinna.com` is offline/unconfigured). Leave `WORDPRESS_URL` unset in `.env.production`.
