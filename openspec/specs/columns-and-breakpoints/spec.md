# columns-and-breakpoints Specification

## Purpose

This capability sets the number of visible columns from the `columns`, `breakpoints` and `autoColumns` props. The server renders enough column elements, and the script shows only the columns that the current width needs.

## Requirements

### Requirement: Fixed column count
Without `autoColumns` and `breakpoints`, the component SHALL show the number of columns in `columns`. The default SHALL be 1 column.

#### Scenario: Three fixed columns
- **WHEN** a page renders `<Masonry columns={3}>`
- **THEN** the server renders 3 column elements and `data-columns="3"`
- **AND** the grid shows 3 columns

### Requirement: Breakpoints from the window width
The `breakpoints` prop SHALL map a minimum window width in px to a column count. The component SHALL use the column count of the widest breakpoint that `window.innerWidth` reaches. When no breakpoint matches, the component SHALL use `columns`.

#### Scenario: The column count changes on resize
- **WHEN** a page renders `columns={1}` and `breakpoints={{ 480: 2, 768: 3 }}`, and the window width changes from 1024px to 600px and then to 320px
- **THEN** the grid shows 3, then 2, then 1 column

#### Scenario: The server renders enough columns for the largest breakpoint
- **WHEN** the largest breakpoint value is larger than `columns`
- **THEN** the server renders one column element for each column of the largest breakpoint
- **AND** the grid element has the breakpoints as JSON in `data-breakpoints`

### Requirement: Automatic columns from a minimum width
With `autoColumns`, the component SHALL show as many columns of at least the given width as fit in the content box of the grid, gaps included. A number SHALL be in px. A text value SHALL be a CSS length, and the component SHALL resolve units such as `rem`, `em` and `%` to px. The component SHALL show at least 1 column.

#### Scenario: Columns fit the grid width
- **WHEN** a page renders `autoColumns={200}` at a window width of 900px, and then the width changes to 300px
- **THEN** the grid shows 4 columns, and then 1 column

#### Scenario: No column fits
- **WHEN** the grid is narrower than one minimum column width
- **THEN** the grid shows 1 column

#### Scenario: Padding, gap and units count
- **WHEN** a grid has padding, a gap, or an `autoColumns` value in `rem`
- **THEN** the grid shows only the columns that fit, and each column is at least as wide as the minimum width

### Requirement: Maximum with autoColumns
With `autoColumns`, `columns` SHALL be the maximum column count, and the matching breakpoint SHALL also be a maximum. Without `columns`, the server SHALL render 12 column elements, so the maximum is 12.

#### Scenario: columns caps autoColumns
- **WHEN** a page renders `autoColumns` and `columns={3}` in a grid wide enough for more columns
- **THEN** the grid shows 3 columns

#### Scenario: A breakpoint caps autoColumns
- **WHEN** a page renders `autoColumns` with breakpoints, at a window width of 1024px and then 640px
- **THEN** the grid shows 3 columns, and then 2 columns

#### Scenario: The default maximum is 12
- **WHEN** a page renders `autoColumns` without `columns` in a wide grid
- **THEN** the server renders 12 column elements without `data-columns`
- **AND** the grid shows 12 columns

### Requirement: Hidden grid
When the grid is hidden and uses `autoColumns`, the component SHALL count 1 column and SHALL NOT throw an error. When the grid becomes visible, the component SHALL lay out again for the new width.

#### Scenario: A hidden grid becomes visible
- **WHEN** a grid with `autoColumns` starts in a hidden parent, and the parent becomes visible
- **THEN** the grid shows the columns that fit, and the page has no script errors

### Requirement: Column attributes
The server SHALL render `data-min-width` with the `autoColumns` value as a CSS length, `data-columns` only when `columns` is set, and the unused columns SHALL get `display: none` from the script.

#### Scenario: Numeric and text autoColumns
- **WHEN** a page renders `autoColumns={250}` and `autoColumns="15rem"`
- **THEN** the grid elements have `data-min-width="250px"` and `data-min-width="15rem"`
