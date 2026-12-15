---
source: src/ui/composables/use-row-actions.ts
source_sha256: e8dbe32b39265c153b992534d18836bceebf94d3dc7c478ac5729adea1fb88ff
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T11:27:49.788059+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-row-actions.ts

## Purpose
Provides one pipeline for the writes a list row offers (delete, restore, revoke, a status move). It clears the list's blocking alert, runs the write, toasts the success, optionally reloads, and routes any failure into that same alert. A confirmed variant asks the viewer first and runs nothing on a "no".

## Key elements
- `useRowActions(sink)` binds the pipeline to one list's blocking alert and returns `{ run, runConfirmed }`.
- `RowActionErrorSink` is the `report(error)` / `clear()` pair, taken from the caller's `useBlockingError()`.
- `RowActionRequest` has `action` (the write), `success` (an already-translated toast string) and an optional `afterwards` (runs after the toast, e.g. a reload).
- `ConfirmedRowActionRequest` extends it with `confirm` (the already-translated question) and an optional `link`, which reuses `DialogRequest['link']`.
- `run` is for reversible writes such as a restore. It calls `sink.clear()`, then the action, then `addMessage(success)`, then `afterwards`. A failure goes to `sink.report`. The returned promise always settles and never rethrows.
- `runConfirmed` calls `useDialogStore().confirm` with `color: 'error'`. It calls `run` only if the viewer accepted. It is wrapped in `singleFlight`, so a call made while an earlier one is still asking or writing does nothing and returns `undefined`.

## Relationships
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file doesn't import it or call it directly. Logging and reporting reach observability only through the caller's injected error sink.

## Notes
- The `ui` tier may not import observability (see `eslint.config.ts` tier rules). The error sink is injected for that reason, and the caller's `report` does the logging.
- Callers must pass already-translated strings for `success` and `confirm`.
- A destructive confirm question should name its row (per the `DialogRequest` convention).
- `useDialogStore()` is called inside each `runConfirmed` invocation, not at setup time.
