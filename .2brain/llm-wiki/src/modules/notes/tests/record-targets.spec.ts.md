---
source: src/modules/notes/tests/record-targets.spec.ts
source_sha256: 875e746b080b5935015dce2c2488c47049933ea329cce32ce3ae4d0dcdaccbb3
context_sha256: d7bf7b21b757fc7cf336dbe842d05235136e7fd28be28ace15210509363d3b3c
generated_at: 2026-12-14T10:56:10.094393+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/record-targets.spec.ts

## Purpose
A Vitest spec verifying that the `note` module declares the staff-page routes for its records. It reads them the way the audit log and notification bell do: through the registry, with only this module installed.

## Key elements
- **`the audit targets note declares`**: an `it.each` suite. It registers the result of `collectModuleAuditTargets([appModule])` via `registerAuditTargets`, then asserts `auditTargetRouteOf('note')` is `'NoteTarget'`.
- **`the event targets note declares`**: an `it.each` suite. It registers the result of `collectModuleEventTargets([appModule])` via `registerEventTargets`, then asserts `eventTargetRouteOf('note.created')` is `'NoteTarget'`.

## Relationships
- Imports the default export of `src/modules/notes/module.ts` (`appModule`). The spec passes it, as the only module, to the collect functions and checks the audit and event targets declared there.

## Notes
- Each case registers targets inside the test body, so the lookup relies on that registration happening first.
- The tables are single-row `it.each` lists, so adding a new audit type or event name means adding a row.
