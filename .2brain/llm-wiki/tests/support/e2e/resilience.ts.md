---
source: tests/support/e2e/resilience.ts
source_sha256: 06c5d248ed6bd4da4fed6ef98941734cd773b56ab5b193641cf39988dff567f9
context_sha256: 4e1224c2fd6b45116c4c43e1d859d714228ed4cd59d313e8de0797f845fa245c
generated_at: 2026-12-29T05:14:59.422569+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/resilience.ts

## Purpose
Shared Cypress helpers that apply two data-independent health assertions to any route: the page logs no unexpected console errors or warnings, and it fits its screen (no overflow, nothing clipped). The central resilience spec and each shop module's own spec both use them, so every route is held to the same checks without naming specific values. The checks use no random data, because a console spy and a geometry check work against any dataset, and generated data would make failures hard to reproduce.

## Key elements
- `visitCapturingConsole(path)`: calls `cy.visit` and, in `onBeforeLoad`, wraps `win.console.error` and `win.console.warn`. Each call is recorded in an array on the window and then passed through to the original method.
- `assertNoConsoleNoise()`: uses `cy.window().should(...)` to fail if any captured call is not known noise. The failure message includes the offending calls as JSON.
- `assertFitsTheScreen(label)`: runs `cy.checkLayout` with the `desktop` viewport and the `overflow` and `clipped` checks.
- `assertRouteIsHealthy(path, pageAnchor)`: the combined check. It runs `cy.trackNetwork()`, visits the path with console capture, waits for `pageAnchor` to exist, calls `cy.settleNetwork()`, then runs the console and layout assertions.
- `isKnownConsoleNoise` (private): the allowlist. It ignores a first argument that is a string and either trims to `Faro` or starts with `[intlify] Not found`.
- `ConsoleCall` and `WindowWithConsoleCapture` (private types) and `CONSOLE_CAPTURE_KEY` (`__resilienceConsoleCalls`): the shape of a captured call and the window property that holds the capture array.

## Relationships
- `tests/e2e/specs/resilience.cy.ts` is the central resilience spec. `src/modules/notes/tests/e2e/resilience.cy.ts` is a module-level spec. Both are neighbors of this file in the dependency graph, and the file header says each shop module's own spec shares these helpers with the central one.
- It depends on the custom Cypress commands `cy.checkLayout`, `cy.trackNetwork` and `cy.settleNetwork`, which are defined elsewhere.

## Notes
- The capture array is a plain property on `win`, not a `cy.spy(...).as(...)` alias. On a cold `vite dev` server, the first navigation can trigger a dependency-discovery reload that discards the window and takes a spy with it. An array reattached synchronously in `onBeforeLoad` has no registration step to lose. In the worst case it is reset to empty, which cannot cause a false failure.
- Keep the noise allowlist short and justified, because each entry is something the spec stops watching. The two current entries are:
  - Grafana Faro's own `console.error` when its collector is unreachable. This fires on every page load under plain `vite dev`, and Faro's logger appends a newline, so `args[0]` is `'Faro\n'`.
  - vue-i18n's lazy-loading `[intlify] Not found '<key>' key in '<locale>' locale messages.` warning.
- `assertRouteIsHealthy` waits with `cy.settleNetwork()` after the anchor appears because the anchor is the page's outer box and exists while the page is still loading.
- `assertRouteIsHealthy` passes `path` as the layout label.
