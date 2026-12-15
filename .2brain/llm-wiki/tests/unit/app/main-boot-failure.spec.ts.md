---
source: tests/unit/app/main-boot-failure.spec.ts
generated_at: 2026-12-15T05:29:08.366561+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/main-boot-failure.spec.ts

## Purpose
Unit test for the boot-failure path of `src/main.ts`. `index.html` ships a spinner (`.app-splash`) that a successful mount normally replaces. If boot dies first, the spinner would spin forever. This spec checks that `main.ts` swaps the spinner for an error message and a reload link.

## Key elements
- **`vi.mock('@/infrastructure/locale-overrides.ts', ...)`**: keeps the real module but makes `mergeRemoteLocales` reject with `Error('boot dependency down')`. This is the first async step of the boot chain, so the rejection reaches the final `.catch` in `main.ts`.
- **`logged`**: a spy on `logger.error` from `src/infrastructure/utils/logger.ts`. Its implementation is a no-op, which silences the failure output and records that it ran.
- **`beforeEach`**: calls `vi.resetModules()`, then imports the logger from the fresh registry and spies on it. `main.ts` is re-imported in each case and has to log through the same logger instance the spy is on.
- **`afterEach`**: restores the spy and clears `document.body`.
- **Test: splash replaced.** The body starts with `#app` containing `.app-splash`. After importing `main.ts`, `vi.waitFor` expects:
  - the splash is gone;
  - a `.app-boot-failure` element exists with `role="alert"`;
  - its text is exactly `The app could not start. Reload the page`;
  - its `<a>` has an `href` equal to `location.href`.
- **Test: page left alone.** The body starts with `#app` containing `<main>the app</main>` and no splash, which simulates an app that already mounted. The test waits for `logger.error` to be called, then expects the `<main>` content unchanged and no `.app-boot-failure` element.

## Relationships
- This file has no graph neighbors; it is a standalone spec.
- It imports and executes `src/main.ts`, the unit under test, through the `@/main.ts` alias.
- It partially mocks `@/infrastructure/locale-overrides.ts` (via `importOriginal`) to force the failure.
- It spies on `logger` from `src/infrastructure/utils/logger.ts`.

## Notes
- The tests rely on a DOM environment, since they use `document` and `location`.
- Both tests are asynchronous and return promises, using `vi.waitFor` because the failure handling runs after a rejected promise.
- Fresh module state per case is needed because `main.ts` runs its boot as a side effect on import.
