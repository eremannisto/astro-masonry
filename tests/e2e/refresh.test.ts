import { expect, test } from "@playwright/test"
import { arrangement, countLayouts, expectColumns, waitForReady } from "../lib/grid"

test.describe("Dynamic insertion", () => {
  test.use({ viewport: { width: 800, height: 600 } })

  test.beforeEach(async ({ page }) => {
    await page.goto("/dynamic")
    await waitForReady(page)
  })

  test("items added to a column stay after a change of the column count", async ({ page }) => {
    await page.locator("#add-card").click()

    // Below the breakpoint, the column count changes from 2 to 1 and the grid lays out again.
    await page.setViewportSize({ width: 400, height: 600 })
    await expectColumns(page, 1)
    expect(await arrangement(page)).toBe("dynamic-item-1")
  })

  test("masonry:refresh places the new items again", { tag: "@smoke" }, async ({ page }) => {
    await page.locator("#add-card").click()
    await page.locator("#add-card").click()
    expect(await arrangement(page)).toBe("dynamic-item-1,dynamic-item-2 | ")

    const layouts = await countLayouts(page.locator("[data-masonry]"))
    await page.evaluate(() => {
      document.querySelector("[data-masonry]")!.dispatchEvent(new CustomEvent("masonry:refresh"))
    })

    expect(await layouts()).toBe(1)
    expect(await arrangement(page)).toBe("dynamic-item-1 | dynamic-item-2")
  })
})

test.describe("Refresh", () => {
  test.use({ viewport: { width: 800, height: 600 } })

  test.beforeEach(async ({ page }) => {
    await page.goto("/refresh")
    await waitForReady(page)
  })

  test("a removed item does not come back after a refresh", async ({ page }) => {
    await page.evaluate(() => {
      document.querySelector("[data-testid='item-2']")!.remove()
      document.querySelector("[data-masonry]")!.dispatchEvent(new CustomEvent("masonry:refresh"))
    })

    expect(await arrangement(page)).toBe("item-1,item-4 | item-3")
  })

  test("detail.items sets the order and drops the other items", async ({ page }) => {
    await page.evaluate(() => {
      const ids = ["item-4", "item-3", "item-1"]
      const items = ids.map((id) => document.querySelector(`[data-testid='${id}']`)!)
      document
        .querySelector("[data-masonry]")!
        .dispatchEvent(new CustomEvent("masonry:refresh", { detail: { items } }))
    })

    expect(await arrangement(page)).toBe("item-4,item-1 | item-3")
    await expect(page.getByTestId("item-2")).not.toBeAttached()
  })

  test("in sequential mode, a refresh does not move items that are in place", async ({ page }) => {
    const moves = await page.evaluate(() => {
      let count = 0
      const observer = new MutationObserver((list) => {
        for (const mutation of list) {
          count += mutation.addedNodes.length + mutation.removedNodes.length
        }
      })
      for (const column of document.querySelectorAll("[data-masonry-column]")) {
        observer.observe(column, { childList: true })
      }
      document.querySelector("[data-masonry]")!.dispatchEvent(new CustomEvent("masonry:refresh"))
      count += observer
        .takeRecords()
        .reduce(
          (sum, mutation) => sum + mutation.addedNodes.length + mutation.removedNodes.length,
          0
        )
      observer.disconnect()
      return count
    })

    expect(moves).toBe(0)
  })

  test("a refresh keeps the scroll position of the page", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 150 })
    const scrolled = await page.evaluate(() => {
      scrollTo(0, document.documentElement.scrollHeight)
      return scrollY
    })
    expect(scrolled).toBeGreaterThan(0)

    await page.evaluate(() => {
      const ids = ["item-4", "item-3", "item-2", "item-1"]
      const items = ids.map((id) => document.querySelector(`[data-testid='${id}']`)!)
      document
        .querySelector("[data-masonry]")!
        .dispatchEvent(new CustomEvent("masonry:refresh", { detail: { items } }))
    })

    expect(await page.evaluate(() => scrollY)).toBe(scrolled)
  })
})
