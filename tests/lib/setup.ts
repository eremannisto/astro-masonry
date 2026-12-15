import { buildFixture } from "./fixture"

/**
 * The global setup of the build and e2e tests. Vitest and Playwright both call it.
 */
export default async function setup(): Promise<void> {
  await buildFixture()
}
