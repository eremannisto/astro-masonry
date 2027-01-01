# Contributing

Report bugs and ideas in the [GitHub issues](https://github.com/eremannisto/astro-masonry/issues).

## Setup

```bash
pnpm install                          # Install the dependencies
pnpm exec playwright install chromium # Install the browser for the tests
```

## Development

```bash
pnpm run build  # Build the package, then check it with publint and attw
pnpm run format # Format the code
pnpm run lint   # Check the format, the lint rules and the types
pnpm run check  # Fix the format and the lint problems that have a safe fix
```

## Tests

```bash
pnpm test              # Build the package, then run all tests
pnpm run test:types    # Check the public types
pnpm run test:build    # Check the HTML, the CSS and the client JavaScript of the built fixture
pnpm run test:e2e      # Run the browser tests
pnpm run test:package  # Pack the package, install it in a new project and build it
```

Each script runs alone. The folder of a test tells what it checks:

| Folder | Runner | What it checks |
| --- | --- | --- |
| `tests/types/` | Vitest typecheck | The exported types accept the correct props and reject wrong props. |
| `tests/build/` | Vitest | The HTML and the CSS of the built fixture, and the browser support of its client JavaScript. |
| `tests/e2e/` | Playwright | The behavior in a browser: layout, resize, refresh, images, keyboard, focus, view transitions and axe. |
| `tests/package/` | Vitest | The packed tarball works in a new project outside the workspace. |
| `tests/fixtures/` | | The Astro site that the build and e2e tests use. |
| `tests/lib/` | | The shared helpers: free ports, the fixture build and the grid helpers. |

The build and e2e tests build the fixture once, in a shared global setup. The setup skips the build when `dist` is newer than the sources and has the same Astro version.

The e2e tests run on the production build in the `build` project. The `dev` project runs only the tests with the `@smoke` tag on the dev server, because the dev server only serves the script in another way. To run one project, use `pnpm run test:e2e --project build` or `--project dev`.

The client JavaScript check uses es-check. It fails when the client JavaScript uses an API that is newer than the browsers of the default Vite build target.

The tests get free ports when they start, and the browser runs headless.

### Test the lowest Astro version

CI runs the build and e2e tests also on Astro 5.0.0, the lowest version of the peer range. To do the same, copy the repository to a temporary folder, and run these commands in the copy:

```bash
pnpm install
pnpm -r update astro@5.0.0
pnpm test
```

## Publish a version

```bash
# Switch to main and make sure it is up to date
git checkout main
git fetch origin
git pull origin main

# Run all tests
pnpm test

# Bump the version number, then create and push a version tag
git tag v2.x.x
git push origin v2.x.x

# Publish to npm
pnpm publish --access public
```

The `prepublishOnly` script runs `pnpm build` before it publishes.
