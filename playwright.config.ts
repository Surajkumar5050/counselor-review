// The browser test. It clears its database, so it only ever runs on a throwaway one on this computer.
import { defineConfig, devices } from "@playwright/test";
import { isLocalDatabase } from "./lib/isLocalDatabase";

const localDatabase = "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"; // From "npm run test:db".
const database = process.env.TEST_DATABASE_URL ?? localDatabase;
if (!isLocalDatabase(database)) {
  throw new Error("This test clears its database, so it only runs on a local one. Check TEST_DATABASE_URL.");
}

const address = "http://localhost:3210";

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  workers: 1, // Both sizes share one database.
  forbidOnly: !!process.env.CI,
  use: { baseURL: address, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: devices["Pixel 7"] },
  ],
  webServer: {
    command: "npm run db:migrate && npm start -- --port 3210",
    url: `${address}/api/health`,
    reuseExistingServer: false, // One that is already running could be using the live database.
    // These win over .env, so the server never sees the live database or the AI key.
    env: { DATABASE_URL: database, DIRECT_URL: database, ANTHROPIC_API_KEY: "", CRON_SECRET: "only-for-tests" },
  },
});
