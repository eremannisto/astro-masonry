import type { HTMLAttributes } from "astro/types"

/** Maps a minimum viewport width in px to a column count, for example `{ 640: 2, 1024: 3 }`. */
export type Breakpoints = Record<number, number>

/** The props of the `Masonry` component. */
export type MasonryProps = {
  /** The number of columns. With `autoColumns`, the maximum number of columns. */
  columns?: number
  /** The space between the items. A number is in px. The default is `"1rem"`. */
  gap?: number | string
  /** The number of columns from a viewport width. With `autoColumns`, the maximum. */
  breakpoints?: Breakpoints
  /** The minimum width of a column. The grid shows as many columns as fit. A number is in px. */
  autoColumns?: number | string
  /** Puts the items in order from left to right, in place of the shortest column. */
  sequential?: boolean
  "aria-label"?: string
  role?: HTMLAttributes<"div">["role"]
  class?: string
}
