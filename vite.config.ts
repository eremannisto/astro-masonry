import { defineConfig } from "vite-plus"

export default defineConfig({
  fmt: {
    semi: false,
    printWidth: 100,
    trailingComma: "es5",
    sortImports: { newlinesBetween: false, partitionByNewline: true },
    astro: true,
    sortPackageJson: false,
    ignorePatterns: [".github", "**/*.md", "pnpm-lock.yaml", "tests/results", "playwright-report"],
  },
  lint: {
    plugins: ["eslint", "typescript", "unicorn", "oxc", "import", "promise", "jsdoc"],
    categories: {
      correctness: "error",
      suspicious: "error",
      perf: "error",
    },
    rules: {
      "id-length": ["error", { min: 2, exceptions: ["_", "x", "y"] }],
      "id-denylist": [
        "error",
        "arr",
        "btn",
        "cb",
        "ctx",
        "curr",
        "e",
        "el",
        "elem",
        "err",
        "ev",
        "evt",
        "idx",
        "len",
        "msg",
        "num",
        "obj",
        "opts",
        "prev",
        "str",
        "tmp",
        "val",
      ],
      "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
      "oxc/no-map-spread": "off",
      "unicorn/no-array-reverse": "off",
      "unicorn/no-array-sort": "off",
    },
    overrides: [
      {
        // The stability test changes the width one step after the other.
        files: ["tests/e2e/layout.test.ts"],
        rules: { "no-await-in-loop": "off" },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
})
