import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const DATABASE_URL = process.env.TEST_DATABASE_URL;
if (!DATABASE_URL) throw new Error("TEST_DATABASE_URL yazın: testlər həmin bazanı sıfırlayır.");
process.env.DATABASE_URL = DATABASE_URL;

/** Əvvəlcə `npm run build`. Testlər production build üzərində işləyir. */
export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, locale: "az-AZ", trace: "on-first-retry" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testIgnore: /mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /mobile/ },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    port: PORT,
    env: {
      DATABASE_URL,
      APP_URL: `http://localhost:${PORT}`,
      UPLOAD_DIR: "./test-results/uploads",
      STORAGE_DRIVER: "local",
      SMTP_HOST: "",
    },
  },
});
