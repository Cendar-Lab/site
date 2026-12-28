import { defineConfig } from "@playwright/test";
import path from "node:path";
const port = process.env.CENDAR_TEST_PORT || "3260";
if (!/^\d+$/u.test(port) || Number(port) < 1024 || Number(port) > 65535) throw new Error("CENDAR_TEST_PORT must be a local unprivileged port");
const baseURL = `http://127.0.0.1:${port}`;
const databaseURL = process.env.CENDAR_TEST_DATABASE_URL || "";
if (databaseURL) {
  const url = new URL(databaseURL);
  if (url.hostname !== "127.0.0.1" || url.port !== "5468" || url.pathname !== "/cendar_test") throw new Error("E2E requires the isolated Cendar test database");
}
export default defineConfig({
  testDir: "./tests", workers: 1, fullyParallel: false,
  // The Playwright image brings its own Chromium; elsewhere, the installed Chrome.
  use: { baseURL, channel: process.env.PLAYWRIGHT_BROWSERS_PATH ? undefined : "chrome", headless: true, trace: "retain-on-failure" },
  webServer: {
    command: "bun --bun .next/standalone/server.js", url: baseURL, reuseExistingServer: false, timeout: 60000,
    env: { HOSTNAME: "127.0.0.1", PORT: port, SITE_URL: baseURL, LOCAL_PREVIEW: "true", LOCAL_DATA_DIR: path.join(process.cwd(), ".local-data/e2e"), DATABASE_URL: databaseURL,
      NEXT_TELEMETRY_DISABLED: "1" },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
