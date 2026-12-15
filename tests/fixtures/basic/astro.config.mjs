import { defineConfig } from "astro/config"

export default defineConfig({
  output: "static",
  vite: {
    optimizeDeps: {
      // The client router of the view transition pages. Without this list, a cold dev server
      // finds these modules late and reloads all open pages, so tests that run then fail.
      include: [
        "astro/virtual-modules/transitions-router.js",
        "astro/virtual-modules/transitions-types.js",
        "astro/virtual-modules/transitions-events.js",
        "astro/virtual-modules/transitions-swap-functions.js",
      ],
    },
  },
})
