# keyboard-navigation Specification

## Purpose

The arrow keys move the focus between the items of the grid in the direction of the key, so that keyboard users move through the grid as they see it, not in the order of the HTML.

## Requirements

### Requirement: Up and down in a column
When the focus is in an item, ArrowUp SHALL move the focus to the previous item in the same column, and ArrowDown SHALL move the focus to the next item in the same column. At the first or the last item of the column, the focus SHALL stay.

#### Scenario: ArrowDown
- **WHEN** the link in item 1 has the focus and the user presses ArrowDown
- **THEN** the link in item 6, the next item in the column, gets the focus

#### Scenario: ArrowUp on the first item
- **WHEN** the link in item 1 has the focus and the user presses ArrowUp
- **THEN** the link in item 1 keeps the focus

### Requirement: Left and right between columns
ArrowLeft and ArrowRight SHALL move the focus to the item in the previous or next visible column whose box contains the top edge of the current item. When no box contains it, the item with the nearest edge SHALL get the focus. At the first or the last column, the focus SHALL stay.

#### Scenario: ArrowRight at the same height
- **WHEN** the link in item 4 has the focus and the user presses ArrowRight
- **THEN** the link in item 3, whose box contains the top edge of item 4, gets the focus

#### Scenario: ArrowRight on the last column
- **WHEN** the link in item 3 in the last column has the focus and the user presses ArrowRight
- **THEN** the link in item 3 keeps the focus

### Requirement: Focus target in an item
When an item matches a focusable selector or has a `tabindex` attribute, including a negative one, the item itself SHALL get the focus. Otherwise the first link, button, field or element with a `tabindex` in the item SHALL get the focus.

#### Scenario: A focusable item
- **WHEN** the user moves to an item with `tabindex="0"`
- **THEN** the item gets the focus

#### Scenario: An item with a negative tabindex
- **WHEN** the user moves to an item with `tabindex="-1"`
- **THEN** the item gets the focus

#### Scenario: A card with a link
- **WHEN** the user moves to a card that contains a link
- **THEN** the link gets the focus

### Requirement: Keys that the grid ignores
The component SHALL ignore arrow keys when the focus is outside the items, when the focused element is an input, a select, a textarea or a contenteditable element, and when a listener already called `preventDefault()` on the event.

#### Scenario: Focus outside the grid
- **WHEN** a button outside the grid has the focus and the user presses ArrowDown
- **THEN** the grid does not move the focus

#### Scenario: A text field in an item
- **WHEN** a textarea in an item has the focus and the user presses ArrowDown and ArrowLeft
- **THEN** the textarea keeps the focus

#### Scenario: An item handles the key
- **WHEN** an item calls `preventDefault()` in its own keydown listener
- **THEN** the grid does not move the focus

### Requirement: Navigation in sequential mode
In sequential mode, the arrow keys SHALL follow the visual columns, not the source order.

#### Scenario: ArrowDown in sequential mode
- **WHEN** the link in item 1 of a sequential grid of 3 columns has the focus and the user presses ArrowDown
- **THEN** the link in item 4 gets the focus
