---
source: src/modules/antibot/index.ts
source_sha256: dbd5f33ff5a2c27240a09c152372be5d32f113b24b026316716b6a58e1069662
context_sha256: 64554bfbde2df0d2fe9cb113e9eaf1e2827f8f1f0a9cfb8d1e4fe37beed64227
generated_at: 2026-12-29T06:02:11.881018+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/index.ts

## Purpose
Public barrel for the `antibot` module. It lists everything sibling modules may import from it, so they don't have to reach into the module's internals or copy its logic.

## Key elements
- `HumanCheck`: re-export of the default export of `./components/HumanCheck.vue`.
- `TurnstileStorageNote`: re-export of the default export of `./components/TurnstileStorageNote.vue`.
- `export * from './config'`: re-exports all public exports of `config.ts`.

## Relationships
- `components/HumanCheck.vue` and `components/TurnstileStorageNote.vue` are re-exported by name as `HumanCheck` and `TurnstileStorageNote`.
- `config.ts` is re-exported in full with a wildcard export.

## Notes
- Unused exports are allowed on purpose. An export nobody imports yet costs nothing, while a missing one makes the next author copy the logic.
- These are never published through the barrel: views, routes, the manifest, `response-schemas.ts`, and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- The governing rule is in `docs/understand/strategic-ddd.md` §5.
