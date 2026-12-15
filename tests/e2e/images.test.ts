import { expect, test } from "@playwright/test"
import { countLayouts, nextFrames, waitForReady } from "../lib/grid"

test.describe("Images", () => {
  test("the grid lays out again when the images load", async ({ page }) => {
    const { promise: held, resolve: release } = Promise.withResolvers<void>()
    await page.route(
      (url) => url.href.includes("image-1"),
      async (route) => {
        await held
        await route.continue()
      }
    )

    await page.goto("/images", { waitUntil: "domcontentloaded" })
    await waitForReady(page)
    const layouts = await countLayouts(page.locator("[data-masonry]"))
    await nextFrames(page)
    expect(await layouts()).toBe(0)

    release()
    await expect.poll(layouts).toBe(1)
  })

  test("a failed image load does not stop the layout", async ({ page }) => {
    await page.goto("/images")
    await waitForReady(page)
    await expect(
      page.locator("[data-masonry-column] [data-testid='item-img-broken']")
    ).toBeAttached()
  })
})
