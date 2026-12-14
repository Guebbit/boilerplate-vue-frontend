---
source: src/kernel/audit-flags.ts
source_sha256: 9c6f23b02e3cde463b7827f057041bdca59022762286d87661e21f2a60214692
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:16:16.937163+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/audit-flags.ts

## Purpose
Holds the set of audit flags that the audit log can filter and badge by. The enabled modules' `auditFlags` are installed once at boot rather than imported, because the audit log may not import the modules that raise the flags. A build without those modules therefore has no flag filter, and the observability code never names a specific flag.

## Key elements
- `registerAuditFlags(flags)`: stores the given flag names in module-level state. It replaces any previous value rather than appending. The flags are expected to come from `collectModuleAuditFlags`.
- `declaredAuditFlags()`: returns the registered flag names as a readonly array. It is empty when no enabled module raises a flag.

## Relationships
No dependency-graph neighbors; the file imports nothing and no graph-linked file is known to use it.

## Notes
- If `registerAuditFlags` is never called, the audit log offers no flag filter.
- State is a private module-level `let` that starts as `[]`. Calling `registerAuditFlags` again overwrites it.
- The file's doc comment says the flags are installed at boot from `main.ts`, in the same way `record-routes.ts` installs the audit targets.
