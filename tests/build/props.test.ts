import type { HTMLElement } from "node-html-parser"
import { describe, expect, it } from "vitest"
import { readPage } from "../lib/fixture"

/**
 * Returns the root element of the grid with the given label on a built page.
 *
 * @param page - The URL path of the page.
 * @param label - The `aria-label` of the grid.
 */
async function grid(page: string, label: string): Promise<HTMLElement> {
  const html = await readPage(page)
  const element = html.querySelector(`[data-masonry][aria-label="${label}"]`)
  if (!element) throw new Error(`The page ${page} has no grid with the label "${label}"`)
  return element
}

/**
 * Returns the number of column elements that the server rendered in a grid.
 */
function renderedColumns(root: HTMLElement): number {
  return root.querySelectorAll("[data-masonry-column]").length
}

describe("Root element props", () => {
  it("renders the class prop on the root element", async () => {
    const root = await grid("/auto-units", "Padded grid")
    expect(root.classList.contains("padded")).toBe(true)
  })

  it("renders the aria-label and the role props on the root element", async () => {
    const root = await grid("/", "Basic masonry grid")
    expect(root.getAttribute("role")).toBe("region")
  })

  it.each([
    {
      name: "a numeric gap as a length in px",
      page: "/auto-units",
      label: "Gap grid",
      gap: "16px",
    },
    { name: "a text gap as it is", page: "/", label: "Basic masonry grid", gap: "1rem" },
    {
      name: "a gap of 1rem without the gap prop",
      page: "/images",
      label: "Image masonry grid",
      gap: "1rem",
    },
  ])("renders $name", async ({ page, label, gap }) => {
    const root = await grid(page, label)
    expect(root.getAttribute("style")).toBe(`--masonry-gap: ${gap};`)
  })
})

describe("Column props", () => {
  it("renders one column element for each column", async () => {
    const root = await grid("/", "Basic masonry grid")
    expect(root.querySelector("[data-masonry-grid]")?.getAttribute("data-columns")).toBe("3")
    expect(renderedColumns(root)).toBe(3)
  })

  it("renders 12 column elements for autoColumns without columns", async () => {
    const root = await grid("/auto-maximum", "Narrow masonry grid")
    expect(root.querySelector("[data-masonry-grid]")?.hasAttribute("data-columns")).toBe(false)
    expect(renderedColumns(root)).toBe(12)
  })

  it("renders the columns prop as the maximum for autoColumns", async () => {
    const root = await grid("/auto-cap", "Capped fluid masonry grid")
    expect(root.querySelector("[data-masonry-grid]")?.getAttribute("data-columns")).toBe("3")
    expect(renderedColumns(root)).toBe(3)
  })

  it("renders enough column elements for the largest breakpoint", async () => {
    const root = await grid("/breakpoints", "Responsive masonry grid")
    const element = root.querySelector("[data-masonry-grid]")
    expect(JSON.parse(element?.getAttribute("data-breakpoints") ?? "")).toEqual({ 480: 2, 768: 3 })
    expect(renderedColumns(root)).toBe(3)
  })

  it.each([
    { name: "a numeric autoColumns as a width in px", label: "Gap grid", width: "250px" },
    { name: "a text autoColumns as it is", label: "Rem grid", width: "15rem" },
  ])("renders $name", async ({ label, width }) => {
    const root = await grid("/auto-units", label)
    expect(root.querySelector("[data-masonry-grid]")?.getAttribute("data-min-width")).toBe(width)
  })

  it("renders the sequential prop only when it is set", async () => {
    const sequential = await grid("/sequential", "Sequential masonry grid")
    const basic = await grid("/", "Basic masonry grid")
    expect(sequential.querySelector("[data-masonry-grid]")?.getAttribute("data-sequential")).toBe(
      "true"
    )
    expect(basic.querySelector("[data-masonry-grid]")?.hasAttribute("data-sequential")).toBe(false)
  })
})
