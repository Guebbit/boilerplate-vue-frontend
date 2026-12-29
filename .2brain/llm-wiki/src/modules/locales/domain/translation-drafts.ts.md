---
source: src/modules/locales/domain/translation-drafts.ts
source_sha256: c24467224d41770fa094097352fde9a2ca21f692469175c15090ca2b697dab8c
context_sha256: 81495dc18917919f50569e86dec982223499df707b1dea9e3a66bd8807226378
generated_at: 2026-12-29T06:04:05.147614+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/domain/translation-drafts.ts

## Purpose
Pure functions that connect the entity-translations editor's in-memory drafts to the API. They build the merge-PATCH body for a save. After a save lands, they work out which drafts to show, so text typed while the request was in flight isn't lost.

## Key elements
- `TranslationDrafts` (type): `Record<locale tag, Record<field, string> | null>`. Each entry is one open locale. `null` marks a tab for removal.
- `toUpdateEntityTranslationsBody(drafts, storedTags)`: builds an `UpdateEntityTranslationsRequest`.
  - Blank fields are sent as `null`, which the API reads as "clear". Omitting them would keep the stored value.
  - A locale is skipped when it has no stored row and every field is blank. Otherwise a blank required field would make the whole save be refused.
  - A removed tab is sent as `null`.
  - Other tabs are sent as `{ fields, origin: TranslationOrigin.human }`.
- `keepTypedSince(stored, sent, shown)`: merges the post-save server drafts with what was typed since the save was pressed.
  - If a tab is unchanged since the press, it takes the server's version, or no tab if the server has none.
  - If a tab was closed since, it stays `null` when the server has it.
  - If a tab was opened or reopened since, the on-screen version is kept whole.
  - Otherwise the server's fields are overlaid with the fields that differ from the sent ones.
- `reconcileDrafts(stored, start, attempts, shown)`: used after a save that may or may not have been stored.
  - It returns `undefined` when a "foreign" change is detected. That means the server's value for some field matches neither the earlier read (`start`), the on-screen value, nor any value an earlier press (`attempts`) sent. The caller should keep the screen and save nothing over it.
  - Otherwise it returns reconciled drafts. A closed tab stays `null` only if it is still in `shown` as `null`. A tab whose fields all match the server is replaced by the server copy. Any other tab keeps the on-screen version.
- `valueOf` (private): normalises a field the way the server keeps it, trimmed, with blank as `null`.

## Relationships
- `./enums.ts`: supplies `TranslationOrigin.human`, which is stamped on every non-removed locale in the PATCH body.
- `@types`: supplies the `UpdateEntityTranslationsRequest` return type.
- `lodash-es`: `cloneDeep` and `isEqual` are used when comparing and copying drafts.
- `src/modules/locales/views/EntityTranslations.vue`: the editor view this file serves. It owns the drafts state and calls these helpers around save.
- `src/modules/locales/domain/index.ts`: the domain barrel, listed as a neighbor in the dependency graph.
- `src/modules/locales/tests/translation-drafts.spec.ts`: the spec for these functions.

## Notes
- All functions are pure. Returned drafts are new objects, and server data is deep-cloned.
- `reconcileDrafts` compares trimmed values, with blank treated as `null`. `keepTypedSince` compares raw strings.
- `undefined` from `reconcileDrafts` is a signal, not an error: another writer changed a row under the on-screen words.
