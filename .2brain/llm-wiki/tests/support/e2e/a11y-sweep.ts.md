---
source: tests/support/e2e/a11y-sweep.ts
generated_at: 2026-12-19T06:29:52.811633+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-sweep.ts

## Purpose
Provides the shared Cypress sweep that runs axe accessibility audits (plus layout, touch and focus checks) over a set of routes at one authentication level. Each module's own `a11y.cy.ts` supplies its routes, so the accessibility coverage is deleted together with the module and no central route list can go stale. The file deliberately knows no domain routes. It also has a "design capture" mode that photographs the same cases instead of auditing them.

## Key elements
- `A11ySweepCase`: one audited state of one route. Its fields are:
  - `name`
  - `route`: a path with the locale prefix, or a function that resolves one at test time.
  - `prepare`: an optional step such as opening a drawer or submitting an empty form.
  - `theme`: `'dark'`, switched through the toggle.
  - `viewport`: a `ViewportName`.
  - `layout`: `LayoutCaseOptions` that narrow the layout matrix.
- `A11ySweepRoute`: an alias of `SweepRoute`, which is a path or a way to find one.
- `A11ySweepEntry` (internal): the terse `[name, route]` tuple or a full case. `toCase` expands it into a full case.
- `MATRIX_ORDER`: the sizes walked after the first: desktop, tablet, phone-landscape, phone, phone-small.
- `isNarrow`: true when the viewport width is below `BREAKPOINTS.sm`.
- `TOUCH_SCAN_SIZE`, `isTouchScanned`: the touch scan runs once, at `phone-small`. A case pinned to a touch viewport is scanned at that viewport instead.
- `auditAt(case, size)`: runs the checks for one size:
  - `cy.checkLayout` at every size.
  - `cy.checkTargetComfort` at phone sizes.
  - `cy.checkFocusWalk` at `phone-small`.
  - `cy.checkPageA11y` at `phone`.
  - `cy.checkTouchReachable` where `isTouchScanned` allows.
  - A text-mode layout re-check (overflow and clipped only) where `TEXT_MODE_AT` defines a mode for the size.
- `sweepLayout(case, first)`: resizes in place across `sizesFor(MATRIX_ORDER, case.layout)`. It uses `applyViewport`, `settleLayout` and `waitForTransitions`. A case with its own `viewport` is audited only at that size.
- `captureShot` and `captureA11y`: capture mode. `captureA11y` expands the cases with `expandCaptureCases` into one `it()` per planned shot. Locales come from `Cypress.expose('designCaptureLocales')` and default to `DEFAULT_LOCALE`. Each shot calls `reachState`, asserts the `.v-theme--<theme>` class, then calls `cy.captureDesign`.
- The exported sweep functions that wrap these helpers lie beyond the visible part of the file.

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies `assertCaseOptions`, `sizesFor`, `TEXT_MODE_AT` and `LayoutCaseOptions`.
- `scripts/e2e/viewports.ts`: supplies `VIEWPORTS` and `ViewportName`.
- `src/ui/vuetify/breakpoints.ts`: supplies `BREAKPOINTS`, used for the narrow-size test.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: supplies `expandCaptureCases`, `moduleOfSpec`, `withLocale`, `PlannedShot` and `DEFAULT_LOCALE`, which decide which sizes, themes and locales a case becomes in capture mode.
- `tests/support/e2e/apply-viewport.ts`: supplies `applyViewport`, which resizes the page.
- `./sweep-state`, `./layout-checks`, `./commands` and `../scenario-description` supply the route and state helpers, the layout and text-mode helpers, `waitForTransitions`, and the `E2ERole` type.
- Per-module `src/modules/*/tests/e2e/a11y.cy.ts` specs (account, api-keys, locales, notes, observability, site, users, webhooks) and `tests/e2e/specs/a11y.cy.ts` import this file. Each passes its own routes.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` is also linked to this file in the dependency graph. The visible content does not show how.

## Notes
- Only `serious` and `critical` axe impacts fail a run. All findings are written to `reports/a11y/`.
- `viewport`, `theme` and `prepare` are applied after the content wait and before axe, so the audit sees the state a visitor actually reaches.
- Layout resizes happen in place, not by reloading. This keeps the state `prepare` built, and nothing in `src/` reads the width at mount.
- Capture mode is enabled by `E2E_DESIGN_CAPTURE=true` (`expose.designCapture`). The flag is read at spec collection time, because the matrix decides how many `it()`s exist. With the flag unset, behavior does not change.
- In capture mode, each shot asserts its theme so a shot never records the host's preferred theme.
- A separate a11y-coverage cross-cutting spec checks each module's route list against its sweep and fails on any route path no sweep visits.
