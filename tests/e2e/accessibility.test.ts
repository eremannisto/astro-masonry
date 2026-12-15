import { AxeBuilder } from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import { waitForReady } from "../lib/grid"

test.describe("Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await waitForReady(page)
  })

  test("the slot is not in the document after the layout", async ({ page }) => {
    await expect(page.locator("[data-masonry-slot]")).not.toBeAttached()
  })

  test("the grid moves the items and does not copy them", async ({ page }) => {
    await expect(page.getByTestId("link-1")).toHaveCount(1)
    await page.getByTestId("link-1").focus()
    await expect(page.getByTestId("link-1")).toBeFocused()
  })

  test("the grid has no WCAG violations that axe can find", async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .include("[data-masonry]")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()

    expect(results.violations).toEqual([])
  })
})
