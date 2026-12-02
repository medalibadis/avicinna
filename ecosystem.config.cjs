const fs = require('fs');
const path = require('path');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const loaded = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) loaded[key] = value;
  }
  return loaded;
}

const prodEnv = loadEnvFile(path.join(__dirname, '.env.production'));
const hostingerNode24 = '/opt/alt/alt-nodejs24/root/usr/bin/node';
const nodeInterpreter = fs.existsSync(hostingerNode24) ? hostingerNode24 : 'node';

module.exports = {
  apps: [
    {
      name: 'avicinna-production',
      script: '.next/standalone/server.js',
      interpreter: nodeInterpreter,
      // Single-instance fork mode ensures exclusive atomic SQLite WAL writes on
      // $AVICINNA_DATA_DIR/avicinna.db and consistent in-memory rate-limit state.
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      autorestart: true,
      max_restarts: 20,
      min_uptime: '10s',
      restart_delay: 3000,
      exp_backoff_restart_delay: 500,
      kill_timeout: 5000,
      node_args: '--max-old-space-size=2048',
      max_memory_restart: '1850M',
      env: {
        ...prodEnv,
        NODE_ENV: 'production',
        PORT: Number(prodEnv.PORT) || 3000,
        HOSTNAME: prodEnv.HOSTNAME || '0.0.0.0',
        UV_THREADPOOL_SIZE: '2',
      },
    },
  ],
};
