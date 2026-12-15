---
source: tests/unit/app/main-boot-failure.spec.ts
generated_at: 2026-12-14T12:11:53.898234+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/main-boot-failure.spec.ts

## Purpose
A Vitest spec that checks what a visitor sees when the app fails to boot. `index.html` ships a spinner (`.app-splash`) that the mount normally replaces. If boot dies first, the spinner would spin forever, so `main.ts` swaps it for an error message and a reload link. This file tests that behavior.

## Key elements
- **`vi.mock('@/infrastructure/locale-overrides.ts')`**: keeps the real module but makes `mergeRemoteLocales` reject with `Error('boot dependency down')`. This is the first async step of the boot chain, so the rejection reaches the final `.catch` in `main.ts`.
- **`logged`**: a `MockInstance` spying on `logger.error`, imported from `@/infrastructure/utils/logger.ts`. It silences the failed boot's error output and records that it ran.
- **`beforeEach`**: calls `vi.resetModules()` so each case gets a fresh registry. It then re-imports the logger from that registry and spies on it, so `main.ts` logs through the spied instance.
- **`afterEach`**: restores the spy and clears `document.body`.
- **Test 1, "replaces the splash…"**: sets up `#app` containing `.app-splash`, then imports the `main.ts` entry point. It waits (`vi.waitFor`) until:
  - `.app-splash` is gone;
  - `.app-boot-failure` exists with `role="alert"`;
  - its text is `The app could not start. Reload the page`;
  - its `<a>` points to `location.href`.
- **Test 2, "leaves the page alone…"**: sets up `#app` with `<main>the app</main>` and no splash, which simulates an app that already mounted. After the logger's `error` is called, it asserts that the page content is unchanged and that no `.app-boot-failure` element exists.

## Relationships
This file has no graph neighbors and no dependency-graph interactions. It is a standalone spec that loads the application entry point (`main.ts`) at run time through the `@/` import alias.

## Notes
- Importing `main.ts` runs the boot as a side effect, so each test depends on `vi.resetModules()` to re-run it.
- Both tests return promises and use `vi.waitFor`, because the failure handling is asynchronous.
- The DOM is set up manually, since the test does not load the real `index.html`.
