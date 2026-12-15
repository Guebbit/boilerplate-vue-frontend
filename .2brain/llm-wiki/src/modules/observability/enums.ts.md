---
source: src/modules/observability/enums.ts
source_sha256: 0252c33dd05ded4b43ed3e5f4608c19352f357627ff511b5b6ada7cd64fb1fff
context_sha256: 9000bda96cec669d3926303c089373fe57abbbd20b6c63a6b79c20f658440378
generated_at: 2026-12-14T11:03:55.446719+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/enums.ts

## Purpose
Exposes the runtime enum constants that the observability module's templates branch on. It re-exports them one at a time from the generated API (`@api`). A `.vue` file may not import `@api` itself, so the Vue components get the enums through this file instead. The only enum it covers is the audit trail's outcome filter, which is closed to its set in the URL.

## Key elements
- `ListAuditEntriesOutcome`: a re-export from `@api`. It is the outcome-filter enum for listing audit entries.

## Relationships
- `src/modules/observability/index.ts`: the module barrel publishes these enums. Siblings read them from `@/modules/observability`.
- `src/modules/observability/components/AdminAuditTab.vue`: a consumer of the enum, which it branches on in its template for the audit outcome filter. It most likely gets it through the barrel, because `.vue` files cannot import `@api` directly.

## Notes
- The file contains no logic, only re-exports. Add new enums here as individual named re-exports, not `export *`.
- Import these constants from `@/modules/observability`, not from `@api`.
