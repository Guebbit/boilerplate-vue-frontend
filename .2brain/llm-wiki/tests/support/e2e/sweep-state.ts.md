---
source: tests/support/e2e/sweep-state.ts
source_sha256: 2889fe2cfd8a164c8cf7075d8281068fe3666c7c1f6bfe4dcf14fb2df45eef28
context_sha256: af49d60422462d785a04493a1c88ff4bc9787093c3c463df367aeb0f6532177b
generated_at: 2026-12-14T12:00:33.223571+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/sweep-state.ts

## Purpose
Gets a page into the state a sweep audits: the route, the viewport size, the theme, and a `prepare` step. The a11y sweep, layout checks, visual cases and design capture all start from this state, so the steps live here once.

## Key elements
- `SweepRoute`: a path string, or a function returning a `Cypress.Chainable<string>` for paths that need the backend to look up.
- `SweepState`: the description of one sweep case.
  - `route`: the path to visit, or a function yielding one.
  - `prepare?`: a function of plain Cypress commands that puts the page in the state to audit.
  - `theme?`: `'dark'` is the only value.
  - `viewport?`: a `ViewportName` from the layout matrix.
- `resolveRoute(route)`: wraps a literal path with `cy.wrap`. A lookup function is called inside the test.
- `switchToDarkTheme()`: toggles the dark theme the way a visitor would, then waits for `.v-application.v-theme--dark`.
  - Below the `sm` breakpoint, it opens the hamburger (`[aria-controls=app-drawer]`), clicks the drawer's theme entry, presses Escape and waits for the drawer to be hidden.
  - Otherwise it clicks `[data-test=theme-toggle]`.
- `reachState(state)`: the main entry point. It does these steps in order:
  1. Applies the viewport, if one is given.
  2. Starts network tracking.
  3. Visits the resolved route.
  4. Waits for `h1`.
  5. Waits for the network to settle.
  6. Waits for no `.v-btn--loading` and no `.v-data-table--loading`.
  7. Switches to the dark theme, if requested.
  8. Runs `prepare`.

## Relationships
- Imports `BREAKPOINTS` from `src/ui/vuetify/breakpoints.ts` to decide, by window width, between the app bar toggle and the drawer toggle.
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`, which defines the layout matrix.
- Calls `applyViewport` from `apply-viewport.ts` to size the window before the visit.
- Its siblings `a11y-sweep.ts` and `visual-sweep.ts`, and the spec `tests/e2e/specs/layout-checks.cy.ts`, are its consumers. They are all sweep or layout checks that start from the same state.

## Notes
- The viewport is applied before the visit so the page lays out for that size from the start instead of reflowing under the audit.
- Network tracking starts before the visit so the page's first fetch is counted. The tracking and settling steps are custom Cypress commands defined elsewhere.
- The waits cover loading states that would cause false results. A button with `.v-btn--loading` has dimmed text that axe would report as a contrast failure. A loading data table does the same. Waiting on `h1` alone would audit a shell.
- The `.v-btn--loading` and `.v-data-table--loading` checks pass trivially before the first fetch fires, so the network settle is the reliable guard.
- The code deliberately does not wait on a bare `.v-progress-circular`. The app shell mounts one permanently, hidden by CSS, so the wait would never finish.
- Theme selectors use `data-test` attributes so the Italian sweep finds them too.
