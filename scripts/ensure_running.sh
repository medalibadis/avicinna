#!/usr/bin/env bash
# ==============================================================================
# AVICINNA Process Watchdog & Auto-Recovery Script
# Used by:
#   1. Hostinger reverse-proxy self-healing (public_html/index.php on 502)
#   2. Optional cron / systemd timer on VPS (* * * * * ensure_running.sh)
# Ensures Node 24 (`node:sqlite`), 2 GB heap limit, and PM2 auto-resurrection.
# ==============================================================================
set -euo pipefail

export PATH="/opt/alt/alt-nodejs24/root/usr/bin:$HOME/.local/bin:$HOME/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
APP_DIR="${APP_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
cd "$APP_DIR"

# Load .env.production safely without failing on missing file
if [ -f ".env.production" ]; then
  set -a
  # shellcheck disable=SC1091
  source ".env.production" || true
  set +a
fi

PORT="${PORT:-3000}"
DATA_DIR="${AVICINNA_DATA_DIR:-$APP_DIR/.avicinna-data}"
mkdir -p "$DATA_DIR"
LOG_FILE="$DATA_DIR/watchdog.log"
PRIMARY_IP="$(hostname -I 2>/dev/null | awk '{print $1}' || true)"
REASON="${1:-manual}"
STAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

is_healthy() {
  if curl -fsS --max-time 3 "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
    return 0
  fi
  if [ -n "${HEALTH_HOST:-}" ] && curl -fsS --max-time 3 "http://${HEALTH_HOST}:${PORT}/api/health" >/dev/null 2>&1; then
    return 0
  fi
  if [ -n "${PRIMARY_IP:-}" ] && curl -fsS --max-time 3 "http://${PRIMARY_IP}:${PORT}/api/health" >/dev/null 2>&1; then
    return 0
  fi
  if curl -fsS --max-time 3 "http://213.130.145.126:${PORT}/api/health" >/dev/null 2>&1; then
    return 0
  fi
  return 1
}

# Fast path: backend already responds cleanly
if is_healthy; then
  exit 0
fi

echo "[$STAMP] Health check failed ($REASON). Attempting Next.js / PM2 recovery..." >> "$LOG_FILE"

if [ -x "./node_modules/.bin/pm2" ]; then
  PM2="./node_modules/.bin/pm2"
elif command -v pm2 >/dev/null 2>&1; then
  PM2="$(command -v pm2)"
else
  echo "[$STAMP] ERROR: pm2 binary not found!" >> "$LOG_FILE"
  exit 1
fi

# Capture last error lines before restart for post-mortem audit
if [ -f "$HOME/.pm2/logs/avicinna-production-error-0.log" ]; then
  tail -n 20 "$HOME/.pm2/logs/avicinna-production-error-0.log" >> "$LOG_FILE" 2>/dev/null || true
elif [ -f "$HOME/.pm2/logs/avicinna-production-error.log" ]; then
  tail -n 20 "$HOME/.pm2/logs/avicinna-production-error.log" >> "$LOG_FILE" 2>/dev/null || true
fi

# Ensure standalone runtime has .env.production
if [ -f ".env.production" ] && [ -d ".next/standalone" ]; then
  cp -f ".env.production" ".next/standalone/.env.production" 2>/dev/null || true
fi

"$PM2" resurrect >> "$LOG_FILE" 2>&1 || true

# Verify whether resurrect restored health; otherwise start fresh from ecosystem.config.cjs
if ! is_healthy; then
  "$PM2" delete avicinna-production >> "$LOG_FILE" 2>&1 || true
  "$PM2" start ecosystem.config.cjs --update-env >> "$LOG_FILE" 2>&1
  "$PM2" save >> "$LOG_FILE" 2>&1 || true
fi

# Wait up to 12 seconds for Next.js HTTP server + SQLite initialization
RECOVERED=0
for _ in $(seq 1 24); do
  if is_healthy; then
    RECOVERED=1
    break
  fi
  sleep 0.5
done

if [ "$RECOVERED" -eq 1 ]; then
  echo "[$STAMP] Recovery SUCCEEDED (/api/health healthy on port $PORT)." >> "$LOG_FILE"
  MSG="[AVICINNA ALERT] Backend was unreachable ($REASON) at $STAMP and was automatically restarted via PM2 (Node $(node -v 2>/dev/null || echo unknown))."
else
  echo "[$STAMP] Recovery FAILED — backend did not answer within 12s." >> "$LOG_FILE"
  MSG="[AVICINNA CRITICAL] Backend down ($REASON) at $STAMP and auto-restart failed to pass /api/health."
fi

# Optional webhook / Telegram notification if configured in .env.production
if [ -n "${UPTIME_ALERT_WEBHOOK:-}" ]; then
  curl -fsS --max-time 4 -X POST "$UPTIME_ALERT_WEBHOOK" \
    -H "Content-Type: application/json" \
    -d "{\"text\":\"$MSG\",\"status\":$( [ "$RECOVERED" -eq 1 ] && echo '\"recovered\"' || echo '\"down\"' ),\"timestamp\":\"$STAMP\"}" >/dev/null 2>&1 || true
fi

if [ -n "${TELEGRAM_BOT_TOKEN:-}" ] && [ -n "${TELEGRAM_CHAT_ID:-}" ]; then
  curl -fsS --max-time 4 -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
    -d "chat_id=${TELEGRAM_CHAT_ID}" \
    --data-urlencode "text=${MSG}" >/dev/null 2>&1 || true
fi

[ "$RECOVERED" -eq 1 ]
