---
source: src/ui/composables/use-row-actions.ts
source_sha256: e8dbe32b39265c153b992534d18836bceebf94d3dc7c478ac5729adea1fb88ff
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:30:36.324747+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-row-actions.ts

## Purpose

Provides a single pipeline for the writes a list row offers (delete, restore, revoke, a status move). It clears the list's blocking alert, runs the write, toasts the success, optionally reloads, and routes any failure into that same alert. A confirmed variant asks the user first and does nothing on a "no".

## Key elements

- `useRowActions(sink)`: composable that binds the pipeline to one list's error alert and returns `{ run, runConfirmed }`.
- `RowActionErrorSink`: the `{ report, clear }` pair the caller supplies, taken from its own `useBlockingError()`.
- `RowActionRequest`: `action` (the write), `success` (already-translated toast text) and optional `afterwards` (runs after the toast, e.g. a reload).
- `ConfirmedRowActionRequest`: extends `RowActionRequest` with `confirm` (already-translated question) and an optional `link` (`DialogRequest['link']`).
- `run`: calls `sink.clear()`, then runs `action`, `addMessage(success)` and `afterwards`. It catches any error and passes it to `sink.report`, so the returned promise always settles and never rejects. Meant for reversible writes such as a restore.
- `runConfirmed`: wraps the confirm-then-run flow in `singleFlight`. It opens a confirm dialog with `color: 'error'` and runs `run` only if the user accepted. A call made while an earlier one is still pending returns `undefined`.
- `UseRowActionsReturn`: the return type of `useRowActions`.

## Relationships

- `src/infrastructure/utils/logger.ts`: not imported here. The file keeps observability out of the `ui` layer and leaves reporting to the caller's `report` function, which is where a logger-style observability dependency would be used.

## Notes

- The confirm dialog store is resolved inside each `runConfirmed` invocation, not at composable setup.
- Success and confirm strings must be translated before they are passed in.
- `link` is only added to the dialog request when it is provided.
- A failure in the write, the toast or `afterwards` all land in the alert. Nothing is rethrown.
