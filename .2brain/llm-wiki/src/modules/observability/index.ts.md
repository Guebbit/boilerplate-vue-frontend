---
source: src/modules/observability/index.ts
source_sha256: e8acef799f4a1b9fcc7b6abf8e788e280648adc2d261ce520c9e1658c44ef4de
context_sha256: 9d0b6f3ecf63dbbbab9a6355fe96a31d975db28b19195a93a5b3f6641c0a6550
generated_at: 2026-12-14T11:04:05.158448+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/index.ts

## Purpose
Public barrel for the observability module. It re-exports everything the module offers to sibling modules, so other code imports from one entry point instead of reaching into internal files.

## Key elements
- `export * from './enums'`, `'./audit-target'`, `'./store'`, `'./types'`: enums, audit-target logic, the store and the types.
- `export * from './use-realtime-observability'`: the realtime observability composable or module.
- `export * from './composables/use-admin-observability'` and `'./composables/use-audit-trail'`: the admin observability and audit-trail composables.
- `AdminAuditTab`, `AdminOverviewTab`, `AuditMetadataDetail`: the default exports of the matching `.vue` components, re-exported under named exports.

## Relationships
Every neighbor listed is re-exported by this file. It contains no logic of its own, only re-exports.

- Re-exported with `export *`: `src/modules/observability/enums.ts`, `src/modules/observability/audit-target.ts`, `src/modules/observability/store.ts`, `src/modules/observability/types.ts`, `src/modules/observability/use-realtime-observability.ts`, `src/modules/observability/composables/use-admin-observability.ts`, `src/modules/observability/composables/use-audit-trail.ts`.
- Re-exported as named components: `src/modules/observability/components/AdminAuditTab.vue`, `src/modules/observability/components/AdminOverviewTab.vue`, `src/modules/observability/components/AuditMetadataDetail.vue`.

## Notes
- Unused exports are allowed on purpose. An export nobody imports yet costs nothing, and a missing one makes the next author copy the logic.
- Deliberately not published: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- The barrel rule is documented in `docs/understand/strategic-ddd.md` §5.
- Because of `export *`, any new export added to those files becomes public automatically.
