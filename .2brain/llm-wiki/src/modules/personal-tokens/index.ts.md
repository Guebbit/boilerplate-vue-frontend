---
source: src/modules/personal-tokens/index.ts
source_sha256: e726387b4a5af2fab137f412ded564007c15d5cc1779f6f6a74ae4377b2184b9
context_sha256: 53ebf49daf9f2deb5224c2f636f7836105a86496a8a4ce97a27b3e46d0710fd9
generated_at: 2026-12-29T06:08:26.053435+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/index.ts

## Purpose
Public barrel for the personal-tokens module. It lists everything the module exposes to sibling modules. Exports nothing of its own. Unused exports are allowed on purpose, because a missing export would push the next author to copy the logic.

## Key elements
- `export * from './enums'`: the module's enums.
- `export * from './stores/own'`: the store for the user's own tokens.
- `export * from './stores/all'`: the store for all tokens.
- `export * from './domain/permission-groups'`: permission-group domain logic.
- `export * from './composables/use-permission-words'`: the permission-words composable.
- `PersonalTokensTable`: the default export of `components/PersonalTokensTable.vue`, re-exported as a named export.

## Relationships
Each neighbor is re-exported directly from this file:
- `enums.ts`
- `stores/own.ts`
- `stores/all.ts`
- `domain/permission-groups.ts`
- `composables/use-permission-words.ts`
- `components/PersonalTokensTable.vue`

Sibling modules should import these through this barrel.

## Notes
- Deliberately not published: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- The file points to `docs/understand/strategic-ddd.md` §5 for the rule on what a module publishes.
- Because of the `export *` lines, any new export in the re-exported files becomes public automatically.
