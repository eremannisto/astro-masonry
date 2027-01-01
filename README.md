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

Read the full documentation [here](https://docs.mannisto.io/astro-masonry).

## Contributing

Read the contributing guide [here](./CONTRIBUTING.md).

## License

MIT © [Ere Männistö](https://mannisto.io)