/** Runs the site with the local emulator: `npm run dev:local`, or `node tests/run-local.mjs start` after a build. */
import { spawn } from "node:child_process";
const mode = process.argv[2] === "start" ? "start" : "dev";
const env = {
  ...process.env, SUPABASE_URL: "http://127.0.0.1:54321", SUPABASE_PUBLISHABLE_KEY: "local-publishable-key",
  SUPABASE_SECRET_KEY: "local-secret-key", LEAD_HASH_SECRET: "local-only-hash-secret-local-only-hash", SITE_URL: "http://localhost:3000",
};
const children = [
  spawn(process.execPath, ["tests/supabase-emulator.mjs"], { env, stdio: "inherit" }),
  spawn(process.execPath, ["node_modules/next/dist/bin/next", mode, "-p", "3000"], { env, stdio: "inherit" }),
];
const stop = () => children.forEach((c) => c.kill());
children.forEach((c) => c.on("exit", stop));
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
