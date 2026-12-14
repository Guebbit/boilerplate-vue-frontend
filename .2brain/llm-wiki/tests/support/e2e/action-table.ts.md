---
source: tests/support/e2e/action-table.ts
source_sha256: 3860aafd242a5369b3ad07b59b86a30c8d7268c73dfbff755bd5f0296af7448e
context_sha256: ccbff8a4bdbd019201c456ec937e4dede88f6d733968e3cede775b9caa21fae7
generated_at: 2026-12-14T08:46:19.038191+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/action-table.ts

## Purpose
A single Cypress runner for "this control, answered with a failure or an empty list" rows. Modules declare rows next to their own code (`src/modules/<m>/tests/e2e/actions.cy.ts`), and this file owns the steps and assertions, so it names no domain. It runs for the jwt session mode only, because a stubbed answer never reaches the session layer. With `E2E_DESIGN_CAPTURE=true` the same rows are photographed instead of asserted (the loading state with the request held open, then the resulting error or empty state).

## Key elements
- `ActionKind`: `'form' | 'dialog' | 'row' | 'read' | 'empty' | 'slow'`. It selects which part of the screen a row exercises and which runner handles it.
- `ActionIntercept`: the stubbed request. `method`, a `cy.intercept` `url` pattern, and `operation` (the `openapi.yaml` path, used to check the status against the contract).
- `BodySchema`: a `{ parse }` shape (a Zod schema fits) that `emptyBody` is validated against before it is served.
- `ActionRow`: one control and its answer.
  - Core fields: `name`, `persona` (`E2ERole`), `route` (a string or a function returning a chainable), `prepare?`, `trigger?`, `intercept`, `kind`.
  - Failure fields: `status` (default 500), `code` (default `INTERNAL_SERVER_ERROR`), `message`, `alert`, `control`, `valuesNotCompared`.
  - Kind-specific fields: `dialog`, `listed`, `field`, `typed`, `emptyBody`, `emptySchema`, `empty` (`copy`, `rows`, `pager?`, `cta?`).
- Internal helpers (not exported):
  - `apiRequest` builds the matcher with `resourceType: 'xhr'`.
  - `typedValues` collects all input and textarea values.
  - `visitRoute`, `stubFailure` and `passThrough` (a counting pass-through) handle setup.
  - `expectFailureHandled` and `expectRetryWorks` hold the shared assertions.
- Per-kind runners:
  - `runActionFailure`: used for `form`, `dialog` and `row`. It visits, prepares, stubs, triggers, asserts, unstubs and retries.
  - `runReadFailure`: the page's own load fails. It asserts the alert, waits for the spinner to hide, then reloads with the stub removed.
  - `runEmpty`: serves a schema-checked 200 empty body and asserts the empty copy, no rows, no pager, and a CTA that navigates to its `path`.
  - `runSlowRead`: holds the page's record read back by `SLOW_READ_MS` (2000 ms). It checks that typing is refused until the record arrives and that a later refetch doesn't replace typed text.
- The visible part of the file ends partway through `runSlowRead`. Any exported entry point that dispatches rows to these runners is not shown here.

## Relationships
- `./envelope`: provides `rejectEnvelope` (builds the stubbed error response), `expectDeclaredStatus` and the `ErrorCode` type.
- `./harness`: provides `skipUnlessSessionMode`, which supports the jwt-only behaviour.
- `./apply-viewport`: provides `applyViewport`, imported for use in the part of the file beyond what is shown.
- `../scenario-description`: provides the `E2ERole` type for `persona`.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: provides `expandActionRows` and `PlannedActionShot`, which turn rows into capture shots in design-capture mode.
- `src/modules/notes/tests/e2e/actions.cy.ts`: a module-side caller that supplies rows.
- `tests/support/problem-stub.ts`, `scripts/lighthouse/summary.ts` and `tests/unit/scripts/audit/design-stitch.spec.ts` are graph neighbors. Nothing in the visible content shows how they interact with this file.

## Notes
- The matcher is restricted to XHR on purpose. A path like `/orders` is also the app's own page address, and a bare URL pattern would stub that page into a JSON "page".
- A `read` row stubs before visiting, so the page's own load is the failing request. Other failure kinds visit and prepare first, then stub.
- Retry checks send exactly one request, expect a 2xx, and expect the alert to be gone. The `trigger` therefore runs twice per row.
- `trigger` is required for `form`, `dialog` and `row`. `read`, `empty` and `slow` rows have no control to press.
- `valuesNotCompared` documents why a form's typed values are skipped after a failure, for example an autocomplete that clears its search box. Set it to a reason, because the comparison is skipped whenever it is defined.
- `empty` and `slow` rows throw descriptive errors if `empty` or `field` is missing.
- The alert text assertion falls back from `message` to `code` to `INTERNAL_SERVER_ERROR`.
- Steps are documented in `docs/index.md`.
