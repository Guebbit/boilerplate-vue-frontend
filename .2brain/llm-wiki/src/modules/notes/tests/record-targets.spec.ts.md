---
source: src/modules/notes/tests/record-targets.spec.ts
source_sha256: 875e746b080b5935015dce2c2488c47049933ea329cce32ce3ae4d0dcdaccbb3
context_sha256: d7bf7b21b757fc7cf336dbe842d05235136e7fd28be28ace15210509363d3b3c
generated_at: 2026-12-14T08:24:19.528389+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/record-targets.spec.ts

## Purpose
A Vitest spec checking that the `note` module declares the staff-page routes for its own records. It reads them the way the audit log and the notification bell do: through the kernel registry, with only this module installed.

## Key elements
- **`the audit targets note declares`**: an `it.each` suite. It registers the audit targets collected from `[appModule]` and asserts that `auditTargetRouteOf('note')` returns `'NoteTarget'`.
- **`the event targets note declares`**: an `it.each` suite. It registers the event targets collected from `[appModule]` and asserts that `eventTargetRouteOf('note.created')` returns `'NoteTarget'`.
- **Imports**:
  - `collectModuleAuditTargets` and `collectModuleEventTargets` from `src/kernel/registry.ts`.
  - `registerAuditTargets`, `registerEventTargets`, `auditTargetRouteOf` and `eventTargetRouteOf` from `src/kernel/record-routes.ts`.

## Relationships
- Imports the default export of `src/modules/notes/module.ts` (`appModule`). The spec passes that module alone to the kernel collectors, so it verifies the audit and event target declarations in that module.
- Depends on the kernel registry (`collect*` functions) and `record-routes` (`register*` and `*RouteOf` functions) to do the lookups.

## Notes
- Each case calls the register function inside the test body, so the lookup relies on that registration running first.
- Both tables are single-row `it.each` lists. A new target means adding a row, such as `[type, route]` or `[eventName, route]`.
- Both the audit type and the event map to the same route name, `NoteTarget`.
