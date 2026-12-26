---
source: tests/unit/app/main-boot-failure.spec.ts
source_sha256: a5eddf3cd74f4dda64b05283615b259cdb2e78e43b55d3aa049e935801221649
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:26:55.629206+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/main-boot-failure.spec.ts

## Purpose
Unit test for the boot-failure path of `src/main.ts`. `index.html` ships a spinner (`.app-splash`) that a successful mount normally replaces. If boot fails first, the spinner would spin forever, so `main.ts` swaps it for an error message and a reload link. This spec checks that behavior.

## Key elements
- **`vi.mock('@/infrastructure/locale-overrides.ts')`**: keeps the real module but makes `mergeRemoteLocales` reject with `Error('boot dependency down')`. This is the first async step of the boot chain, so its rejection reaches the final `.catch` in `main.ts`.
- **`logged`**: a spy on `logger.error` from `src/infrastructure/utils/logger.ts`. It silences the failed boot's error output and records that it ran.
- **`beforeEach`**: calls `vi.resetModules()`, then re-imports the logger and spies on it. This means `main.ts`, imported fresh in each test, logs through the spied instance.
- **`afterEach`**: restores the spy and empties `document.body`.
- **Test "replaces the splash with a message and a link that reloads the page"**: sets up `#app` containing `.app-splash`, then imports `main.ts`. It waits (`vi.waitFor`) until:
  - `.app-splash` is gone.
  - `.app-boot-failure` exists with `role="alert"` and text `The app could not start. Reload the page`.
  - The failure element's `<a>` has an `href` equal to `location.href`.
- **Test "leaves the page alone when the splash is already gone (the app mounted)"**: sets up `#app` containing only `<main>the app</main>`. It waits for `logger.error` to be called, then asserts the `main` content is unchanged and no `.app-boot-failure` was added.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are documented. The spec exercises `main.ts` by dynamically importing it, and it mocks and spies on boot dependencies as described above.

## Notes
- `main.ts` runs its boot as a side effect of being imported. This is why each test calls `vi.resetModules()` and imports it dynamically.
- The failure UI only appears if the splash element is still present. The second test covers the case where the app has already mounted.
- Both tests rely on `vi.waitFor` because the boot rejection is asynchronous.
