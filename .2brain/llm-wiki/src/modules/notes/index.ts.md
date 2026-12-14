---
source: src/modules/notes/index.ts
source_sha256: 6f89d27a58e05b5da8cf2e22f63b8038e3d4405a9011d1eec3f5f5849832c13a
context_sha256: d746b0e1ad1d00a32ede1e3167b0a33e3704ca459c295f8e0b9dc91dc2259006
generated_at: 2026-12-14T08:20:34.700239+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/index.ts

## Purpose
Public barrel for the Notes module: it defines everything a sibling module may import from Notes. The header comment says unused exports are deliberately allowed, because an unimported export costs nothing while a missing one encourages the next author to copy the logic.

## Key elements
- `export * from './enums'`: re-exports the module's enums.
- `export * from './store'`: re-exports the notes store.
- `export * from './composables/use-note-transition'`: re-exports the note-transition composable.
- `export * from './domain'`: re-exports the domain layer.
- `NoteStatusActions`: the default export of `src/modules/notes/components/NoteStatusActions.vue`, re-exported under a named export.

## Relationships
- `src/modules/notes/enums.ts`, `src/modules/notes/store.ts`, `src/modules/notes/composables/use-note-transition.ts` and `src/modules/notes/domain/index.ts` are re-exported wholesale.
- `src/modules/notes/components/NoteStatusActions.vue` is the only component exposed, as a named re-export of its default export.

## Notes
- Never published through this barrel: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- The rule behind this is documented in `docs/understand/strategic-ddd.md` §5.
- Because the re-exports use `export *`, the public surface grows whenever those files add exports.
