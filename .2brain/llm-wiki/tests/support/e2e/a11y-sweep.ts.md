---
source: tests/support/e2e/a11y-sweep.ts
generated_at: 2026-12-14T11:54:57.041481+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-sweep.ts

## Purpose
Provides the shared Cypress sweep that runs axe accessibility audits over a set of routes at a given authentication level. Each module's own `a11y.cy.ts` passes in its routes, so a deleted module takes its a11y coverage with it instead of leaving orphaned entries in a central list. The file deliberately names no domain, so no module-specific route list lives here. It also has a "capture mode" that photographs the same cases instead of auditing them.

## Key elements
- `A11ySweepCase`: one audited state of one route. Fields:
  - `name`: what a failure reports.
  - `route`: a path with the locale prefix, or a function that resolves one inside the test (for record ids).
  - `prepare`: an optional step, such as opening a drawer or submitting an empty form. It runs after the content wait and before axe.
  - `theme`: an optional `'dark'`, switched on through the toggle.
  - `viewport`: an optional `ViewportName` that pins the case to one size.
  - `layout`: an optional `LayoutCaseOptions` that narrows the layout matrix.
- `A11ySweepRoute`: alias of `SweepRoute` (a path, or a way to find one).
- `A11ySweepEntry` (not exported): either a terse `[name, route]` tuple or a full `A11ySweepCase`. `toCase` expands it.
- `MATRIX_ORDER`: the sizes walked after the first: `desktop`, `tablet`, `phone-landscape`, `phone`, `phone-small`.
- `isNarrow`: true when the viewport width is below `BREAKPOINTS.sm`.
- `isTouchScanned` / `TOUCH_SCAN_SIZE` (`phone-small`): the touch scan runs once per matrix case at the narrowest size. A case pinned to a touch size is scanned at that size.
- `auditAt`: runs the checks for one size:
  - `cy.checkLayout`, always.
  - `cy.checkTargetComfort`, at `phone` and `phone-small`.
  - `cy.checkFocusWalk`, at `phone-small` only.
  - `cy.checkPageA11y` (axe), at `phone` only.
  - `cy.checkTouchReachable`, when `isTouchScanned` is true.
  - A text-mode layout pass (`overflow` and `clipped` checks) when `TEXT_MODE_AT[size]` is set.
- `sweepLayout`: loads each case once, then resizes in place through `applyViewport`, `settleLayout` and `waitForTransitions`. Resizing keeps the state that `prepare` built. A case with a `viewport` is checked only at that size. Otherwise the sizes come from `sizesFor(MATRIX_ORDER, layout)`.
- `captureShot`: reaches the state with `reachState`, resolves the route with `resolveRoute` and `withLocale`, and asserts the `.v-theme--<theme>` class. It then calls `cy.captureDesign` with a manifest entry. The state is `prepared` or `first-paint`, and the role defaults to `anonymous`.
- `captureA11y`: capture mode. It reads the `designCaptureLocales` expose value (comma-separated, falling back to `DEFAULT_LOCALE`) and expands the cases into planned shots with `expandCaptureCases`. It creates one `it()` per shot inside a `design capture — <label>` describe. Each test visits `/en`, runs `cy.restore()`, and signs in with `cy.loginAs(role)` when a role is given.
- The exported sweep entry point that takes `label`, `routes` and a role is cut off in the content I was given, so it isn't documented here.

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies `assertCaseOptions`, `sizesFor`, `TEXT_MODE_AT` and the `LayoutCaseOptions` type.
- `scripts/e2e/viewports.ts`: supplies `VIEWPORTS` and `ViewportName`.
- `src/ui/vuetify/breakpoints.ts`: supplies `BREAKPOINTS`, used to decide whether a size counts as narrow.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: supplies `DEFAULT_LOCALE`, `expandCaptureCases`, `moduleOfSpec`, `withLocale` and `PlannedShot`. It decides which sizes, themes and locales each case becomes in capture mode.
- `tests/support/e2e/apply-viewport.ts`: supplies `applyViewport`, used to resize in place.
- Per-module specs (`src/modules/*/tests/e2e/a11y.cy.ts` for account, api-keys, locales, notes, observability, site, users and webhooks) and `tests/e2e/specs/a11y.cy.ts` call this sweep with their own routes.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` is also a graph neighbour. The visible content does not show how it interacts with this file.
- Other imports: `waitForTransitions` from `./commands`, `settleLayout` and `withTextMode` from `./layout-checks`, `reachState` and `resolveRoute` from `./sweep-state`, and the `E2ERole` type from `../scenario-description`.

## Notes
- Only `serious` and `critical` axe impacts fail a run (see `cy.checkPageA11y()`). Every finding is written to `reports/a11y/`.
- `prepare`, `viewport` and `theme` are applied after the content wait and before axe.
- Dark theme is switched through the toggle, not by setting Vuetify's theme directly, so the audit only covers states a visitor can reach.
- `E2E_DESIGN_CAPTURE=true` (`expose.designCapture`) turns on capture mode: no axe, layout matrix or touch scan. The flag is read at spec collection time because it decides how many `it()`s exist.
- Layout opt-out reasons are validated at collection time (`assertCaseOptions`).
- The file must not name any domain or module routes. Doing so would recreate the central coupling that the per-module split removed.
