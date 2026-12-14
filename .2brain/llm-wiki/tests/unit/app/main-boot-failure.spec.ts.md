---
source: tests/unit/app/main-boot-failure.spec.ts
generated_at: 2026-12-14T08:57:44.720764+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/main-boot-failure.spec.ts

## Purpose
Unit tests for what a visitor sees when the app fails to boot. `index.html` ships a spinner (`.app-splash`) that a successful mount replaces. If boot dies first, the spinner would spin forever. `main.ts` handles this by swapping the spinner for a message and a reload link, and these tests check that behavior.

## Key elements
- **Module mock of `locale-overrides.ts`** (imported via the `@/infrastructure/` alias): keeps the real exports but makes `mergeRemoteLocales` reject with `Error('boot dependency down')`. This is the first async step of the boot chain, so the rejection reaches the final `.catch` in `main.ts`.
- **`logged`**: a spy on `logger.error` (from the `logger.ts` module under `@/infrastructure/utils/`) with a no-op implementation. It silences the failed boot's error output and records that it ran.
- **`beforeEach`**: calls `vi.resetModules()` and then re-imports the logger and spies on it. `main.ts` is imported fresh in each test and must log through the same logger instance the spy is on.
- **`afterEach`**: restores the spy and clears `document.body`.
- **Test 1, "replaces the splash…"**: the body holds `#app` containing `.app-splash`. After importing `main.ts`, it waits (`vi.waitFor`) until:
  - `.app-splash` is gone;
  - `.app-boot-failure` exists with `role="alert"`;
  - its text is `The app could not start. Reload the page`;
  - its `<a>` has an `href` equal to `location.href`.
- **Test 2, "leaves the page alone…"**: the body holds `#app` with a `<main>` and no splash, which stands for an app that already mounted. After import, it waits for `logger.error` to be called. It then checks that `<main>` is untouched and that no `.app-boot-failure` was added.

## Relationships
No graph neighbors are listed for this file, so no dependency-graph interactions are documented. Its test subject (`main.ts`), the mocked locale module and the spied logger are referenced only by import path in the test code.

## Notes
- Tests return promises instead of using `async/await`.
- The boot runs on import of `main.ts`, so DOM fixtures must be set before the import.
- The module registry is reset for every test, so each test re-runs the boot from scratch.
