---
source: tests/unit/app/main-boot-failure.spec.ts
generated_at: 2026-12-19T04:38:17.465130+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/main-boot-failure.spec.ts

## Purpose
Unit test for the failure path of app startup. `index.html` ships a spinner (`.app-splash`) that a successful mount replaces. If boot fails first, the spinner would spin forever. This spec checks that `main.ts` instead replaces it with an error message and a reload link.

## Key elements
- **`vi.mock` of the locale-overrides module**: keeps the real module but makes `mergeRemoteLocales` reject with `Error('boot dependency down')`. This is the first async step of the boot chain, so the rejection reaches the `.catch` at the end of `main.ts`.
- **`logged`**: a spy on `logger.error`. Its implementation is silenced, and it records that the failed boot logged an error.
- **`beforeEach`**: calls `vi.resetModules()`, then imports the logger from the fresh registry and spies on it. This ensures the re-imported `main.ts` logs through the spied instance.
- **`afterEach`**: restores the spy and clears `document.body`.
- **Test "replaces the splash with a message and a link that reloads the page"**:
  - Sets up a body containing `#app > .app-splash[role=status]`, then imports `main.ts`.
  - Uses `vi.waitFor` to assert that `.app-splash` is gone.
  - Asserts that `.app-boot-failure` exists with `role="alert"` and text `The app could not start. Reload the page`.
  - Asserts that its `<a>` has an `href` equal to `location.href`.
- **Test "leaves the page alone when the splash is already gone"**:
  - Sets the body to `#app > main` ("the app") with no splash.
  - Waits until `logged` has been called.
  - Asserts that the `main` content is untouched and no `.app-boot-failure` was added.

## Relationships
This file has no dependency-graph neighbors. It is a self-contained spec that works only through module imports and mocks (`main.ts`, the locale-overrides module, and the logger) and has no graph-level links to other files.

## Notes
- Each case relies on `vi.resetModules()` so that `main.ts` runs again on import.
- The assertions are asynchronous because the boot failure is handled in a promise `.catch`, which is why they use `vi.waitFor`.
- The second test waits on the logger call rather than on DOM changes, since it expects no DOM change.
