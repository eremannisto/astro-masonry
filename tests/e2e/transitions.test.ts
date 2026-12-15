import { expect, test } from "@playwright/test"
import { countLayouts, nextFrames, waitForReady } from "../lib/grid"

test.describe("View transitions", () => {
  test("the grid of the next page lays out after astro:page-load", async ({ page }) => {
    await page.goto("/transitions/")
    await waitForReady(page)

    await page.getByTestId("nav-to-b").click()
    await expect(page.locator("[data-masonry-column] [data-testid='tb-item-1']")).toBeAttached()
    await waitForReady(page)
  })

  test("a second astro:page-load does not start a grid again", async ({ page }) => {
    await page.goto("/transitions/")
    await waitForReady(page)
    const layouts = await countLayouts(page.locator("[data-masonry]"))

    await page.evaluate(() => document.dispatchEvent(new Event("astro:page-load")))
    await nextFrames(page)
    expect(await layouts()).toBe(0)

    await page.evaluate(() => {
      document.querySelector("[data-masonry]")!.dispatchEvent(new CustomEvent("masonry:refresh"))
    })
    expect(await layouts()).toBe(1)
  })

  test("a grid that waits for images does not start twice", async ({ page }) => {
    await page.addInitScript(() => {
      window.addEventListener(
        "DOMContentLoaded",
        () => {
          const root = document.querySelector<HTMLElement>("[data-masonry]")!
          root.dataset.readyBeforeRestart = root.dataset.masonryReady ?? "false"
          document.dispatchEvent(new Event("astro:page-load"))
        },
        { once: true }
      )
    })

    await page.goto("/images")
    await waitForReady(page)
    await expect(page.locator("[data-masonry]")).toHaveAttribute(
      "data-ready-before-restart",
      "false"
    )
    await expect
      .poll(() => page.evaluate(() => Array.from(document.images).every((image) => image.complete)))
      .toBe(true)
    await nextFrames(page)

    const layouts = await countLayouts(page.locator("[data-masonry]"))
    await page.evaluate(() => {
      document.querySelector("[data-masonry]")!.dispatchEvent(new CustomEvent("masonry:refresh"))
    })
    await nextFrames(page)

    expect(await layouts()).toBe(1)
  })

  test("the grid of the old page does not lay out after a navigation", async ({ page }) => {
    await page.goto("/transitions/")
    await waitForReady(page)
    const oldLayouts = await countLayouts(page.locator("[data-masonry]"))

    await page.getByTestId("nav-to-b").click()
    await expect(page.locator("[data-masonry-column] [data-testid='tb-item-1']")).toBeAttached()
    await page.setViewportSize({ width: 700, height: 800 })
    await nextFrames(page)

    expect(await oldLayouts()).toBe(0)
  })
})
