// PM2 process config for a plain VPS deploy (no Docker) — run from the repo
// root on the server after `npm ci && npm run build` has been done in each
// of backend/, frontend/ and admin/:
//
//   pm2 start ecosystem.config.js
//   pm2 save
//   pm2 startup        (prints a command to run once, so PM2 survives a reboot)
//
// Each app still reads its own env file from its own directory (backend's
// dotenv/config loads backend/.env; Next.js reads frontend/.env.local and
// admin/.env.local at build time) — this file only tells PM2 how to run
// the three already-built apps and keep them alive.
module.exports = {
  apps: [
    {
      name: "montara-backend",
      cwd: "./backend",
      script: "src/server.js",
      env: { NODE_ENV: "production" },
    },
    {
      name: "montara-frontend",
      cwd: "./frontend",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      env: { NODE_ENV: "production" },
    },
    {
      name: "montara-admin",
      cwd: "./admin",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3002",
      env: { NODE_ENV: "production" },
    },
  ],
};
