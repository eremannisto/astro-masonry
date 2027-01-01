# no-javascript-fallback Specification

## Purpose

Without JavaScript, and before the script runs, the grid shows all items in one column in source order. The empty columns stay hidden, so the page never shows empty space.

## Requirements

### Requirement: Server markup
The server SHALL render each item once in the `[data-masonry-slot]` element, and SHALL render the column elements empty.

#### Scenario: Built page of the index fixture
- **WHEN** the index fixture page is built
- **THEN** the HTML has 16 items, all in the slot
- **AND** the 3 column elements have no child nodes

### Requirement: One column without JavaScript
The CSS SHALL show the slot as one column with the gap between the items, and SHALL hide the grid of columns with `visibility: hidden` until the root element has `data-masonry-ready`.

#### Scenario: Styles before the first layout
- **WHEN** the built CSS is read
- **THEN** `[data-masonry-slot]` has `flex-direction: column`
- **AND** `[data-masonry-grid]` has `visibility: hidden`

### Requirement: Slot hidden after the first layout
After the first layout, the CSS SHALL hide the slot with `display: none`, because a later layout puts the items back into the slot to measure them.

#### Scenario: Styles after the first layout
- **WHEN** the built CSS is read
- **THEN** a rule with `[data-masonry-ready]` and `[data-masonry-slot]` sets `display: none`
