import { defineConfig } from "tsdown"

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm"],
  target: "esnext",
  fixedExtension: false,
  dts: true,
  clean: true,
  deps: {
    neverBundle: ["astro"],
  },
  publint: { level: "suggestion" },
  attw: { profile: "esm-only", level: "error", ignoreRules: ["internal-resolution-error"] },
})
