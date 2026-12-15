---
source: src/modules/users/index.ts
source_sha256: 7f66c7b3c668ba173fa4ed38fc5c802b6871e1276360f7a6475176eca8d9a1c2
context_sha256: 2ba180cbe6f62c1b874831a7ae8c71c3aeb8ca31731ee50df615d63f59d72957
generated_at: 2026-12-14T11:12:36.486231+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/index.ts

## Purpose
Public barrel for the Users module. It collects everything a sibling module is allowed to import from Users into one entry point.

## Key elements
- `export * from './enums'`: re-exports the module's enums.
- `export * from './schemas'`: re-exports the module's schemas.
- `export * from './store'`: re-exports the users store.
- `export * from './composables/use-role-options'`: re-exports the role-options composable.
- `export * from './composables/use-user-access-dialog'`: re-exports the user-access-dialog composable.
- `export * from './composables/use-user-summary'`: re-exports the user-summary composable.
- `UserAccessDialog`: the default export of `src/modules/users/components/UserAccessDialog.vue`, re-exported under a named export.

## Relationships
- Re-exports `enums.ts`, `schemas.ts` and `store.ts` in full.
- Re-exports the three composables `use-role-options.ts`, `use-user-access-dialog.ts` and `use-user-summary.ts` in full.
- Re-exports `UserAccessDialog.vue` as the named `UserAccessDialog`.
- It contains no logic of its own.

## Notes
- Unused exports are allowed on purpose. An export nobody imports yet costs nothing, and a missing one makes the next author copy the logic.
- These are never published through the barrel: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also meant to stay out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets. The file currently does re-export it.
- The governing rule is in `docs/understand/strategic-ddd.md` §5.
