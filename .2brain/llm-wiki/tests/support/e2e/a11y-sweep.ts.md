---
source: tests/support/e2e/a11y-sweep.ts
source_sha256: 28bf98d98bafbbf7d08689c619816e350f2be276379c724d24fc4b14c32f9d6f
context_sha256: 32bf837eb58146e37bf9bd1ced5290ead41d508bab8af2c16f48f485a1ac7c1d
generated_at: 2026-12-29T06:15:45.386972+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-sweep.ts

## Purpose
Provides the shared accessibility (axe) sweep that each module's e2e spec uses to audit its own routes, at one authentication level. It exists so route lists live with their modules instead of in one central spec. Deleting a module then can't leave orphaned routes behind. The file names no domain. Callers pass their routes and this file owns only the sweep. It also has a "capture mode" that photographs the same cases instead of auditing them.

## Key elements
- `A11ySweepCase`: one audited state of one route. Fields:
  - `name`: what a failure reports.
  - `route`: a path with locale prefix, or a function that resolves one at test time (see `cy.subjectId()`).
  - `prepare`: a Cypress step that sets up page state, such as opening a drawer or submitting an empty form.
  - `theme`: only `'dark'`, switched through the real toggle.
  - `viewport`: pins the case to one matrix size.
  - `layout`: `LayoutCaseOptions` that narrow the layout matrix or allow specific elements.
- `A11ySweepRoute`: alias of `SweepRoute`.
- `A11ySweepEntry`: either a `[name, route]` tuple or a full case. `toCase` expands the tuple form.
- `MATRIX_ORDER`: the sizes walked after the first: desktop, tablet, phone-landscape, phone, phone-small.
- `isNarrow`: true when the viewport width is below `BREAKPOINTS.sm`.
- `isTouchScanned`: decides whether the touch scan runs.
  - Unpinned cases are scanned only at `phone-small`.
  - Pinned cases are scanned at their size if that size is a touch size.
- `auditAt(case, size)`: runs the checks for one size:
  - `cy.checkLayout`.
  - `cy.checkTargetComfort` at `phone` and `phone-small`.
  - `cy.checkFocusWalk` at `phone-small` only.
  - `cy.checkPageA11y` at `phone`.
  - `cy.checkTouchReachable` where `isTouchScanned` allows it.
  - A second `checkLayout` pass (`overflow` and `clipped` only) under the text mode from `TEXT_MODE_AT[size]`, when one exists.
- `sweepLayout(case, first)`: loads the case once, then resizes in place through the matrix. A resize keeps the state `prepare` built, which a reload would lose. Pinned cases use only their own size.
- `captureShot` and `captureA11y`: capture mode.
  - `captureA11y` expands cases into planned shots with `expandCaptureCases`, using locales from `Cypress.expose('designCaptureLocales')` or `DEFAULT_LOCALE`.
  - It emits one `it()` per shot inside a `design capture — <label>` describe.
  - Each `beforeEach` visits `/en`, runs `cy.restore()`, and logs in via `cy.loginAs(role)` if a role is given.
  - `captureShot` reaches the state, asserts the `.v-theme--<theme>` class is present, then calls `cy.captureDesign()` with a manifest.

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies `assertCaseOptions`, `sizesFor`, `TEXT_MODE_AT` and `LayoutCaseOptions`.
- `scripts/e2e/viewports.ts`: supplies `VIEWPORTS` and `ViewportName`.
- `src/ui/vuetify/breakpoints.ts`: supplies `BREAKPOINTS`, used for the narrow-size test.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: supplies `expandCaptureCases`, `moduleOfSpec`, `withLocale`, `DEFAULT_LOCALE` and `PlannedShot` for capture mode.
- Sibling support files `./apply-viewport`, `./commands`, `./layout-checks` and `./sweep-state` supply `applyViewport`, `waitForTransitions`, `settleLayout`, `withTextMode`, `reachState`, `resolveRoute` and `SweepRoute`. The role type comes from `../scenario-description`.
- The per-module `src/modules/*/tests/e2e/a11y.cy.ts` specs (account, api-keys, locales, notes, observability, personal-tokens, site, users, webhooks) and `tests/e2e/specs/a11y.cy.ts` import this file to run their sweeps.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` is also a graph neighbor. Nothing in the visible content shows how it interacts with this file.

## Notes
- A run fails only on `serious` and `critical` axe findings (via `cy.checkPageA11y()`). All findings are written to `reports/a11y/`.
- `viewport`, `theme` and `prepare` are applied after the content wait and before axe.
- Capture mode is switched on by `E2E_DESIGN_CAPTURE=true` (`expose.designCapture`). It is read at spec collection time because it decides how many `it()`s exist. With the flag unset, nothing changes.
- A cross-cutting a11y-coverage spec parses each module's `routes.ts` and fails on any route path that no sweep visits.
- `A11ySweepCase.layout` options are validated at collection time, and `assertCaseOptions` is imported for that. The part of the file that does this is not shown in the excerpt.
