---
source: tests/support/e2e/sweep-state.ts
source_sha256: 2889fe2cfd8a164c8cf7075d8281068fe3666c7c1f6bfe4dcf14fb2df45eef28
context_sha256: af49d60422462d785a04493a1c88ff4bc9787093c3c463df367aeb0f6532177b
generated_at: 2026-12-14T08:49:36.053110+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/sweep-state.ts

## Purpose
Shared helper that brings a page into the state a sweep audits: route, viewport size, theme and a `prepare` step. The a11y sweep, layout checks, visual cases and design capture all start from the same place, so these steps live here once.

## Key elements
- `SweepRoute` — a path string, or a function returning a `Cypress.Chainable<string>` (for paths that need the backend to resolve).
- `SweepState` — the description of one case: `route`, optional `prepare` (plain Cypress commands), optional `theme: 'dark'`, optional `viewport` (a `ViewportName`).
- `resolveRoute(route)` — wraps a literal path with `cy.wrap`, or runs the lookup function at call time inside the test.
- `switchToDarkTheme()` — toggles dark theme the way a visitor would, then asserts `.v-application.v-theme--dark` exists. Below the `sm` breakpoint it opens the drawer via the hamburger, clicks the drawer's theme entry and closes the drawer with Escape. At or above `sm` it clicks the app bar toggle.
- `reachState(state)` — the main entry point. In order:
  1. Applies the viewport, if given.
  2. Calls `cy.trackNetwork()`.
  3. Visits the resolved route.
  4. Waits for `h1`.
  5. Calls `cy.settleNetwork()`.
  6. Waits for `.v-btn--loading` and `.v-data-table--loading` to be gone.
  7. Switches to dark theme if requested.
  8. Runs `prepare`.

## Relationships
- `apply-viewport.ts` — `applyViewport` is called first in `reachState` when a viewport is set.
- `scripts/e2e/viewports.ts` — supplies the `ViewportName` type used for the viewport option of a sweep state.
- `src/ui/vuetify/breakpoints.ts` — supplies `BREAKPOINTS`, whose `sm` value decides which theme-toggle path `switchToDarkTheme` takes.
- `a11y-sweep.ts`, `visual-sweep.ts`, `tests/e2e/specs/layout-checks.cy.ts` — neighbors in the graph. The module doc says the a11y sweep, layout checks and visual cases share this setup, so they are its consumers. Their exact call sites are not shown in this file.

## Notes
- `trackNetwork` and `settleNetwork` are custom Cypress commands defined elsewhere, not in this file. `trackNetwork` is deliberately called before the visit so the page's first fetch is counted.
- The loading-state checks (`.v-btn--loading`, `.v-data-table--loading`) pass trivially before the first fetch fires, so the network settle is what prevents auditing an empty page. Loading states dim labels and cells, which axe would report as contrast failures.
- The waits are kept narrow on purpose. A bare `.v-progress-circular` also matches the app shell's permanently mounted, CSS-hidden indicator, so waiting on it would never finish.
- Theme selectors use `data-test` attributes so the Italian-locale sweep finds them too.
- The viewport is applied before the visit so the page lays out for that size from the start instead of reflowing during the audit.
