---
source: src/kernel/audit-flags.ts
source_sha256: 9c6f23b02e3cde463b7827f057041bdca59022762286d87661e21f2a60214692
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:04:26.629529+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/audit-flags.ts

## Purpose
Holds the set of audit flags that the audit log can filter and badge by. The enabled modules' `auditFlags` are installed once at boot through a registration call. This lets the audit log avoid importing the modules that raise the flags. A build without those modules simply has no flag filter, and the observability code names no flags.

## Key elements
- `registerAuditFlags(flags)`: stores the flag names (`readonly string[]`, from `collectModuleAuditFlags`) in module-level state. It replaces the previous value rather than appending.
- `declaredAuditFlags()`: returns the registered flag names, or an empty array if none were registered or no enabled module raises any.
- `registeredFlags` (private): module-level `let`, initially `[]`, in module order.

## Relationships
No graph neighbors. The file has no imports and no dependency-graph links to other files.

## Notes
- Registration is a replace, not a merge. Calling `registerAuditFlags` again discards the earlier flags.
- If `registerAuditFlags` is never called, `declaredAuditFlags()` returns `[]` and the audit log offers no flag filter.
- State is module-global and mutable. Registration is expected once at boot, before anything reads the flags.
