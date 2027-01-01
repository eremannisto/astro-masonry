import { execFileSync } from "node:child_process"
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

const root = resolve(import.meta.dirname, "../..")

type PackResult = { filename: string; files: { path: string }[] }

/**
 * Runs a command and returns its output. The command fails the test when it fails.
 */
function run(command: string, args: string[], cwd: string): string {
  return execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
}

describe("Packed package", () => {
  let project = ""
  let pack: PackResult

  beforeAll(async () => {
    project = await mkdtemp(join(tmpdir(), "astro-masonry-packed-"))
    pack = JSON.parse(run("pnpm", ["pack", "--json", "--pack-destination", project], root))

    const astro = JSON.parse(await readFile(join(root, "node_modules/astro/package.json"), "utf8"))
    await mkdir(join(project, "src/pages"), { recursive: true })
    await writeFile(
      join(project, "package.json"),
      JSON.stringify({
        name: "astro-masonry-packed",
        private: true,
        type: "module",
        dependencies: {
          "@mannisto/astro-masonry": `file:${pack.filename}`,
          astro: astro.version,
        },
      })
    )
    // A workspace file makes the project its own workspace root, outside the package workspace.
    await writeFile(
      join(project, "pnpm-workspace.yaml"),
      "allowBuilds:\n  esbuild: true\n  sharp: true\n"
    )
    await writeFile(
      join(project, "src/pages/index.astro"),
      [
        "---",
        'import { Masonry } from "@mannisto/astro-masonry/components"',
        "---",
        "",
        '<Masonry columns={3} aria-label="Packed grid">',
        "  <div>1</div>",
        "  <div>2</div>",
        "</Masonry>",
        "",
      ].join("\n")
    )
    await writeFile(
      join(project, "check.ts"),
      [
        'import type { Breakpoints, MasonryProps } from "@mannisto/astro-masonry"',
        "",
        "const breakpoints: Breakpoints = { 768: 2 }",
        'export const props: MasonryProps = { columns: 3, gap: "1rem", breakpoints }',
        "",
      ].join("\n")
    )
    await writeFile(
      join(project, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          module: "preserve",
          moduleResolution: "bundler",
          noEmit: true,
          skipLibCheck: true,
          types: [],
        },
        files: ["check.ts"],
      })
    )

    run("pnpm", ["install", "--prefer-offline", "--reporter=silent"], project)
  })

  afterAll(async () => {
    await rm(project, { recursive: true, force: true })
  })

  it("the tarball has only the files that the package needs", () => {
    const files = pack.files.map((file) => file.path).toSorted()
    expect(files).toEqual([
      "CHANGELOG.md",
      "LICENSE",
      "README.md",
      "dist/index.d.ts",
      "dist/index.js",
      "package.json",
      "src/components/Masonry.astro",
      "src/components/index.ts",
    ])
  })

  it("a project that installs the tarball builds and renders the grid", async () => {
    run("pnpm", ["exec", "astro", "build"], project)

    const html = await readFile(join(project, "dist/index.html"), "utf8")
    expect(html).toContain('aria-label="Packed grid"')
    expect(html.match(/<div data-masonry-column/g)).toHaveLength(3)

    const scripts = await readdir(join(project, "dist/_astro")).catch(() => [])
    const output = [
      html,
      ...(await Promise.all(
        scripts.map((file) => readFile(join(project, "dist/_astro", file), "utf8"))
      )),
    ]
    expect(output.some((text) => text.includes("masonry:refresh"))).toBe(true)
  })

  it("the exported types resolve from the tarball", () => {
    run(join(root, "node_modules/.bin/tsc"), ["-p", project], project)
  })
})
