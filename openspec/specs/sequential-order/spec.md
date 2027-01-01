# sequential-order Specification

## Purpose

The `sequential` prop keeps the items in their source order, from left to right and then from top to bottom, in place of the shortest column. Use it when the order of the items is important.

## Requirements

### Requirement: Order from left to right
With `sequential`, the component SHALL put the item at index `i` into the column `i % count`, at the row `floor(i / count)`, where `count` is the number of visible columns. The component SHALL NOT measure the items in this mode.

#### Scenario: Nine items in three columns
- **WHEN** a page renders 9 items with `columns={3}` and `sequential`
- **THEN** the columns contain the items `1,4,7`, `2,5,8` and `3,6,9`

### Requirement: The sequential attribute
The server SHALL render `data-sequential="true"` on the grid element only when `sequential` is set.

#### Scenario: Attribute only when set
- **WHEN** one grid has `sequential` and one grid does not
- **THEN** only the first grid element has `data-sequential="true"`

### Requirement: Items in place do not move
In sequential mode, a layout SHALL NOT move an item that is already in its correct column and row. A layout SHALL remove each element in a column that is not an item.

#### Scenario: A refresh without changes
- **WHEN** a sequential grid gets `masonry:refresh` and the order did not change
- **THEN** the columns get no added or removed nodes
