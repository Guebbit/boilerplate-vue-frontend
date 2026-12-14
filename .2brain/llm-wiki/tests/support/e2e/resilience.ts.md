---
source: tests/support/e2e/resilience.ts
source_sha256: 0d6bd8ec8a0a1575f8ef38be261f027d0841c373d443ba7ce124f023d99d6c2e
context_sha256: 4e1224c2fd6b45116c4c43e1d859d714228ed4cd59d313e8de0797f845fa245c
generated_at: 2026-12-14T08:48:59.100366+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/resilience.ts

## Purpose
Shared Cypress helpers that hold every route to two assertions that are valid for any rendered data: the page logs no unexpected `console.error`/`console.warn`, and it fits its screen (no overflow or clipping). Both the central resilience spec and each shop module's own spec reuse them, so all routes are checked identically without any spec naming a specific value. It deliberately uses no random data, because a console spy and a geometry check work on any dataset and generated data would only make failures unreproducible.

## Key elements
- `visitCapturingConsole(path)`: wraps `cy.visit` and, in `onBeforeLoad`, wraps `win.console.error` and `win.console.warn` to push each call into an array stored on the window, then forwards to the original method.
- `assertNoConsoleNoise()`: reads the captured array from `cy.window()` and fails if any call is not known noise; the failure message includes the offending calls as JSON.
- `assertFitsTheScreen(label)`: calls `cy.checkLayout(label, { viewport: 'desktop', checks: ['overflow', 'clipped'] })`.
- `assertRouteIsHealthy(path, pageAnchor)`: the composite check. It visits with capture, asserts `pageAnchor` exists, then runs the console and layout assertions.
- `isKnownConsoleNoise` (private): allowlist filter. Ignores calls whose first argument is a string that is `Faro` (after trim) or starts with `[intlify] Not found`.
- `CONSOLE_CAPTURE_KEY` / `ConsoleCall` / `WindowWithConsoleCapture` (private): the window property name and types for the capture array.

## Relationships
- `tests/e2e/specs/resilience.cy.ts` (the central spec) and `src/modules/notes/tests/e2e/resilience.cy.ts` (a module's own spec) are the neighbors that consume these helpers, as the header comment describes.

## Notes
- The capture is a plain array property on `win`, not a `cy.spy().as()` alias. A cold `vite dev` server can reload mid-visit for dependency discovery, discarding the window and any registered spy. The array is reattached synchronously in `onBeforeLoad`, so the worst case is an empty array, which cannot cause a false failure.
- Keep the noise allowlist short and justified. Each entry is something the test stops watching.
- The two current entries are Faro's `console.error` when its collector is unreachable (its first arg is `'Faro\n'`, and it fires on every page load under plain `vite dev`), and vue-i18n's lazy-loading "Not found '<key>' key" warning.
- `assertNoConsoleNoise` and `assertFitsTheScreen` only make sense after `visitCapturingConsole`. Without it, no calls are captured and the console check passes trivially.
- The layout check is always run at the `desktop` viewport.
- `assertFitsTheScreen` relies on a custom `cy.checkLayout` command that is not defined in this file.
