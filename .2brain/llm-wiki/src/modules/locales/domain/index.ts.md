---
source: src/modules/locales/domain/index.ts
source_sha256: d972dc42f839005df7c3461edf68cbea524026936852fbf5dd38fc80c5a5797a
context_sha256: c404db9c75564e37387bee0737347432efa39376ad9721bc89932fec92851d04
generated_at: 2026-12-29T06:03:55.824914+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/domain/index.ts

## Purpose
Public entry point (barrel) for the locales module's domain layer. It re-exports the pure translation-draft rules from `./translation-drafts`. Its module doc says this layer is lint-guaranteed to be free of Vue, Pinia, axios and every tier. It points to `docs/understand/domain-layer.md` for more.

## Key elements
- `keepTypedSince`: re-exported from `./translation-drafts`.
- `reconcileDrafts`: re-exported from `./translation-drafts`.
- `toUpdateEntityTranslationsBody`: re-exported from `./translation-drafts`.
- `TranslationDrafts` (type): type-only re-export from `./translation-drafts`.

The file contains no logic of its own.

## Relationships
- `domain/translation-drafts.ts`: the only source of the exports. This file just surfaces them.
- `src/modules/locales/index.ts`, `views/EntityTranslations.vue` and `tests/translation-drafts.spec.ts` are graph neighbors. The file content doesn't show how they use this barrel.

## Notes
- The domain layer must stay pure. Any new export added here must not bring in Vue, Pinia, axios or tier dependencies.
- `TranslationDrafts` uses `export type`, so it is erased at runtime.
