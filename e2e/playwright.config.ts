import { defineConfig } from "@playwright/test";

export default defineConfig({
  testMatch: "*.spec.ts",
  outputDir: "results/artifacts",
  forbidOnly: true,
  retries: 0,
  timeout: 120_000,
  reporter: [["list"], ["html", { outputFolder: "results/report", open: "never" }]],
  use: { baseURL: process.env.APP_URL ?? "http://localhost:3000", trace: "retain-on-failure", locale: "en-US" },
});
