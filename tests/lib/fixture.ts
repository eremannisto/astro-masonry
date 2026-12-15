import { execFile } from "node:child_process"
import { readdir, readFile, stat, writeFile } from "node:fs/promises"
import { join, resolve } from "node:path"
import { promisify } from "node:util"
import { parse, type HTMLElement } from "node-html-parser"

const run = promisify(execFile)

/** The root folder of the package. */
export const root = resolve(import.meta.dirname, "../..")

/** The folder of the Astro site that the build and e2e tests use. */
export const fixture = join(root, "tests/fixtures/basic")

/** The build output of the fixture. */
export const dist = join(fixture, "dist")

/** The file that the fixture build writes last. It keeps the Astro version of the build. */
const stamp = join(dist, ".fixture-build.json")

/** The sources that change the fixture build. */
const sources = [
  join(root, "src"),
  join(fixture, "src"),
  join(fixture, "astro.config.mjs"),
  join(fixture, "package.json"),
]

/**
 * Returns the newest change time of a file or of the files in a folder.
 *
 * @param path - A file or a folder.
 */
async function newestChange(path: string): Promise<number> {
  const info = await stat(path)
  if (!info.isDirectory()) return info.mtimeMs

  const entries = await readdir(path, { recursive: true, withFileTypes: true })
  const times = await Promise.all(
    entries
      .filter((entry) => entry.isFile())
      .map(async (entry) => (await stat(join(entry.parentPath, entry.name))).mtimeMs)
  )
  return Math.max(info.mtimeMs, ...times)
}

/**
 * Returns the version of Astro that the fixture uses.
 */
async function astroVersion(): Promise<string> {
  const manifest = await readFile(join(fixture, "node_modules/astro/package.json"), "utf8")
  return JSON.parse(manifest).version
}

/**
 * Returns true when the fixture build is newer than its sources and used the same Astro version.
 */
async function isFresh(version: string): Promise<boolean> {
  const built = await stat(stamp).catch(() => undefined)
  if (!built) return false

  const recorded = JSON.parse(await readFile(stamp, "utf8")).astro
  if (recorded !== version) return false

  const changes = await Promise.all(sources.map(newestChange))
  return Math.max(...changes) < built.mtimeMs
}

/**
 * Builds the fixture with `astro build`. Skips the build when `dist` is newer than the sources.
 */
export async function buildFixture(): Promise<void> {
  const version = await astroVersion()
  if (await isFresh(version)) return

  await run(join(fixture, "node_modules/.bin/astro"), ["build", "--silent"], {
    cwd: fixture,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
  })
  await writeFile(stamp, JSON.stringify({ astro: version }))
}

/**
 * Returns the parsed HTML of a built page.
 *
 * @param page - The URL path of the page, for example "/" or "/auto-units".
 */
export async function readPage(page: string): Promise<HTMLElement> {
  return parse(await readFile(join(dist, page, "index.html"), "utf8"))
}

/**
 * Returns the built CSS of the fixture: the CSS files and the `<style>` elements of a page.
 *
 * @param page - The URL path of the page with the `<style>` elements.
 */
export async function readStyles(page: string): Promise<string> {
  const assets = join(dist, "_astro")
  const files = (await readdir(assets)).filter((file) => file.endsWith(".css"))
  const sheets = await Promise.all(files.map((file) => readFile(join(assets, file), "utf8")))
  const inline = (await readPage(page)).querySelectorAll("style").map((style) => style.text)
  return [...sheets, ...inline].join("\n")
}
