---
source: src/modules/api-keys/routes.ts
source_sha256: fa03a84a912b43e0d9472819f520d1f009d57ff5d7ebccae093a15625f0ce756
context_sha256: 680544f9260935364db11836cd88b802bad506ed4db0af2ae20ad31f299270b1
generated_at: 2026-12-14T10:38:42.201265+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/routes.ts

## Purpose
Defines the route table for the api-keys module. It has two screens: a list page and a create ("mint") page. There is no edit route and no detail route. The file's header comment says a credential's name, permissions and expiry are fixed at mint time, there is no `PATCH`, and every field fits in a list row.

## Key elements
- **Default export**: an array of `RouteRecordRaw` records, checked with `satisfies RouteRecordRaw[]`.
  - `ApiKeysList` at path `api-keys`:
    - Requires `can: ['read', 'ApiKey']`.
    - Title key is `api-keys-list-page.page-title`.
    - Lazy-loads `src/modules/api-keys/views/ApiKeysList.vue`.
  - `ApiKeyCreate` at path `api-keys/create`:
    - Requires `can: ['create', 'ApiKey']`.
    - Title key is `api-key-create-page.page-title`.
    - Lazy-loads `src/modules/api-keys/views/ApiKeyCreate.vue`.
- Both routes set `meta.access: 'auth'`, and each has its own `meta.can` permission tuple and `meta.title` i18n key.

## Relationships
- `src/modules/api-keys/module.ts`: the doc comment says these routes are mounted under the app's module registry. This file only exports the records, and `module.ts` is the neighbor that belongs to the same module.
- `src/modules/api-keys/tests/routes.spec.ts`: the spec for this route table.

## Notes
- Paths are relative (no leading `/`), so they resolve against whatever parent the module registry mounts them under.
- Components are loaded with dynamic `import()`, so each view is code-split.
- Permissions are declared as `[action, subject]` pairs in `meta.can`. This file doesn't enforce them, so a guard elsewhere must read `meta`.
