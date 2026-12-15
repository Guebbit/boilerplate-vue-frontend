---
source: tests/support/e2e/action-table.ts
generated_at: 2026-12-14T11:55:27.378388+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/action-table.ts

## Purpose
A single Cypress runner for table-driven "this control, answered with a failure or an empty list" rows. Each row is one control with no story arc, so rows live beside their module (`src/modules/<m>/tests/e2e/actions.cy.ts`) and run through this runner. The file names no domain: callers supply rows, and it owns the steps and assertions. It runs under JWT only, because a stubbed answer never reaches the session layer. With `E2E_DESIGN_CAPTURE=true`, the same rows are photographed instead of asserted.

## Key elements
- `ActionKind`: `'form' | 'dialog' | 'row' | 'read' | 'empty' | 'slow'`. It selects which part of the screen the row exercises and which runner handles it.
- `ActionIntercept`: the stubbed request. `method` and `url` are the `cy.intercept` pattern. `operation` is the `openapi.yaml` path, which the declared status is checked against.
- `BodySchema`: any object with `parse(value)`. A Zod schema fits. It validates `emptyBody` before it is served.
- `ActionRow`: one control and its answer. Fields:
  - Shared: `name`, `persona` (an `E2ERole`), `route` (a string or a function yielding a chain), optional `prepare` and `trigger`, `intercept`, `kind`.
  - Failure answer: `status` (default 500), `code` (default `INTERNAL_SERVER_ERROR`), `message`.
  - Failure assertions: `alert`, `control`, `valuesNotCompared`, `dialog`, `listed`.
  - `slow`: `field`, `typed`.
  - `empty`: `emptyBody`, `emptySchema`, `empty` (`copy`, `rows`, optional `pager`, optional `cta`).
- Internal helpers (not exported in the visible portion):
  - `apiRequest`: matches XHR only. A path like `/orders` is also an app page address, and a bare URL pattern would stub that page.
  - `typedValues`: reads every input and textarea value.
  - `visitRoute`: handles a string route or a function route.
  - `stubFailure`: answers with `rejectEnvelope`, aliased `@failure`.
  - `passThrough`: counts requests, aliased `@retry`.
  - `expectFailureHandled`: checks the alert text, that the URL is unchanged, that typed values are preserved, that the dialog or row still exists, and that the control is enabled again.
  - `expectRetryWorks`: checks exactly one 2xx request and that the alert is gone.
- Per-kind runners:
  - `runActionFailure` (form/dialog/row): visit, prepare, stub, trigger, assert, retry.
  - `runReadFailure`: the page's own load fails. It checks the alert and that the activity indicator hides within 10s. It then removes the stub and reloads, and expects an `h1` and no alert.
  - `runEmpty`: serves a 200 with `emptyBody` after schema parsing. It checks the empty copy is visible, rows and pager are absent, and any CTA navigates to its `path`. It throws if `empty` is missing.
  - `runSlowRead`: holds the page's own read back for `SLOW_READ_MS` (2000 ms). It throws if `field` is missing. Typing is refused until the record is in, and a later refetch must not replace what was typed. The rest of this runner is outside the visible portion.

## Relationships
- `./envelope`: provides `expectDeclaredStatus`, `rejectEnvelope` and the `ErrorCode` type. `rejectEnvelope` builds the stubbed failure response.
- `./harness`: provides `skipUnlessSessionMode`.
- `./apply-viewport`: provides `applyViewport`.
- `../scenario-description`: provides the `E2ERole` type used for `persona`.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: provides `expandActionRows` and `PlannedActionShot`. In capture mode this decides which shots a row becomes.
- `src/modules/{api-keys,locales,notes,users,webhooks}/tests/e2e/actions.cy.ts`: the callers. Each passes its own rows to this runner.
- The remaining neighbors (`scripts/lighthouse/summary.ts`, `tests/support/problem-stub.ts`, `tests/unit/scripts/audit/design-stitch.spec.ts`) have no interaction visible in the shown portion.

## Notes
- `trigger` is required for `form`, `dialog` and `row`. `read`, `empty` and `slow` rows have no control to press.
- `valuesNotCompared` is for forms whose controls rewrite their own text on blur, such as an autocomplete that clears its search box. Setting it skips the typed-values comparison, and its text should say what causes the rewrite.
- The row's `status` must be declared by the contract for `intercept.operation`.
- `alert` is a `data-test` name and is wrapped as `[data-test=...]`. By default any `[role=alert]` matches.
- The failure message expected on the page is `message`, then `code`, then `INTERNAL_SERVER_ERROR`.
