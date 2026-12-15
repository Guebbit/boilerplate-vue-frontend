---
source: src/modules/locales/domain/translation-drafts.ts
source_sha256: c4827cd4c05acdd27685eddff0e29196aa7bc5e8e14de1c66a55d780ce0a836b
context_sha256: 81495dc18917919f50569e86dec982223499df707b1dea9e3a66bd8807226378
generated_at: 2026-12-14T10:43:58.190531+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/domain/translation-drafts.ts

## Purpose
Converts the entity-translations editor's in-memory drafts into the merge-patch body sent to the API when saving. It keeps the "blank means clear" and "removed tab means delete" rules in one place.

## Key elements
- `TranslationDrafts` (type): `Record<string, Record<string, string> | null>`. Each key is a locale tag. The value is an object of field values to save, or `null` for a tab marked for removal.
- `toUpdateEntityTranslationsBody(drafts)`: returns an `UpdateEntityTranslationsRequest`, the body for `PATCH /locales/translations/{entityType}/{id}`.
  - A `null` draft stays `null`.
  - Otherwise the locale becomes `{ fields, origin: TranslationOrigin.human }`.
  - Within `fields`, an empty string `''` becomes `null`.

## Relationships
- `src/modules/locales/domain/enums.ts`: supplies `TranslationOrigin`. Every non-removed locale is stamped with its `human` member.
- `src/modules/locales/domain/index.ts`: a neighbor in the dependency graph, presumably the domain barrel for this module. The file itself does not show the re-export.
- `src/modules/locales/views/EntityTranslations.vue`: the editor view that holds the drafts, a consumer per the graph.
- `src/modules/locales/tests/translation-drafts.spec.ts`: the spec for this module.

## Notes
- Blank values are sent as `null` rather than omitted. The API merges the patch, so an omitted field would keep its stored value and a cleared description would come back.
- Only `''` is treated as blank. Whitespace-only strings are sent unchanged.
- The function is pure and does no validation.
- The origin is always `human`, because the drafts come from manual editing.
