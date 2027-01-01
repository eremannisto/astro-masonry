# images-and-resize Specification

## Purpose

This capability decides when the grid lays out again without a script: after a change of width, and after the images in the items load. A change of height only does not start a layout.

## Requirements

### Requirement: Layout after a change of width
The component SHALL observe the root element with a ResizeObserver. When the rounded border-box width of the root is different from the width of the last layout, the component SHALL lay out again in the next animation frame. The layout SHALL NOT run in the ResizeObserver callback.

#### Scenario: A narrower window
- **WHEN** the window width changes so that the root width changes
- **THEN** the grid lays out again in the next animation frame

### Requirement: No layout after a change of height only
When only the height of the root changes, the component SHALL NOT lay out again.

#### Scenario: An item gets taller
- **WHEN** a script makes an item 600px tall in a grid with padding
- **THEN** the grid does no new layout

### Requirement: Layout after the images load
At the start, without incomplete images in the items, the component SHALL lay out at once. With one or more incomplete images, the first callback of the ResizeObserver SHALL start the first layout in the next animation frame, and the component SHALL lay out again after all of these images load or fail.

#### Scenario: A slow image
- **WHEN** the first layout is complete and one image is still loading
- **THEN** the grid does no new layout until the image loads, and then does one layout

#### Scenario: A broken image
- **WHEN** an image in an item fails to load
- **THEN** the grid still places that item into a column

### Requirement: Disconnected grids do not lay out
The component SHALL NOT lay out a grid that is no longer in the document.

#### Scenario: Resize after a navigation
- **WHEN** a view transition replaces the page and the window width then changes
- **THEN** the grid of the old page does no layout
