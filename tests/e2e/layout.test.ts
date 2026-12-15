import { expect, test } from "@playwright/test"
import { arrangement, countLayouts, expectColumns, nextFrames, waitForReady } from "../lib/grid"

test.describe("Rendering", () => {
  test("two grids on one page lay out their own items", async ({ page }) => {
    await page.goto("/multiple")
    await waitForReady(page, 2)

    const first = page.getByLabel("First masonry")
    const second = page.getByLabel("Second masonry")

    expect(await arrangement(first)).toBe(
      "m1-item-1,m1-item-4,m1-item-7 | m1-item-2,m1-item-3,m1-item-5,m1-item-6,m1-item-8"
    )
    expect(await arrangement(second)).toBe(
      "m2-item-1,m2-item-5,m2-item-7 | m2-item-2,m2-item-6,m2-item-8 | m2-item-3,m2-item-4,m2-item-9"
    )
  })

  test("slotted items appear in grid columns after the script starts", async ({ page }) => {
    await page.goto("/")
    await waitForReady(page)
    await expect(page.locator("[data-masonry-column] [data-testid='item-1']")).toBeVisible()
  })
})

test.describe("Layout", () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test("items are distributed into the correct number of columns", async ({ page }) => {
    await page.goto("/")
    await waitForReady(page)
    await expectColumns(page, 3)
  })

  test(
    "items are distributed by shortest column, not round-robin",
    { tag: "@smoke" },
    async ({ page }) => {
      await page.goto("/")
      await waitForReady(page)

      // Round-robin would start with "item-1,item-4,item-7".
      expect(await arrangement(page)).toBe(
        "item-1,item-6,item-9,item-12,item-16 | item-2,item-4,item-8,item-11,item-13 | item-3,item-5,item-7,item-10,item-14,item-15"
      )
    }
  )
})

test.describe("Sequential", () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test.beforeEach(async ({ page }) => {
    await page.goto("/sequential")
    await waitForReady(page)
  })

  test("sequential puts the items left to right, top to bottom", async ({ page }) => {
    expect(await arrangement(page)).toBe(
      "item-1,item-4,item-7 | item-2,item-5,item-8 | item-3,item-6,item-9"
    )
  })
})

test.describe("Stability", () => {
  test.use({ viewport: { width: 1000, height: 800 } })

  test("equal-height items keep their columns on small width changes", async ({ page }) => {
    await page.goto("/stability")
    await waitForReady(page)
    const initial = await arrangement(page)

    for (let width = 999; width >= 980; width--) {
      await page.setViewportSize({ width, height: 800 })
      await nextFrames(page)
      expect(await arrangement(page)).toBe(initial)
    }
  })

  test("a new layout measures the items again", async ({ page }) => {
    await page.goto("/relayout")
    await waitForReady(page)
    const expected = "item-1 | item-2,item-3,item-4"
    expect(await arrangement(page)).toBe(expected)

    // The slot is hidden after the first layout. Items measured in a hidden slot get a
    // height of 0, and the grid would then alternate the columns.
    const layouts = await countLayouts(page.locator("[data-masonry]"))
    await page.setViewportSize({ width: 700, height: 800 })
    await expect.poll(layouts).toBeGreaterThanOrEqual(1)
    expect(await arrangement(page)).toBe(expected)
  })

  test("a change of height in a padded root does not start a new layout", async ({ page }) => {
    await page.goto("/stability")
    await waitForReady(page)
    const layouts = await countLayouts(page.locator("[data-masonry]"))

    // The same change as an edit in DevTools that makes the first item taller.
    await page.evaluate(() => {
      const item = document.querySelector<HTMLElement>("[data-testid='item-1']")!
      item.style.aspectRatio = "auto"
      item.style.height = "600px"
    })
    await nextFrames(page)

    expect(await layouts()).toBe(0)
  })
})
