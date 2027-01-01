# accessibility-attributes Specification

## Purpose

This capability puts the accessible name, the role and the classes of the grid on its root element, and keeps the grid free of automatic WCAG violations.

## Requirements

### Requirement: Root attributes
The component SHALL render the `aria-label`, `role` and `class` props on the `[data-masonry]` root element. The component SHALL NOT render an attribute for a prop that is not set.

#### Scenario: Label and role
- **WHEN** a page renders `<Masonry aria-label="Basic masonry grid" role="region">`
- **THEN** the root element has `aria-label="Basic masonry grid"` and `role="region"`

#### Scenario: Class
- **WHEN** a page renders `<Masonry class="padded">`
- **THEN** the root element has the class `padded`

### Requirement: No automatic WCAG violations
After the first layout, the grid SHALL have no violations of the WCAG 2.0, 2.1 and 2.2 A and AA rules that axe-core can find.

#### Scenario: axe check
- **WHEN** axe-core checks the `[data-masonry]` element of the index fixture page
- **THEN** axe-core reports no violations

### Requirement: Each item once in the accessibility tree
After the first layout, the component SHALL keep each item once in the document, so that screen readers and the tab order get each item once.

#### Scenario: One link for each item
- **WHEN** the first layout is complete
- **THEN** the page has exactly one element with the test ID `link-1`
