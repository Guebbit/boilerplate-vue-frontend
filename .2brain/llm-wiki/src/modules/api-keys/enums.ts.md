---
source: src/modules/api-keys/enums.ts
source_sha256: 5453015fbe10580119f7654ee95f67b528de9d5f2ad18312659aa90c86c66590
context_sha256: 3ddb3ba8fd12d47b702697bfb9a801eeb8ba92adb2c2ff71223049e069af5c10
generated_at: 2026-12-14T10:38:13.887467+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/enums.ts

## Purpose
Exposes the runtime enum constants that the api-keys module's templates branch on. It re-exports them one at a time from the generated API (`@api`) because a `.vue` file may not import `@api` directly. The enum it provides is the sort option for the credentials list.

## Key elements
- `ApiKeySortItem`: re-exported from `@api`. It is the sort enum for the credentials list.

## Relationships
- `src/modules/api-keys/index.ts`: the module barrel publishes these enums, so siblings read them from `@/modules/api-keys`.
- `src/modules/api-keys/views/ApiKeysList.vue`: the list view is a `.vue` file and cannot import `@api` itself. It gets the enum through this module.

## Notes
- The file contains only re-exports and no logic. Add new enum constants here one at a time as templates need them.
- Consumers outside the module should import from the barrel (`@/modules/api-keys`), not from this file.
