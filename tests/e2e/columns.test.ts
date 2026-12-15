import { expect, test } from "@playwright/test"
import { expectColumns, waitForReady } from "../lib/grid"

test.describe("Responsive columns", () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test("autoColumns without columns shows a maximum of 12 columns", async ({ page }) => {
    await page.goto("/auto-maximum")
    await waitForReady(page)
    await expectColumns(page, 12)
  })

  test.describe("at 1024px", () => {
    test.use({ viewport: { width: 1024, height: 800 } })

    test("breakpoints change the column count on resize", async ({ page }) => {
      await page.goto("/breakpoints")
      await waitForReady(page)
      await expectColumns(page, 3)

      await page.setViewportSize({ width: 600, height: 800 })
      await expectColumns(page, 2)

      await page.setViewportSize({ width: 320, height: 800 })
      await expectColumns(page, 1)
    })

    test("autoColumns with breakpoints uses the breakpoint as the maximum", async ({ page }) => {
      await page.goto("/auto-breakpoints")
      await waitForReady(page)
      await expectColumns(page, 3)

      await page.setViewportSize({ width: 640, height: 800 })
      await expectColumns(page, 2)
    })
  })

  test.describe("at 900px", () => {
    test.use({ viewport: { width: 900, height: 800 } })

    test("autoColumns fits the column count to the grid width", async ({ page }) => {
      // The body margin makes the grid narrower than 900px, but 4 columns of 200px still fit.
      await page.goto("/min-width")
      await waitForReady(page)
      await expectColumns(page, 4)

      await page.setViewportSize({ width: 300, height: 800 })
      await expectColumns(page, 1)
    })

    test("autoColumns with columns uses columns as the maximum", async ({ page }) => {
      await page.goto("/auto-cap")
      await waitForReady(page)
      await expectColumns(page, 3)
    })
  })

  test.describe("at 100px", () => {
    test.use({ viewport: { width: 100, height: 800 } })

    test("autoColumns shows 1 column when no column fits", async ({ page }) => {
      await page.goto("/min-width")
      await waitForReady(page)
      await expectColumns(page, 1)
    })
  })

  // Without padding, gap or unit handling, these grids get 4, 4 and 12 columns.
  test.describe("autoColumns counts padding, gap and units", () => {
    for (const label of ["Padded grid", "Gap grid", "Rem grid"]) {
      test(label, async ({ page }) => {
        await page.goto("/auto-units")
        await waitForReady(page, 3)

        const grid = page.getByLabel(label)
        await expectColumns(page, 3, grid)
        const width = await grid
          .locator("[data-masonry-column]")
          .first()
          .evaluate((column) => column.getBoundingClientRect().width)
        expect(width).toBeGreaterThanOrEqual(240)
      })
    }
  })
})

test.describe("Hidden grid", () => {
  test.use({ viewport: { width: 800, height: 600 } })

  test("autoColumns in a hidden grid does not throw, and lays out when shown", async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))

    await page.goto("/auto-hidden")
    await waitForReady(page)

    await page.evaluate(() => {
      document.querySelector<HTMLElement>(".hidden-grid")!.hidden = false
    })

    await expect
      .poll(() =>
        page.evaluate(
          () =>
            Array.from(document.querySelectorAll<HTMLElement>("[data-masonry-column]")).filter(
              (column) => column.style.display !== "none" && column.children.length > 0
            ).length
        )
      )
      .toBe(3)
    expect(errors).toEqual([])
  })
})
