# layout Specification

## Purpose

The layout capability puts the items of a `<Masonry>` grid into columns. In the default mode, each item goes into the shortest column, so the columns end at almost the same height.

## Requirements

### Requirement: Direct children are the items
The component SHALL use each direct child of its default slot as one item.

#### Scenario: Children of the slot become items
- **WHEN** a page renders `<Masonry>` with 16 child elements
- **THEN** the grid places 16 items into the columns after the first layout

### Requirement: Shortest column placement
In the default mode, the component SHALL put each item, in source order, into the column with the smallest height. The height of a column SHALL be the sum of the outer heights of its items, margins included, plus one gap for each item.

#### Scenario: Items go to the shortest column, not round-robin
- **WHEN** the index fixture page renders 16 items of known heights in 3 columns
- **THEN** the columns contain the items `1,6,9,12,16`, `2,4,8,11,13` and `3,5,7,10,14,15`

### Requirement: Measurement at the column width
Before it places the items, the component SHALL measure each item at the width of one visible column, so that text wraps the same as in the columns. The component SHALL measure all items after one reflow.

#### Scenario: A new layout measures the items again
- **WHEN** the grid lays out again after a change of width
- **THEN** the grid measures the real item heights and keeps the arrangement `item-1 | item-2,item-3,item-4` of the relayout fixture

### Requirement: Tolerance for equal heights
The component SHALL choose the leftmost column whose height is within 1px of the shortest column. This rule stops sub-pixel rounding from moving items between columns.

#### Scenario: Equal-height items keep their columns
- **WHEN** the window width changes in 1px steps from 999px to 980px
- **THEN** each item stays in the same column

### Requirement: Gap between items
The component SHALL put the `gap` value between the columns and between the items in a column, through the `--masonry-gap` custom property on the root element.

#### Scenario: Default gap
- **WHEN** a page renders `<Masonry>` without the `gap` prop
- **THEN** the root element has the inline style `--masonry-gap: 1rem;`

#### Scenario: Numeric gap
- **WHEN** a page renders `<Masonry gap={16}>`
- **THEN** the root element has the inline style `--masonry-gap: 16px;`

#### Scenario: Text gap
- **WHEN** a page renders `<Masonry gap="1rem">`
- **THEN** the component uses the text value as it is

### Requirement: Ready state
After each layout, the component SHALL set `data-masonry-ready="true"` on the root element. The grid of columns SHALL stay hidden until the first layout.

#### Scenario: The grid shows after the first layout
- **WHEN** the script finishes the first layout
- **THEN** the root element has `data-masonry-ready` and the grid of columns is visible

### Requirement: Items move, they are not copied
The component SHALL move each item element into a column, and SHALL remove the slot element after the first layout, so that each item is in the document once.

#### Scenario: One copy of each item
- **WHEN** the first layout is complete
- **THEN** the `[data-masonry-slot]` element is not in the document
- **AND** each item exists once and can get the focus

### Requirement: Scroll position and focus during a layout
During a layout, the component SHALL keep the height of the root element, so that the page keeps its scroll position. When an element in the grid has the focus before a layout, the component SHALL give the focus back to it after the layout, without a scroll.

#### Scenario: A refresh keeps the scroll position
- **WHEN** the page is scrolled to the bottom and the grid gets `masonry:refresh` with a new order
- **THEN** the scroll position of the page does not change

#### Scenario: A refresh keeps the focus
- **WHEN** a button in an item has the focus and the grid gets `masonry:refresh`
- **THEN** the same button has the focus after the layout

### Requirement: Independent grids
Each `[data-masonry]` element on a page SHALL have its own instance, and SHALL lay out only its own items.

#### Scenario: Two grids on one page
- **WHEN** a page has two grids with different column counts
- **THEN** each grid puts only its own items into its own columns
