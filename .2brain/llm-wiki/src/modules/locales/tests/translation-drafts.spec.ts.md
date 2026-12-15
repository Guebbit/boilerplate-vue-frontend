---
source: src/modules/locales/tests/translation-drafts.spec.ts
source_sha256: 5aa9a3eef7ae1a32d8e8a649ead0eac9b25216e78f58bfbee4aa60d5ec7cebfd
context_sha256: 34d048fd89706dad7a1f1585d843186ba210c02d7b909f4ba28fc57a1dcf705d
generated_at: 2026-12-14T10:49:00.568251+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/translation-drafts.spec.ts

## Purpose
Vitest spec for `toUpdateEntityTranslationsBody`, which builds the save body for the entity-translations editor. It pins down the rule that a blank field clears the stored value (sent as `null`) rather than being dropped from the body.

## Key elements
- `describe('toUpdateEntityTranslationsBody')`: the only suite, with three cases:
  - **Blank field → `null`**: `{ it: { title: 'Ciao', description: '' } }` becomes `{ it: { fields: { title: 'Ciao', description: null }, origin: 'human' } }`.
  - **All-blank locale is kept**: `{ it: { title: '', description: '' } }` becomes `{ it: { fields: { title: null, description: null }, origin: 'human' } }`. The locale is not removed.
  - **Removed locale → `null`**: `{ it: null }` becomes `{ it: null }`.

## Relationships
- Imports `toUpdateEntityTranslationsBody` from `../domain`, which is `src/modules/locales/domain/index.ts`. The function itself is presumably implemented in the neighbor `src/modules/locales/domain/translation-drafts.ts` and re-exported through the index. The spec only shows the import from the index.
- It is a pure input/output test with no mocks or other dependencies.

## Notes
- Non-null locales are always emitted with `origin: 'human'`.
- A locale set to `null` means the whole locale is removed. A locale with blank fields means the fields are cleared and the locale stays.
