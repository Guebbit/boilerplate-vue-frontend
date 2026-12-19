---
source: tests/unit/app/main-boot-failure.spec.ts
source_sha256: a5eddf3cd74f4dda64b05283615b259cdb2e78e43b55d3aa049e935801221649
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:33:42.983099+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/main-boot-failure.spec.ts

## Purpose
Unit tests for the failure path of `src/main.ts`. `index.html` ships a spinner (`.app-splash`) that a successful mount normally replaces. If the boot fails first, the spinner would spin forever. These tests check that `main.ts` swaps the spinner for an error message and a reload link. They also check that `main.ts` leaves the page alone when the app has already mounted.

## Key elements
- **`vi.mock('@/infrastructure/locale-overrides.ts')`**: keeps the real module but makes `mergeRemoteLocales` reject with `Error('boot dependency down')`. This is the first async step of the boot chain, so the rejection reaches the `.catch` at the end of `main.ts`.
- **`logged`**: a spy on `logger.error` from `src/infrastructure/utils/logger.ts`. It silences the failed boot's error output and records that it ran.
- **`beforeEach`**: calls `vi.resetModules()` so each case gets a fresh module registry. It then re-imports the logger and installs the spy. `main.ts` is imported later, so it logs through the same logger instance the spy is on.
- **`afterEach`**: restores the spy and clears `document.body`.
- **Test "replaces the splash with a message and a link that reloads the page"**: sets up `#app` containing `.app-splash`, then imports `main.ts` and waits with `vi.waitFor`. It expects:
  - `.app-splash` is gone.
  - `.app-boot-failure` exists with `role="alert"`.
  - Its text is `The app could not start. Reload the page`.
  - Its `<a>` has an `href` equal to `location.href`.
- **Test "leaves the page alone when the splash is already gone"**: sets up `#app` with `<main>the app</main>` and no splash. It waits for the logger spy to be called. It then expects the `<main>` content to be unchanged and no `.app-boot-failure` element.

## Relationships
The file has no graph neighbors, so it has no tracked dependency-graph interactions. It imports and mocks modules through the `@/` alias, but none of them are listed as graph neighbors.

## Notes
- `main.ts` is imported inside each test, after `vi.resetModules()`, so its boot runs once per case.
- The tests return promises and use `vi.waitFor` because the failure handling is asynchronous.
- It relies on a DOM environment (`document`, `location`).
