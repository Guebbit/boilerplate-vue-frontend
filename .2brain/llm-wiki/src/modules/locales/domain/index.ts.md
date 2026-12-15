---
source: src/modules/locales/domain/index.ts
source_sha256: e92418f1944ba10a18afa261a3791b58c6787f5deeb4a301fa65cebf91375428
context_sha256: c404db9c75564e37387bee0737347432efa39376ad9721bc89932fec92851d04
generated_at: 2026-12-14T10:43:48.807274+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/domain/index.ts

## Purpose
Barrel file for the locales module's domain layer. It re-exports the layer's public API from `./translation-drafts`. Its module doc states the layer holds pure rules, lint-guaranteed free of Vue, Pinia, axios and every tier.

## Key elements
- `toUpdateEntityTranslationsBody`: re-exported function from `./translation-drafts`.
- `TranslationDrafts`: re-exported type from `./translation-drafts`.

## Relationships
- `src/modules/locales/domain/translation-drafts.ts`: the only source of the re-exports. The implementation lives there.
- `src/modules/locales/tests/translation-drafts.spec.ts`, `src/modules/locales/index.ts` and `src/modules/locales/views/EntityTranslations.vue` are graph neighbors. The file content shows no direct interaction with them.

## Notes
- The module doc points to `docs/understand/domain-layer.md` for the domain-layer conventions.
- The file contains no logic of its own. Anything exposed from the domain layer needs to be re-exported here.
