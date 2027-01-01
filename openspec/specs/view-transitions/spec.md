# view-transitions Specification

## Purpose

The grid works with Astro view transitions. The script starts each new grid after a navigation, and never starts a grid twice.

## Requirements

### Requirement: Start on page load
The script SHALL start each `[data-masonry]` element that has no instance and no `data-masonry-ready`, on `DOMContentLoaded` and on `astro:page-load`.

#### Scenario: Navigation to a page with a grid
- **WHEN** the user follows a link with a view transition to a page with a grid
- **THEN** the grid of the new page puts its items into columns and gets `data-masonry-ready`

### Requirement: No second start
A second `astro:page-load` event SHALL NOT start a grid that already has an instance, also when the grid still waits for its images.

#### Scenario: A repeated page-load event
- **WHEN** a script sends `astro:page-load` again after the first layout
- **THEN** the grid does no new layout
- **AND** one `masonry:refresh` event then gives exactly one layout

#### Scenario: A grid that waits for images
- **WHEN** `astro:page-load` comes while the grid waits for its images
- **THEN** one `masonry:refresh` after the images load gives exactly one layout

### Requirement: Old grids stay inactive
After a navigation, the grid of the old page SHALL NOT lay out again.

#### Scenario: Resize after a navigation
- **WHEN** the window width changes after a navigation
- **THEN** the grid of the old page does no layout
