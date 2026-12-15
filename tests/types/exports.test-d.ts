import { describe, expectTypeOf, it } from "vitest"
import type { Breakpoints, MasonryProps } from "../../src/index"

describe("Breakpoints", () => {
  it("maps a width to a column count", () => {
    expectTypeOf({ 640: 2, 1024: 3 }).toExtend<Breakpoints>()
  })

  it("rejects a column count that is a string", () => {
    // @ts-expect-error A breakpoint maps a width to a column count, not to a string.
    const breakpoints: Breakpoints = { 640: "2" }
    expectTypeOf(breakpoints).toEqualTypeOf<Breakpoints>()
  })
})

describe("MasonryProps", () => {
  it("accepts all props", () => {
    expectTypeOf({
      columns: 3,
      gap: 16,
      breakpoints: { 640: 2, 1024: 3 },
      autoColumns: "15rem",
      sequential: true,
      "aria-label": "Photos",
      role: "list",
      class: "gallery",
    } as const).toExtend<MasonryProps>()
  })

  it("accepts a length as a number or as a string, and no props", () => {
    expectTypeOf<{ gap: "1rem" }>().toExtend<MasonryProps>()
    expectTypeOf<{ autoColumns: 240 }>().toExtend<MasonryProps>()
    expectTypeOf({}).toExtend<MasonryProps>()
  })

  it("rejects props of the wrong type", () => {
    expectTypeOf<{ columns: "3" }>().not.toExtend<MasonryProps>()
    expectTypeOf<{ sequential: "true" }>().not.toExtend<MasonryProps>()
  })

  it("rejects a prop that the component does not have", () => {
    // @ts-expect-error The component has no prop with this name.
    const props: MasonryProps = { column: 3 }
    expectTypeOf(props).toEqualTypeOf<MasonryProps>()
  })
})
