---
source: src/modules/locales/index.ts
source_sha256: 8dac004f9fc76999e717a0b838ab1094b54a5040ee67edb35d190b9ca264014b
context_sha256: 2d551a0a07b95c305530723aefb09734da1ad11f11fd1c15655d2b6cb0dd90f5
generated_at: 2026-12-14T10:44:07.913448+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/index.ts

## Purpose
Public barrel for the `locales` module. It lists everything a sibling module may import from `locales`, so other modules depend on this entry point and not on its internal files. Unused exports are allowed on purpose, because a missing export would push the next author to copy the logic.

## Key elements
- `export *` from `./domain/enums` and `./domain`: domain types and enums.
- `export *` from `./dictionaries`: dictionary definitions.
- `export *` from `./store`: the module's store.
- `export *` from the composables `use-cell-saves`, `use-dictionary-aggregation` and `use-dictionary-cell-editor`.
- Named re-exports of the default exports of three Vue dialogs: `EntriesImportDialog`, `EntryFormDialog` and `LanguageFormDialog`.

## Relationships
Every neighbor is re-exported from this file, and the file contains no logic of its own:
- `src/modules/locales/domain/enums.ts` and `src/modules/locales/domain/index.ts`
- `src/modules/locales/dictionaries.ts`
- `src/modules/locales/store.ts`
- `src/modules/locales/composables/use-cell-saves.ts`, `src/modules/locales/composables/use-dictionary-aggregation.ts` and `src/modules/locales/composables/use-dictionary-cell-editor.ts`
- `src/modules/locales/components/EntriesImportDialog.vue`, `src/modules/locales/components/EntryFormDialog.vue` and `src/modules/locales/components/LanguageFormDialog.vue`

## Notes
- The following are deliberately not published: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- Because the file uses `export *`, anything added to a re-exported file becomes public automatically. Check for name collisions and for the entry-chunk impact.
- The governing rule is documented in `docs/understand/strategic-ddd.md` §5.
