# refresh-event Specification

## Purpose

The `masonry:refresh` event tells the grid to place its items again after a script adds, removes or sorts items. The event can also give a new order of the items.

## Requirements

### Requirement: Refresh lays out the grid
When the root element gets a `masonry:refresh` event, the component SHALL lay out the grid once, at once, in the event handler.

#### Scenario: One layout for one event
- **WHEN** a script sends `masonry:refresh` to the `[data-masonry]` element
- **THEN** the grid does exactly one layout before `dispatchEvent` returns

### Requirement: New items in a column join the grid
At each layout, the component SHALL add each element in a column that is not yet an item to the end of the item list.

#### Scenario: Two items added to the first column
- **WHEN** a script appends 2 items to the first column and sends `masonry:refresh`
- **THEN** the grid places the items in 2 columns as `dynamic-item-1 | dynamic-item-2`

#### Scenario: Added items stay after a change of the column count
- **WHEN** a script appends an item to a column, and the window width then goes below a breakpoint
- **THEN** the grid shows 1 column that contains the new item

### Requirement: Removed items stay removed
Without `detail.items`, the component SHALL keep the current order and SHALL drop each item that is no longer in the document.

#### Scenario: A removed item does not come back
- **WHEN** a script removes `item-2` and sends `masonry:refresh`
- **THEN** the grid shows `item-1,item-4 | item-3` and `item-2` is not in the grid

### Requirement: New order from detail.items
When the event has `detail.items`, the component SHALL use that list as the new item order, and SHALL remove from the document each item that is not in the list.

#### Scenario: Sort and drop
- **WHEN** a script sends `masonry:refresh` with `detail.items` set to `item-4`, `item-3` and `item-1` in a sequential grid of 2 columns
- **THEN** the grid shows `item-4,item-1 | item-3`
- **AND** `item-2` is not in the document
