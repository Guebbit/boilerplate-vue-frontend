---
source: tests/support/e2e/resilience.ts
source_sha256: 0d6bd8ec8a0a1575f8ef38be261f027d0841c373d443ba7ce124f023d99d6c2e
context_sha256: 4e1224c2fd6b45116c4c43e1d859d714228ed4cd59d313e8de0797f845fa245c
generated_at: 2026-12-14T11:58:55.552570+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/resilience.ts

## Purpose
Shared Cypress helpers that hold any route to two data-independent assertions: the page logs no unexpected `console.error`/`console.warn`, and it fits its screen (no overflow or clipped elements). It is used by both the central resilience spec and each shop module's own spec, so every route gets the same checks without naming any specific data. Random data is deliberately avoided because a console spy and a geometry check work against any dataset, and generated data would make failures unreproducible.

## Key elements
- `visitCapturingConsole(path)` — wraps `cy.visit` and, in `onBeforeLoad`, wraps `win.console.error` and `win.console.warn`. Each call is recorded in an array on the window and then passed through to the original method.
- `assertNoConsoleNoise()` — reads the captured array from `cy.window()` and fails if any call is not known noise. The failure message includes the offending calls as JSON.
- `assertFitsTheScreen(label)` — calls the custom command `cy.checkLayout(label, { viewport: 'desktop', checks: ['overflow', 'clipped'] })`.
- `assertRouteIsHealthy(path, pageAnchor)` — the combined check. It visits with capture, asserts `pageAnchor` exists, then runs the console and layout assertions.
- `isKnownConsoleNoise` (private) — allowlist of ignored console output:
  - Grafana Faro's collector-unreachable error, whose first argument is `'Faro\n'` and which is matched after trimming.
  - vue-i18n `[intlify] Not found ...` lazy-loading warnings.
- `CONSOLE_CAPTURE_KEY`, `ConsoleCall` and `WindowWithConsoleCapture` (private) — the window property name and the types for the capture array.

## Relationships
- `tests/e2e/specs/resilience.cy.ts` (the central spec) and `src/modules/notes/tests/e2e/resilience.cy.ts` (a module spec) are the consumers named in the file's header comment. The header says each shop module has its own spec, and these are the two neighbors listed here.

## Notes
- The capture is a plain array on `win`, not a `cy.spy(...).as(...)` alias. On a cold `vite dev` server, the first visit can trigger a dependency-discovery reload that discards the window and any spy attached to it. The array is reattached synchronously in `onBeforeLoad`. In the worst case it resets to empty, which cannot cause a false failure.
- Keep the noise allowlist short and justified. Each entry is something the tests stop watching.
- The Faro noise (from `src/infrastructure/observability/store.ts`) appears on every page load because plain `vite dev` has no Alloy collector.
- `cy.checkLayout` is defined elsewhere, not in this file. The layout check runs only at the `desktop` viewport and only for `overflow` and `clipped`.
