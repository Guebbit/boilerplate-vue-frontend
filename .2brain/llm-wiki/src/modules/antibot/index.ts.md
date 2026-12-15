---
source: src/modules/antibot/index.ts
source_sha256: 3bce88faf89736de469141cdc3d5ad02c528cd255cb2b4cc65948e2015412632
context_sha256: bb0d21582cd0f4453323ac86a8a9020153a3ca936bc06f6ebb57828fa7da1d4b
generated_at: 2026-12-14T10:37:07.499251+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/index.ts

## Purpose
Public barrel for the `antibot` module. It defines what sibling modules may import from antibot, so they use the module's published surface and don't copy its logic or reach into its internals.

## Key elements
- `HumanCheck`: re-export of the default export of `src/modules/antibot/components/HumanCheck.vue`.
- `TurnstileStorageNote`: re-export of the default export of `src/modules/antibot/components/TurnstileStorageNote.vue`.
- `export * from './challenge'`: re-exports everything from `src/modules/antibot/challenge.ts`.
- `export * from './config'`: re-exports everything from `src/modules/antibot/config.ts`.

## Relationships
- `src/modules/antibot/components/HumanCheck.vue` and `src/modules/antibot/components/TurnstileStorageNote.vue` are exposed as named exports.
- `src/modules/antibot/challenge.ts` and `src/modules/antibot/config.ts` are re-exported wholesale, so any new export added to either becomes public automatically.

## Notes
- Unused exports are allowed on purpose. An export nobody imports yet costs nothing, and a missing one makes the next author copy the logic.
- These are deliberately not published: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- The publishing rule is documented in `docs/understand/strategic-ddd.md` §5.
