---
source: tests/support/e2e/resilience.ts
source_sha256: 06c5d248ed6bd4da4fed6ef98941734cd773b56ab5b193641cf39988dff567f9
context_sha256: 4e1224c2fd6b45116c4c43e1d859d714228ed4cd59d313e8de0797f845fa245c
generated_at: 2026-12-29T06:17:34.012002+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/resilience.ts

## Purpose
Shared Cypress helpers that apply two data-independent checks to any page: it logs no unexpected console errors or warnings, and it fits its screen (no overflow, nothing clipped). The central resilience spec and each shop module's own spec use it, so every route is held to the same pair of checks without naming specific values. It deliberately uses no random data: a console spy and a geometry check work against any dataset, and generated data would make failures hard to reproduce.

## Key elements
- `visitCapturingConsole(path)` – wraps `cy.visit` and, in `onBeforeLoad`, replaces `win.console.error` and `win.console.warn` with wrappers. The wrappers record each call in an array on the window and then forward to the original method.
- `assertNoConsoleNoise()` – reads the captured calls with `cy.window().should(...)`. It fails if any call remains after filtering out known noise, and the failure message includes the JSON of the offending calls.
- `assertFitsTheScreen(label)` – calls `cy.checkLayout(label, { viewport: 'desktop', checks: ['overflow', 'clipped'] })`.
- `assertRouteIsHealthy(path, pageAnchor)` – the full flow. It calls `cy.trackNetwork()`, then `visitCapturingConsole`, then asserts the anchor selector exists, then `cy.settleNetwork()`, then `assertNoConsoleNoise()`, then `assertFitsTheScreen(path)`.
- `isKnownConsoleNoise` (internal) – an allowlist of ignorable console output:
  - Grafana Faro's own error. Its first argument is `'Faro\n'`, and it fires on every load because plain `vite dev` has no collector.
  - vue-i18n `[intlify] Not found ...` lazy-loading warnings.
- `CONSOLE_CAPTURE_KEY`, `ConsoleCall` and `WindowWithConsoleCapture` (internal) – the capture array's property name and its types.

## Relationships
- `tests/e2e/specs/resilience.cy.ts` is the central resilience spec. `src/modules/notes/tests/e2e/resilience.cy.ts` is the notes module's own spec. The file's header comment says these specs share the helpers, so these two neighbors are the likely callers.
- Depends on the custom Cypress commands `cy.checkLayout`, `cy.trackNetwork` and `cy.settleNetwork`, which are defined elsewhere and not in this file.

## Notes
- The capture is a plain array on `win`, not a `cy.spy(...).as(...)` alias. On a cold `vite dev` server, a dependency-discovery reload during the first visit can discard the window and take a registered spy with it. The array is reattached synchronously in `onBeforeLoad`, so the worst case is an empty array, which cannot cause a false failure.
- Keep the noise allowlist short and justified. Each entry is something the spec stops watching.
- `pageAnchor` is the page's outer box, which exists while the page is still loading. That is why `assertRouteIsHealthy` calls `cy.settleNetwork()` before the console and layout checks.
- The layout check always runs at the `desktop` viewport.
