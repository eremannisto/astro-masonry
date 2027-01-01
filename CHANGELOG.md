# Changelog

## 2.0.1 (2027-01-01)

### Other changes

- The package has the `CHANGELOG.md` file now.
- The README has one link to the docs, in place of a list of links.

The code of the package does not change. The update needs no changes to your site.

## 2.0.0 (2026-12-15)

### Breaking change

- The package now supports Astro 5, 6 and 7. The peer range was `astro >= 3.0.0`, and it is now `^5.0.0 || ^6.0.0 || ^7.0.0`. The tests run on Astro 5.0.0 and on Astro 7. If your site uses Astro 3 or 4, stay on version 1.2.1.

The props, the events and the markup do not change. A site on Astro 5 or later needs no code changes.

```bash
npm install @mannisto/astro-masonry@2
```

### Fixes

- A grid that the page removed during a resize no longer runs a new layout.
- The docs give the correct import path for the `MasonryProps` type.

### Other changes

- The documentation is now on [docs.mannisto.io](https://docs.mannisto.io/astro-masonry/overview). The README is short and links to it.
- The package uses Vite+ for the format, the lint rules and the type checks, and tsdown for the build. Biome and tsup are removed.
- The code follows stricter lint rules, and the types have JSDoc for each prop.
- The grid no longer adds the `data-masonry-init` attribute. The script keeps the started grids in memory.
- The tests are in clear groups: build tests without a browser, browser tests on the production build, a short smoke test on the dev server, the type tests and a test of the packed package.

## 1.2.1 (2026-11-01)

### Fixes

- The dev server no longer shows "ResizeObserver loop completed with undelivered notifications". The grid now lays out its items in the next animation frame after a resize. Before, the layout changed the size of the grid inside the `ResizeObserver` callback, and the browser reported a loop. The new Vite of Astro 7.4 sends this browser error to the terminal.

### Other changes

- The README is shorter and simpler.
- The repository has CI: each pull request runs the checks, the build and the e2e tests with Astro 6 and Astro 7.

## 1.2.0 (2026-10-20)

### Features

- **Remove and reorder items with `masonry:refresh`.** The grid now drops items that are no longer in the document. To set a new order, send all the items in `detail.items`. The grid removes the items that are not in the list, and adds the items in the list that are not in the grid yet.

  ```js
  root.dispatchEvent(new CustomEvent("masonry:refresh", { detail: { items: [third, first, second] } }))
  ```

- **Items stay in place in `sequential` mode.** A layout leaves an item where it is when it is already in its row and column. A refresh after a change in the content, for example a new text in a card, does not move any item. So the focus, the text cursor and CSS animations in the items stay as they are.

### Fixes

- **The arrow keys work in form fields.** The grid does not use the arrow keys when focus is in an `input`, a `select`, a `textarea` or an element with `contenteditable`. Before, an arrow key in a text field moved the focus to the next item.
- **Items can use the arrow keys themselves.** When the keydown handler of an item calls `event.preventDefault()`, the grid does not move the focus.
- **A focusable item gets the focus itself.** When an item can get focus, for example with `tabindex="0"`, the arrow keys move the focus to the item. An item with `tabindex="-1"` also gets the focus, so only the arrow keys reach it, and the Tab key skips it. Otherwise the focus goes to the first link, button or field in the item, as before.
- **A layout keeps the focus.** The focused element in the grid keeps the focus after a layout. Before, a layout moved the items in the DOM, and the browser removed the focus.
- **A layout keeps the scroll position.** The grid keeps its height while the items move. Before, the page got shorter for a moment, and the browser scrolled to the top.
- **`autoColumns` in a hidden grid.** A grid that starts hidden, for example with the `hidden` attribute, no longer throws an error. It gets one column, and it lays out again when it becomes visible.

### Documentation

- The README explains how to remove items, how to set the order with `detail.items`, the keyboard behavior in form fields, and grids that start hidden.

### Tests

- New e2e tests for removed items, `detail.items`, the scroll position, items that stay in place in `sequential` mode, a hidden grid with `autoColumns`, and the keyboard behavior with fields, handled keys and focusable items.

## 1.1.1 (2026-10-03)

### Fixes

- **Equal heights stay in their columns.** Items of the same height no longer swap columns on almost every 1 px change of the width. Columns within 1 px of the shortest column count as equal, and the leftmost one wins.
- **A change in height does not move the items.** The grid re-layouts only when its width changes. An edit in the browser DevTools, or a change in the height of the content, keeps the columns as they are. This also works with padding or a border on the root.
- **Correct heights at the column width.** The grid measures the items at the width of one column, so text wraps the same as in the columns. Gaps and item margins are included. All items are measured in one pass, so a resize stays fast with many items.
- **`autoColumns` with units and gaps.** `autoColumns` now works with `rem`, `em`, `%` and `calc()`, and it counts the gap and the padding of the root. Before, `autoColumns="15rem"` was read as 15 px.

### Documentation

- A new "Layout updates" section in the README: when the grid re-layouts, when to dispatch `masonry:refresh`, and why to add `scrollbar-gutter: stable` to the page.

### Tests

- New e2e tests for equal heights, a height change inside a padded root, a re-layout with items of different heights, and `autoColumns` with units.

## 1.1.0 (2026-05-25)

- Masonry Stability Update ([#2](https://github.com/eremannisto/astro-masonry/pull/2))

## 1.0.0 (2026-05-11)

First release.
