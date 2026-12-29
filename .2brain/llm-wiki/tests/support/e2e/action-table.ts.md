---
source: tests/support/e2e/action-table.ts
source_sha256: 3860aafd242a5369b3ad07b59b86a30c8d7268c73dfbff755bd5f0296af7448e
context_sha256: bac1ce2ea06db9373b2afdd43153d3017b179643652142a472579f64da6a686f
generated_at: 2026-12-29T06:15:57.762431+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/action-table.ts

## Purpose
A shared Cypress runner for "this control, answered with a failure or an empty list" rows. Each row describes one control with no story arc. Rows live next to their module in `src/modules/<m>/tests/e2e/actions.cy.ts` and run through this runner, so deleting a module deletes its rows. The runner names no domain: callers pass rows, and this file owns the steps and assertions. It runs in jwt mode only, because a stubbed answer never reaches the session layer.

It also has a capture mode. When `E2E_DESIGN_CAPTURE=true` (`expose.designCapture`), the same rows are photographed instead of asserted. `expandActionRows` decides which shots a row becomes, and `cy.captureDesign()` takes them.

## Key elements
- `ActionKind`: `'form' | 'dialog' | 'row' | 'read' | 'empty' | 'slow'`. It says which part of the screen a row exercises.
- `ActionIntercept`: the stubbed request. It has `method`, a `cy.intercept` `url` pattern, and `operation`, the `openapi.yaml` path used to check the declared status.
- `BodySchema`: anything with a `parse(value)` method, such as a Zod schema. It validates `emptyBody`.
- `ActionRow`: one row. Its fields are:
  - `name`, `persona` (an `E2ERole`), `route` (a string or a function returning a chain), `kind`, and `intercept`.
  - Optional `prepare` and `trigger`. `trigger` is required for `form`, `dialog` and `row` rows.
  - Failure fields: `status` (default 500), `code` (default `INTERNAL_SERVER_ERROR`), `message`, `alert`, `control`, `valuesNotCompared`, `dialog` and `listed`.
  - `slow` fields: `field` and `typed`.
  - `empty` fields: `emptyBody`, `emptySchema` and `empty` (selectors for the copy, rows, pager and an optional CTA).
- Internal helpers:
  - `apiRequest` matches only XHR calls, so a path that is also an app page address isn't stubbed into a JSON "page".
  - `typedValues` collects all input and textarea values.
  - `visitRoute` visits the route, whichever way it is spelled.
  - `stubFailure` answers with `rejectEnvelope(...)`.
  - `passThrough` counts retry requests.
  - `expectFailureHandled` asserts the failure was handled well. The alert shows the message, the URL is unchanged, typed values survive, the dialog or row still exists, and the control is enabled again.
  - `expectRetryWorks` removes the stub, triggers again, and expects exactly one 2xx request and the alert gone.
- Per-kind runners:
  - `runActionFailure` runs stub, trigger, assert, unstub, retry.
  - `runReadFailure` stubs the page's own load. It checks the alert, that the spinner (`[data-test=activity-indicator]`, 10 s timeout) hides, and that a reload with the stub removed renders `h1` with no alert.
  - `runEmpty` parses `emptyBody` against `emptySchema` and serves it as a 200. It checks the empty copy is visible, rows and pager are absent, and any CTA navigates to its `path`. It throws if `empty` is missing.
  - `runSlowRead` holds the page's own record read back for `SLOW_READ_MS` (2000). It throws if `field` is missing. Its doc comment says typing is refused until the record is in, and that a later refetch doesn't replace what was typed. The rest of the runner is not visible in the supplied excerpt.

## Relationships
- Imports `expectDeclaredStatus`, `rejectEnvelope` and `ErrorCode` from `./envelope`, which builds the error envelope served by the stub.
- Imports `skipUnlessSessionMode` from `./harness` and `applyViewport` from `./apply-viewport`. The visible excerpt doesn't show how they are used.
- Imports the `E2ERole` type from `../scenario-description` for `persona`.
- Imports `expandActionRows` and `PlannedActionShot` from `scripts/audit/design-manual/scripts/capture-matrix.ts`, which plans the capture-mode shots.
- Consumers: the module specs `src/modules/{api-keys,locales,notes,personal-tokens,users,webhooks}/tests/e2e/actions.cy.ts` supply rows and call this runner.
- `tests/support/problem-stub.ts`, `scripts/lighthouse/summary.ts` and `tests/unit/scripts/audit/design-stitch.spec.ts` are graph neighbors. The visible code shows no direct interaction with them.

## Notes
- Failure alert text is matched against `message ?? code ?? 'INTERNAL_SERVER_ERROR'`.
- The `alert` selector is a `data-test` name that the file wraps as `[data-test=…]`. It falls back to any `[role=alert]`.
- Set `valuesNotCompared` (with a reason) for forms whose controls rewrite their own text on blur, such as an autocomplete. The typed-values check is skipped when it is set.
- `status` must be a status the contract declares for `intercept.operation`.
- Steps are documented in `docs/build/live-e2e.md#the-action-table`.
