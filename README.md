# Astro Masonry

![banner](./docs/banner.png)

![Astro](https://img.shields.io/badge/astro-%232C2052.svg?style=for-the-badge&logo=astro&logoColor=white)
![npm version](https://img.shields.io/npm/v/@mannisto/astro-masonry?style=for-the-badge)
![Astro version](https://img.shields.io/npm/dependency-version/@mannisto/astro-masonry/peer/astro?style=for-the-badge&label=astro)
![license](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)

A masonry grid for Astro. It puts each item into the shortest column, and changes the number of columns with the screen width. Keyboard users can move between the items with the arrow keys.

## Install

```bash
npm install @mannisto/astro-masonry
```

## Usage

```astro
---
import { Masonry } from "@mannisto/astro-masonry/components"
---

<Masonry autoColumns={280} columns={3}>
  {
    items.map((item) => {
      return <div>{item}</div>
    })
  }
</Masonry>
```

`autoColumns` sets the minimum width of a column, and the grid shows as many columns as fit. `columns` sets the maximum, here 3.

## Documentation

Read the full documentation at [docs.mannisto.io](https://docs.mannisto.io/astro-masonry/overview):

- [Columns](https://docs.mannisto.io/astro-masonry/guides/columns): fixed, responsive and automatic columns
- [Sequential order](https://docs.mannisto.io/astro-masonry/guides/sequential-order)
- [Dynamic items](https://docs.mannisto.io/astro-masonry/guides/dynamic-items) and [layout updates](https://docs.mannisto.io/astro-masonry/guides/layout-updates)
- [Keyboard navigation](https://docs.mannisto.io/astro-masonry/guides/keyboard-navigation) and [accessibility](https://docs.mannisto.io/astro-masonry/guides/accessibility)
- [Props](https://docs.mannisto.io/astro-masonry/reference/props)

## Contributing

Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the setup and the test commands. Report bugs and ideas in [GitHub issues](https://github.com/eremannisto/astro-masonry/issues).

## License

MIT © [Ere Männistö](https://github.com/eremannisto)