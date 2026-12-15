import { defineConfig, devices } from "@playwright/test"
import { fixture } from "./tests/lib/fixture"
import { freePort } from "./tests/lib/port"

const devPort = await freePort("MASONRY_DEV_PORT")
const previewPort = await freePort("MASONRY_PREVIEW_PORT")

// Astro 7 moves the server to the background when it finds an agent. Playwright then
// thinks that the server stopped.
const serverEnv = { ASTRO_DEV_BACKGROUND: "0", ASTRO_PREVIEW_BACKGROUND: "0" }

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./tests/results",
  globalSetup: "./tests/lib/setup.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    trace: "retain-on-failure",
  },
  projects: [
    {
      // All browser tests run on the production build, because users ship that bundle.
      name: "build",
      use: { baseURL: `http://localhost:${previewPort}` },
      webServer: {
        command: `pnpm astro preview --port ${previewPort}`,
        cwd: fixture,
        port: previewPort,
        env: serverEnv,
        reuseExistingServer: false,
      },
    },
    {
      // The dev server only serves the script in another way, so the smoke tests are enough.
      name: "dev",
      grep: /@smoke/,
      use: { baseURL: `http://localhost:${devPort}` },
      webServer: {
        command: `pnpm astro dev --port ${devPort}`,
        cwd: fixture,
        port: devPort,
        env: serverEnv,
        reuseExistingServer: false,
      },
    },
  ],
})
