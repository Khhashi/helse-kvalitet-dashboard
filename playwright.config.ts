import { defineConfig, devices } from "@playwright/test";

const port = 3100;

/** Kjører mot produksjonsbygget. Kjør `npm run build` først. */
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}`, trace: "on-first-retry" },
  projects: [
    { name: "stor skjerm", use: devices["Desktop Chrome"] },
    { name: "mobil", use: devices["Pixel 7"] },
  ],
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
