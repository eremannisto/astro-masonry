import { expect, test, type Page } from "@playwright/test"
import { waitForReady } from "../lib/grid"

// The index page has 16 items in 3 columns:
//   Column 1: items 1, 6, 9, 12, 16
//   Column 2: items 2, 4, 8, 11, 13
//   Column 3: items 3, 5, 7, 10, 14, 15

/**
 * Focuses an element, presses a key and checks which element has the focus after it.
 */
async function pressFrom(page: Page, start: string, key: string, expected: string): Promise<void> {
  await page.getByTestId(start).focus()
  await page.keyboard.press(key)
  await expect(page.getByTestId(expected)).toBeFocused()
}

test.describe("Keyboard navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await waitForReady(page)
  })

  // The items are cards with a link. The link gets the focus, not the card.
  const cases = [
    {
      name: "ArrowDown moves to the next item in the column",
      start: "link-1",
      key: "ArrowDown",
      expected: "link-6",
    },
    {
      name: "ArrowDown on the last item in a column does nothing",
      start: "link-16",
      key: "ArrowDown",
      expected: "link-16",
    },
    {
      name: "ArrowUp moves to the previous item in the column",
      start: "link-4",
      key: "ArrowUp",
      expected: "link-2",
    },
    {
      name: "ArrowUp on the first item in a column does nothing",
      start: "link-1",
      key: "ArrowUp",
      expected: "link-1",
    },
    {
      name: "ArrowRight moves to the next column at the same height",
      start: "link-1",
      key: "ArrowRight",
      expected: "link-2",
    },
    {
      name: "ArrowRight on the last column does nothing",
      start: "link-3",
      key: "ArrowRight",
      expected: "link-3",
    },
    {
      name: "ArrowLeft moves to the previous column at the same height",
      start: "link-2",
      key: "ArrowLeft",
      expected: "link-1",
    },
    {
      name: "ArrowLeft on the first column does nothing",
      start: "link-1",
      key: "ArrowLeft",
      expected: "link-1",
    },
  ]

  for (const { name, start, key, expected } of cases) {
    test(name, async ({ page }) => {
      await pressFrom(page, start, key, expected)
    })
  }

  test(
    "ArrowRight goes to the item that contains the top edge of the current item",
    { tag: "@smoke" },
    async ({ page }) => {
      await pressFrom(page, "link-2", "ArrowDown", "link-4")

      const top = (await page.getByTestId("item-4").boundingBox())!.y
      const targetColumnItems = page.locator("[data-masonry-column]").nth(2).locator(":scope > *")
      const boxes = await targetColumnItems.evaluateAll((items) =>
        items.map((item) => {
          const rect = item.getBoundingClientRect()
          return { id: item.getAttribute("data-testid"), top: rect.top, bottom: rect.bottom }
        })
      )
      const target = boxes.find((box) => top >= box.top && top <= box.bottom)
      expect(target?.id).toBe("item-3")

      await page.keyboard.press("ArrowRight")
      await expect(page.getByTestId("link-3")).toBeFocused()
    }
  )

  test("arrow keys do nothing when the focus is outside the grid", async ({ page }) => {
    await pressFrom(page, "outside", "ArrowDown", "outside")
  })
})

// The refresh page has 4 items in 2 columns, in sequential order:
//   Column 1: item-1 (tabindex -1), item-3 (with button-3)
//   Column 2: item-2 (with field-2), item-4 (focusable)

test.describe("Keyboard navigation with fields and focusable items", () => {
  test.use({ viewport: { width: 800, height: 600 } })

  test.beforeEach(async ({ page }) => {
    await page.goto("/refresh")
    await waitForReady(page)
  })

  test("a focusable item gets the focus itself", async ({ page }) => {
    await pressFrom(page, "button-3", "ArrowRight", "item-4")
  })

  test("an item with a negative tabindex gets the focus itself", async ({ page }) => {
    await pressFrom(page, "button-3", "ArrowUp", "item-1")
  })

  test("arrow keys in a text field move the cursor, not the focus", async ({ page }) => {
    await page.getByTestId("field-2").focus()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowLeft")
    await expect(page.getByTestId("field-2")).toBeFocused()
  })

  test("arrow keys that an item handled are not used", async ({ page }) => {
    await page.getByTestId("item-1").evaluate((item) => {
      item.addEventListener("keydown", (event) => event.preventDefault())
    })
    await pressFrom(page, "item-1", "ArrowDown", "item-1")
  })

  test("the focused element keeps the focus after a refresh", async ({ page }) => {
    await page.getByTestId("button-3").focus()
    await page.evaluate(() => {
      document.querySelector("[data-masonry]")!.dispatchEvent(new CustomEvent("masonry:refresh"))
    })
    await expect(page.getByTestId("button-3")).toBeFocused()
  })
})

test.describe("Keyboard navigation in sequential mode", () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test.beforeEach(async ({ page }) => {
    await page.goto("/sequential")
    await waitForReady(page)
  })

  test("ArrowDown moves to the next item in the column, not in the source order", async ({
    page,
  }) => {
    await pressFrom(page, "link-1", "ArrowDown", "link-4")
  })

  test("ArrowRight moves to the next column", async ({ page }) => {
    await pressFrom(page, "link-1", "ArrowRight", "link-2")
  })
})
