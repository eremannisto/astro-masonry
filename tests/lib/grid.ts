import { expect, type Locator, type Page } from "@playwright/test"

const firstGrid = (page: Page) => page.locator("[data-masonry]").first()

/**
 * Waits until the given number of grids on the page finished their first layout.
 *
 * @param page - The page with the grids.
 * @param count - The number of grids on the page.
 */
export async function waitForReady(page: Page, count = 1): Promise<void> {
  await expect(page.locator("[data-masonry][data-masonry-ready]")).toHaveCount(count)
}

/**
 * Returns the number of visible columns in a grid.
 *
 * @param grid - The `[data-masonry]` element.
 */
export function columnCount(grid: Locator): Promise<number> {
  return grid.evaluate(
    (root) =>
      Array.from(root.querySelectorAll<HTMLElement>("[data-masonry-column]")).filter(
        (column) => column.style.display !== "none"
      ).length
  )
}

/**
 * Waits until a grid shows the given number of columns.
 *
 * @param page - The page with the grid.
 * @param count - The expected number of visible columns.
 * @param grid - The grid to check. The default is the first grid on the page.
 */
export async function expectColumns(
  page: Page,
  count: number,
  grid: Locator = firstGrid(page)
): Promise<void> {
  await expect.poll(() => columnCount(grid)).toBe(count)
}

/**
 * Returns the test IDs of the items in each visible column of a grid,
 * for example "item-1,item-3 | item-2,item-4".
 *
 * @param target - The page, for its first grid, or a `[data-masonry]` element.
 */
export function arrangement(target: Page | Locator): Promise<string> {
  const grid = "goto" in target ? firstGrid(target) : target
  return grid.evaluate((root) =>
    Array.from(root.querySelectorAll<HTMLElement>("[data-masonry-column]"))
      .filter((column) => column.style.display !== "none")
      .map((column) =>
        Array.from(column.children)
          .map((item) => item.getAttribute("data-testid"))
          .join(",")
      )
      .join(" | ")
  )
}

/**
 * Counts the layouts of a grid from now on. Each layout sets `data-masonry-ready`
 * again, and each set makes a mutation record, also when the value stays the same.
 *
 * @param grid - The `[data-masonry]` element.
 * @returns A function that returns the number of layouts since the call.
 */
export async function countLayouts(grid: Locator): Promise<() => Promise<number>> {
  const counter = await grid.evaluateHandle((root) => {
    const result = { count: 0 }
    new MutationObserver((mutations) => {
      result.count += mutations.length
    }).observe(root, { attributeFilter: ["data-masonry-ready"] })
    return result
  })

  return () => counter.evaluate((result) => result.count)
}

/**
 * Waits for two animation frames, so a layout that the grid starts in the next
 * frame has run.
 *
 * @param page - The page to wait on.
 */
export async function nextFrames(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      })
  )
}
