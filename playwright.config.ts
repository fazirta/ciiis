import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3100);
const LIVE_URL = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: LIVE_URL ? ["booth.spec.ts", "pages.spec.ts"] : "*.spec.ts",
  outputDir: "test-results",
  fullyParallel: true,
  timeout: 60_000,
  reporter: "list",
  use: {
    baseURL: LIVE_URL ?? `http://localhost:${PORT}`,
    locale: "id-ID",
    permissions: ["camera"],
    trace: "retain-on-failure",
    launchOptions: {
      args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    },
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 664 } } },
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 810 } } },
  ],
  webServer: LIVE_URL
    ? undefined
    : {
        command: `npm run build && npm run start -- -p ${PORT}`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: true,
        timeout: 180_000,
      },
});
