---
source: tests/support/e2e/a11y-sweep.ts
source_sha256: 28bf98d98bafbbf7d08689c619816e350f2be276379c724d24fc4b14c32f9d6f
context_sha256: 797984c57043a7498a98597549afae7419cd6a1b07500f2178568741861053f5
generated_at: 2026-12-24T23:47:03.300017+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-sweep.ts

## Purpose
Provides the shared Cypress sweep that each module's `a11y.cy.ts` uses to audit its own routes with axe at a given authentication level. The file knows no domain routes. Callers pass their own cases, so deleting a module also deletes its accessibility coverage and leaves no orphaned central route list. It also has a capture mode (`E2E_DESIGN_CAPTURE=true`) that photographs the same cases instead of auditing them.

## Key elements
- `A11ySweepCase`: one audited state of a route. Fields:
  - `name`: what a failure reports.
  - `route`: a path with the locale prefix, or a function that resolves one inside the test (for record ids).
  - `prepare?`: Cypress steps that put the page in a state (open a drawer, submit an empty form) after the content wait and before axe.
  - `theme?: 'dark'`: switches the theme through the real toggle.
  - `viewport?`: pins the case to one matrix size.
  - `layout?`: `LayoutCaseOptions` that narrow the layout matrix. These are validated at collection time.
- `A11ySweepRoute`: alias of `SweepRoute`.
- `A11ySweepEntry` (internal): either the terse `[name, route]` tuple or a full `A11ySweepCase`. `toCase` normalizes it.
- `MATRIX_ORDER`: the sizes walked after the first one: desktop, tablet, phone-landscape, phone, phone-small.
- `isNarrow`: true when a size's width is below `BREAKPOINTS.sm`.
- `isTouchScanned`: the touch scan runs once at `phone-small` for matrix cases. Cases pinned to a viewport are scanned at their own size if it is a touch size.
- `auditAt`: runs the checks for one size:
  - `cy.checkLayout` at every size.
  - `checkTargetComfort` at `phone` and `phone-small`.
  - `checkFocusWalk` once, at `phone-small`.
  - `checkPageA11y` (the axe run) at `phone`.
  - `checkTouchReachable` where `isTouchScanned` allows.
  - An extra `overflow`/`clipped` layout pass under the text mode from `TEXT_MODE_AT[size]`, if one is defined.
- `sweepLayout`: loads the case once, then resizes in place through the sizes. A pinned `viewport` case gets that one size. Otherwise `sizesFor(MATRIX_ORDER, layout)` decides. Resizing keeps the state that `prepare` built.
- `captureShot`: reaches the planned state with `reachState`, asserts that the `.v-theme--<theme>` class is present, then calls `cy.captureDesign()` with a manifest (id, case name, viewport, theme, locale, role, `prepared` or `first-paint`).
- `captureA11y`: capture mode. It reads the locales from `Cypress.expose('designCaptureLocales')` (default `DEFAULT_LOCALE`). It expands the cases with `expandCaptureCases` and registers one `it()` per planned shot. Its `beforeEach` visits `/en`, calls `cy.restore()`, and signs in with `cy.loginAs(role)` if a role is given.
- The file's public sweep entry point is declared after the end of the visible content. It takes a label, routes in the terse or full form, and a role.

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies `assertCaseOptions`, `sizesFor`, `TEXT_MODE_AT` and `LayoutCaseOptions`.
- `scripts/e2e/viewports.ts`: supplies `VIEWPORTS` and `ViewportName`.
- `src/ui/vuetify/breakpoints.ts`: supplies `BREAKPOINTS`, used to decide what counts as narrow.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: supplies `expandCaptureCases`, `moduleOfSpec`, `withLocale`, `PlannedShot` and `DEFAULT_LOCALE`. It decides which sizes and themes a case becomes in capture mode.
- `tests/support/e2e/apply-viewport.ts`: `applyViewport` does the in-place resize.
- Sibling support modules `./commands`, `./layout-checks` and `./sweep-state`, plus `../scenario-description` (`E2ERole`), supply the other helpers (`waitForTransitions`, `settleLayout`, `withTextMode`, `reachState`, `resolveRoute`).
- Each module's `src/modules/*/tests/e2e/a11y.cy.ts` (account, api-keys, locales, notes, observability, site, users, webhooks) imports the sweep and supplies its own routes.
- `tests/e2e/specs/a11y.cy.ts` is the cross-cutting coverage spec. Per the header comment, it checks every module's routes against its sweep and fails on any route path that no sweep visits.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` is also listed as a graph neighbor. The visible content shows no interaction with it.

## Notes
- Only `serious` and `critical` axe impacts fail a run, as enforced by `cy.checkPageA11y()`. Every finding is written to `reports/a11y/`.
- `theme`, `viewport` and `prepare` are applied after the content wait and before axe.
- Capture mode reads its flag at spec collection, because the matrix decides how many `it()`s exist. With the flag unset, behavior is unchanged.
- The theme is asserted before each capture so a shot never records the host's OS or stored preference by accident.
- Resizing in place relies on nothing in `src/` reading the width at mount.
