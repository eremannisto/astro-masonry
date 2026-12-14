/// <reference types="astro/client" />

declare module "*.astro" {
  export type Props = Record<string, unknown>
  const Component: (props: Props) => unknown
  export default Component
}
