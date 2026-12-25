import { defineConfig } from "@playwright/test";

const port = 18765;
const baseURL = "http://127.0.0.1:" + port;

export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    browserName: "chromium",
    viewport: { width: 375, height: 553 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce"
  },
  webServer: {
    command: "python3 -m http.server " + port + " --bind 127.0.0.1 --directory worker/dist",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 10000
  }
});
