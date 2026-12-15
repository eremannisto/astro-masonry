import { execFile } from "node:child_process"
import { join } from "node:path"
import { promisify } from "node:util"
import { describe, expect, it } from "vitest"
import { dist, root } from "../lib/fixture"

const run = promisify(execFile)

/** The browsers of the default Vite build target. */
const browsers = "chrome >= 107, edge >= 107, firefox >= 104, safari >= 16"

describe("Client JavaScript", () => {
  it("uses no API that is newer than the browsers of the Vite build target", async () => {
    const result = await run(join(root, "node_modules/.bin/es-check"), [
      "checkBrowser",
      join(dist, "**/_astro/**/*.js"),
      "--module",
      "--checkFeatures",
      "--browserslistQuery",
      browsers,
    ])
    expect(result.stderr).toBe("")
  })
})
