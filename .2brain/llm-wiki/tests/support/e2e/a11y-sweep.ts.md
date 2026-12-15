---
source: tests/support/e2e/a11y-sweep.ts
source_sha256: 28bf98d98bafbbf7d08689c619816e350f2be276379c724d24fc4b14c32f9d6f
context_sha256: bac67b2dadbe1927bccf493fc1bd9cc8a54c8c6c128ea252073d698d750c6b88
generated_at: 2026-12-15T05:24:57.089925+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-sweep.ts

## Purpose
Defines the shared accessibility sweep that each module's e2e spec uses to audit its own routes. The sweep belongs to the modules, not to a central route list. That way deleting a module cannot leave orphaned a11y routes behind. A cross-cutting a11y-coverage spec checks that every route in each module's `routes.ts` is visited by some sweep. The file names no domain. Callers pass their own routes, and this file owns only the sweep mechanics.

## Key elements
- **`A11ySweepCase`**: one audited state of one route. Fields:
  - `name`: what a failure reports.
  - `route`: a path with the locale prefix, or a function that resolves one inside the test (for example to embed a record id found via `cy.subjectId()`).
  - `prepare?`: Cypress steps that put the page in a state, such as opening a drawer or submitting an empty form.
  - `theme?: 'dark'`: switches the theme through the real toggle.
  - `viewport?`: pins the case to one matrix size.
  - `layout?`: `LayoutCaseOptions` that narrow the layout matrix or allow specific elements.
- **`A11ySweepRoute`**: alias of `SweepRoute`, either a path or a way to find one.
- **`A11ySweepEntry`** (internal): either a terse `[name, route]` tuple or a full case. `toCase` expands it.
- **`MATRIX_ORDER`**: the sizes walked in order: desktop, tablet, phone-landscape, phone, phone-small.
- **`isNarrow`**: true when the viewport width is below `BREAKPOINTS.sm`.
- **`TOUCH_SCAN_SIZE`**: set to `phone-small`.
- **`isTouchScanned`**: decides whether the touch scan runs for a case at a size. Matrix cases scan once, at `TOUCH_SCAN_SIZE`. Pinned cases scan at their own size if it is a touch viewport.
- **`auditAt(case, size)`**: runs the checks for one size:
  - `cy.checkLayout`.
  - `checkTargetComfort` at `phone` and `phone-small`.
  - `checkFocusWalk` once, at `phone-small`.
  - `checkPageA11y` (axe) at `phone`.
  - `checkTouchReachable`, when `isTouchScanned` allows it.
  - An extra text-mode layout check (`overflow` and `clipped` only) when `TEXT_MODE_AT[size]` defines a mode.
- **`sweepLayout(case, first)`**: walks the sizes for a case. It resizes in place with `applyViewport`, `settleLayout` and `waitForTransitions`, instead of reloading. This keeps the state `prepare` built. A case with a `viewport` audits only that one size.
- **`captureShot`** and **`captureA11y`**: capture mode. Instead of auditing, these generate one `it()` per planned shot (size, theme, locale). Each shot reaches its state through `reachState`, asserts the `.v-theme--<theme>` class, then calls `cy.captureDesign()` with a manifest record. The record has the role and a state of `prepared` or `first-paint`.
- The exported sweep entry points that take a label, routes and a role are cut off in the supplied source, so they are not documented here.

## Relationships
- **`scripts/e2e/layout-findings.ts`**: supplies `assertCaseOptions`, `sizesFor`, `TEXT_MODE_AT` and `LayoutCaseOptions`.
- **`scripts/e2e/viewports.ts`**: supplies `VIEWPORTS` and `ViewportName`.
- **`src/ui/vuetify/breakpoints.ts`**: supplies `BREAKPOINTS`, used to decide whether a size is narrow.
- **`scripts/audit/design-manual/scripts/capture-matrix.ts`**: supplies `expandCaptureCases`, `moduleOfSpec`, `withLocale`, `DEFAULT_LOCALE` and `PlannedShot`. These decide which shots each case becomes.
- **`tests/support/e2e/apply-viewport.ts`**: `applyViewport` does the in-place resize.
- **`tests/support/e2e/commands.ts`**: `waitForTransitions`.
- **`tests/support/e2e/layout-checks.ts`**: `settleLayout` and `withTextMode`.
- **`tests/support/e2e/sweep-state.ts`**: `reachState`, `resolveRoute` and `SweepRoute`.
- **`tests/support/scenario-description.ts`**: the `E2ERole` type.
- **Spec consumers**: the per-module `a11y.cy.ts` files under `admin-key`, `notes` and `site`, plus `tests/e2e/specs/a11y.cy.ts`, are the specs that use the sweep.
- **`tests/unit/scripts/audit/design-stitch.spec.ts`**: listed as a graph neighbor, but the supplied source shows no direct interaction.

## Notes
- **Failure threshold**: a run fails only on `serious` and `critical` axe findings (see `cy.checkPageA11y()`). All findings are written to `reports/a11y/`.
- **When `prepare`, `theme` and `viewport` apply**: after the content wait and before axe.
- **Capture flag**: capture mode is switched on by `E2E_DESIGN_CAPTURE=true` (`expose.designCapture`). It is read at spec collection time, because the matrix decides how many `it()`s exist. In capture mode there is no axe, no layout matrix and no touch scan.
- **Capture locales**: they come from `Cypress.expose('designCaptureLocales')`, a comma-separated string. If it is unset, the sweep uses `DEFAULT_LOCALE`.
- **Capture theme check**: the default theme is the visitor's stored choice or the OS preference, so capture asserts the theme instead of trusting it.
- **Resize assumption**: resizing in place relies on nothing in `src/` reading the viewport width at mount.
