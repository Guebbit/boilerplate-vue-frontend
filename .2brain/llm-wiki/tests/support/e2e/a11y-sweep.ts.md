---
source: tests/support/e2e/a11y-sweep.ts
source_sha256: 28bf98d98bafbbf7d08689c619816e350f2be276379c724d24fc4b14c32f9d6f
context_sha256: 2d62bf2f1a4fc8db788c465bb46862f9e29687bb6a3bc71f85f2549c76021966
generated_at: 2026-12-24T23:24:57.688277+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-sweep.ts

## Purpose
Provides the shared Cypress "sweep" used by each module's e2e a11y spec. A sweep audits a set of routes at one authentication level with axe, and also runs the layout, touch and focus checks. It knows no domain. Callers pass their own routes, so deleting a module also deletes its accessibility coverage and leaves no orphaned central route list. A cross-cutting a11y-coverage spec checks that every route in each module's `routes.ts` is visited by some sweep.

## Key elements
- `A11ySweepCase`: one audited state of a route. Fields:
  - `name`
  - `route`: a path with locale prefix, or a function that resolves one at test time (see `cy.subjectId()`).
  - `prepare?`: Cypress steps that put the page in a state, such as an open drawer or a form showing errors.
  - `theme?: 'dark'`: switches the theme through the toggle.
  - `viewport?`: pins a matrix size.
  - `layout?`: `LayoutCaseOptions` that narrow the matrix or allow specific elements.
- `A11ySweepRoute`: alias of `SweepRoute`.
- `A11ySweepEntry`: either a terse `[name, route]` tuple or a full case. `toCase` expands tuples.
- `MATRIX_ORDER`: the size order the sweep walks: desktop, tablet, phone-landscape, phone, phone-small.
- `isNarrow`: true when a viewport is narrower than `BREAKPOINTS.sm`.
- `isTouchScanned`: decides whether the touch scan runs.
  - A case with no pinned viewport is scanned once, at `phone-small`.
  - A pinned case is scanned at its own size if that size is touch.
- `auditAt`: the checks for one size.
  - `cy.checkLayout` runs at every size.
  - `cy.checkTargetComfort` runs at `phone` and `phone-small`.
  - `cy.checkFocusWalk` runs at `phone-small`.
  - `cy.checkPageA11y` (axe) runs at `phone`.
  - `cy.checkTouchReachable` runs where `isTouchScanned` says so.
  - Sizes with an entry in `TEXT_MODE_AT` get an extra overflow/clipped layout check inside `withTextMode`.
- `sweepLayout`: loads the case once, then resizes in place through the sizes from `sizesFor`. It uses `applyViewport`, `settleLayout` and `waitForTransitions`, so state built by `prepare` survives. A case with a pinned viewport is audited at that one size only.
- `captureShot`: capture-mode helper.
  - It reaches the state with `reachState`, resolving the route and applying the shot's locale via `withLocale`.
  - It asserts the `.v-theme--<theme>` class on `.v-application`.
  - It then calls `cy.captureDesign()`.
- `captureA11y`: capture mode.
  - It reads `designCaptureLocales` from `Cypress.expose`.
  - It expands the cases with `expandCaptureCases` and `moduleOfSpec`.
  - It emits one `it()` per planned shot inside a `design capture — <label>` describe.
  - Each test visits `/en`, runs `cy.restore()`, and runs `cy.loginAs(role)` if a role is given.
- The file continues past what was provided, with a public function taking `label` and `routes`. Its details are not covered here.

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies `assertCaseOptions`, `sizesFor`, `TEXT_MODE_AT` and `LayoutCaseOptions`.
- `scripts/e2e/viewports.ts`: supplies `VIEWPORTS` and `ViewportName`.
- `src/ui/vuetify/breakpoints.ts`: supplies `BREAKPOINTS`, used to decide which sizes are narrow.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: supplies `expandCaptureCases`, `moduleOfSpec`, `withLocale`, `DEFAULT_LOCALE` and `PlannedShot`. It decides which sizes and themes a case becomes in capture mode.
- `tests/support/e2e/apply-viewport.ts`, `commands.ts`, `layout-checks.ts`, `sweep-state.ts`: provide `applyViewport`, `waitForTransitions`, `settleLayout` and `withTextMode`, plus `reachState`, `resolveRoute` and `SweepRoute`.
- `tests/support/scenario-description.ts`: supplies the `E2ERole` type.
- The per-module specs (`src/modules/{admin-key,notes,site}/tests/e2e/a11y.cy.ts`) and `tests/e2e/specs/a11y.cy.ts` call this sweep with their own routes.

## Notes
- Only `serious` and `critical` axe findings fail a run (via `cy.checkPageA11y()`). Every finding is written to `reports/a11y/`.
- `prepare`, `theme` and `viewport` are applied after the content wait and before axe.
- Dark theme is switched through the toggle, not by setting Vuetify's theme directly, so the sweep only audits states a visitor can reach.
- Resizing in place instead of reloading is deliberate. It keeps the `prepare` state, and it relies on nothing in `src/` reading the width at mount.
- `E2E_DESIGN_CAPTURE=true` (`expose.designCapture`) switches to photographing instead of auditing, with no axe, layout matrix or touch scan. The flag is read at spec collection time, because it determines how many `it()`s exist.
- `captureShot` asserts the theme because the default theme follows the visitor's stored choice or the OS preference. A shot must not record whatever the host happens to prefer.
