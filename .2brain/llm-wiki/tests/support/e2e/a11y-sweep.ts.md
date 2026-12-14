---
source: tests/support/e2e/a11y-sweep.ts
generated_at: 2026-12-14T08:45:49.827720+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-sweep.ts

## Purpose
Provides the shared Cypress "sweep" that audits a set of routes for accessibility (axe) and layout problems at one authentication level. Each module's own `a11y.cy.ts` supplies its routes, so this file owns only the sweep mechanics and names no domain. That means deleting a module can't leave orphaned routes in a central list. The comment header says a cross-cutting a11y-coverage spec checks that every route in a module's `routes.ts` is visited by some sweep.

## Key elements
- **`A11ySweepCase`**: one audited state of one route. Fields are `name`, `route` (a path with locale prefix, or a function resolved inside the test), and optional `prepare`, `theme: 'dark'`, `viewport` and `layout` (a `LayoutCaseOptions`). `prepare`, `theme` and `viewport` are applied after the content wait and before axe.
- **`A11ySweepRoute`**: alias of `SweepRoute` (a path, or a way to find one once the backend can be asked).
- **`A11ySweepEntry`**: either a terse `[name, route]` tuple or a full case. `toCase` expands the tuple.
- **`MATRIX_ORDER`**: the sizes walked by the layout matrix: desktop, tablet, phone-landscape, phone, phone-small.
- **`isNarrow`**: true when the viewport width is below `BREAKPOINTS.sm`.
- **`TOUCH_SCAN_SIZE`** (`phone-small`) and **`isTouchScanned`**: the touch scan runs once per matrix case, at the narrowest size. A case pinned to a viewport is scanned at that viewport if it is a touch size.
- **`auditAt`**: runs the checks for one size:
  - `cy.checkLayout`.
  - `cy.checkTargetComfort` at `phone` and `phone-small`.
  - `cy.checkFocusWalk` at `phone-small` only.
  - `cy.checkPageA11y` at `phone`.
  - `cy.checkTouchReachable`, where `isTouchScanned` says so.
  - A text-mode re-check (overflow and clipped only) when `TEXT_MODE_AT[size]` is set.
- **`sweepLayout`**: loads the page once, then resizes in place through the sizes (`applyViewport`, `settleLayout`, `waitForTransitions`). A resize keeps the state `prepare` built. A case with its own `viewport` is audited at that single size.
- **`captureShot`**: in capture mode, reaches the state with `reachState`, asserts the `.v-application.v-theme--<theme>` class, then calls `cy.captureDesign()` with a manifest (id, case name, viewport, theme, locale, role, `prepared` or `first-paint` state).
- **`captureA11y`**: capture-mode entry. It reads the `designCaptureLocales` value via `Cypress.expose` (falling back to `DEFAULT_LOCALE`). It also derives the module from `Cypress.spec.relative` and expands the cases with `expandCaptureCases`. It emits one `it()` per planned shot, with `beforeEach` doing `cy.visit('/en')`, `cy.restore()` and an optional `cy.loginAs(role)`.
- The file continues past what was shown, so the final exported sweep function(s) are not documented here.

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies `assertCaseOptions`, `sizesFor`, `TEXT_MODE_AT` and `LayoutCaseOptions`.
- `scripts/e2e/viewports.ts`: supplies `VIEWPORTS` and `ViewportName`.
- `src/ui/vuetify/breakpoints.ts`: supplies `BREAKPOINTS`, whose `sm` value defines which sizes count as narrow.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: supplies `expandCaptureCases`, `moduleOfSpec`, `withLocale`, `DEFAULT_LOCALE` and `PlannedShot`. It decides which sizes, themes and locales a case becomes in capture mode.
- `tests/support/e2e/apply-viewport.ts`: `applyViewport` is used to resize.
- `tests/support/e2e/commands.ts`: `waitForTransitions`.
- `tests/support/e2e/layout-checks.ts`: `settleLayout` and `withTextMode`.
- `tests/support/e2e/sweep-state.ts`: `reachState`, `resolveRoute` and `SweepRoute`.
- `tests/support/scenario-description.ts`: the `E2ERole` type.
- Callers: `src/modules/{admin-key,notes,site}/tests/e2e/a11y.cy.ts` and `tests/e2e/specs/a11y.cy.ts` are the specs that run sweeps.
- `tests/unit/scripts/audit/design-stitch.spec.ts` is also a graph neighbor, but no interaction is visible in the shown portion.

## Notes
- Only `serious` and `critical` axe findings fail a run (see `cy.checkPageA11y()`). Every finding is written to `reports/a11y/`.
- The dark theme is switched through the UI toggle, not by setting Vuetify's theme directly.
- Capture mode (`E2E_DESIGN_CAPTURE=true`, `expose.designCapture`) photographs the cases instead of auditing them: no axe, layout matrix or touch scan. The flag is read at spec collection time because it determines how many `it()`s exist.
- Each case loads once and resizes in place. The comment gives the reason: nothing in `src/` reads the width at mount, and a reload would lose the state `prepare` built.
- Capture shots assert the theme explicitly, so a shot never records the host's OS preference.
