---
source: src/modules/locales/dictionaries.ts
source_sha256: 4d72e9fae0e4ca9f5c0a92ab5f4685194bcd91a021e67054228dde82e28a1eb2
context_sha256: 9a877f067053ebcb78d6af6bb22b47a3064064cca7c108f1d2460bb6d00e02c9
generated_at: 2026-12-14T10:43:41.496836+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/dictionaries.ts

## Purpose
Pure, side-effect-free conversions between the two shapes a translation dictionary travels in. The API stores flat rows with dotted keys (e.g. `products.list.title`), while vue-i18n consumes nested dictionaries. This file converts in both directions and holds the only real logic in the locales module, so it can be unit-tested without a browser.

## Key elements
- `DictionaryRow` — interface for one flat row: `{ key, value }`.
- `flattenDictionary(dictionary, prefix = '')` — recursively flattens a nested dictionary or array into dotted `DictionaryRow[]`. Array indices become numeric segments (`list.0`, `list.1`). Only string leaves are emitted. `null`, numbers and booleans are skipped. `prefix` is internal recursion state.
- `findDuplicateKey(keys)` — returns the first key that appears more than once, or `undefined`. It guards against flattening collisions such as `{ "a.b": "x", "a": { "b": "y" } }`, because the entries API takes a key-to-text map that can hold only one value per key.
- `expandEntries(entries)` — the inverse: builds a nested `TranslationDictionaries` from flat rows, then folds numeric-keyed nodes into arrays.
- `setLeaf` (private) — writes a leaf only if the slot does not already hold an object, so existing subtrees are never overwritten.
- `foldNumericNodes` (private) — recursively converts any non-empty node whose keys are all digits into an array, sorted numerically.

## Relationships
- Imports the `TranslationDictionaries` type from `@/i18n`.
- The file's own docs say the import dialog accepts nested JSON (the shape of `src/locales/*.json`) and flattens it, and that the export rebuilds the nested shape from rows. The neighbors `EntriesImportDialog.vue`, `LocaleEntries.vue` and `store.ts` are probably the consumers; the visible source doesn't confirm which function each one calls.
- `src/modules/locales/tests/dictionaries.spec.ts` is the unit test for these conversions.
- `index.ts`, `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts` are graph neighbors. Nothing in this file shows how they interact with it.

## Notes
- Collision policy in `expandEntries`: if both `products.list` and `products.list.title` arrive, the deeper key wins and the shallower string is silently dropped. The API refuses such collisions at write time, so this is only a fallback. Refusing them is the server's job.
- Round-tripping holds for arrays: `list.0` and `list.1` expand to `['a', 'b']`, not an object keyed `"0"` and `"1"`.
- A node with only numeric keys always becomes an array, even if it was originally an object with numeric-looking keys.
- `findDuplicateKey` expects keys already trimmed the way the API trims them. It does no normalization itself.
- `findDuplicateKey` is O(n²) because it uses `indexOf` inside `find`.
