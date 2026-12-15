import { describe, expect, it } from "vitest"
import { readPage, readStyles } from "../lib/fixture"

describe("Markup without JavaScript", () => {
  it("puts each item once in the slot and leaves the columns empty", async () => {
    const html = await readPage("/")

    expect(html.querySelectorAll("[data-testid^='item-']")).toHaveLength(16)
    expect(html.querySelectorAll("[data-masonry-slot] > [data-testid^='item-']")).toHaveLength(16)
    const columns = html.querySelectorAll("[data-masonry-column]")
    expect(columns.map((column) => column.childNodes.length)).toEqual([0, 0, 0])
  })

  it.each([
    {
      name: "shows the slot as one column",
      rule: /\[data-masonry-slot\][^{]*\{[^}]*flex-direction:\s*column/,
    },
    {
      name: "hides the grid until the first layout",
      rule: /\[data-masonry-grid\][^{]*\{[^}]*visibility:\s*hidden/,
    },
    {
      name: "hides the slot after the first layout",
      rule: /\[data-masonry-ready\][^{,]*\[data-masonry-slot\][^{]*\{[^}]*display:\s*none/,
    },
  ])("$name", async ({ rule }) => {
    expect(await readStyles("/")).toMatch(rule)
  })
})
