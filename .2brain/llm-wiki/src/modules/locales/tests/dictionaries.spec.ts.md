---
source: src/modules/locales/tests/dictionaries.spec.ts
source_sha256: b1a15dc72786ee3010a0e847a466a7dcc8d1324756eb9f2763ae519d76817f4e
context_sha256: 8074c52bfb5670a87b23a593ab88acfcff892b6af1107c0b87ab1accf4c586ae
generated_at: 2026-12-14T10:45:35.008778+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/dictionaries.spec.ts

## Purpose
Vitest unit tests for the pure conversion helpers in `src/modules/locales/dictionaries.ts`: `flattenDictionary`, `findDuplicateKey`, and `expandEntries`. They run directly against plain fixtures, with no store or transport. This is where the edge cases of the module's logic are covered.

## Key elements
- **`describe('flattenDictionary')`**
  - Nested objects flatten to dotted `{ key, value }` rows.
  - Arrays flatten to numeric segments (`faq.0`, `faq.1`), because static pages keep lists in them.
  - An empty dictionary gives `[]`.
  - Null or non-string leaves are skipped rather than throwing.
- **`describe('findDuplicateKey')`**
  - Returns the repeated key from a flattened dictionary. For `{ 'a.b': 'x', a: { b: 'y' } }` that key is `a.b`.
  - Answers nothing (asserted with `toBeUndefined`) when all keys are unique.
- **`describe('expandEntries')`**
  - Rebuilds a nested tree from dotted rows.
  - Folds all-numeric nodes back into arrays.
  - Sorts numeric segments numerically, so `10` comes after `2`.
  - Keeps a node with mixed numeric and named keys as an object.
  - On a collision, the deeper key wins regardless of insertion order.
  - Round-trips a realistic dictionary through `flattenDictionary` then `expandEntries`.

## Relationships
Imports `flattenDictionary`, `expandEntries`, and `findDuplicateKey` from `src/modules/locales/dictionaries.ts`, the only module under test.

## Notes
- The collision test covers data the API should never produce. It documents the fallback behavior, and the same outcome is asserted for both insertion orders.
- Array-to-object folding is what lets array-valued messages survive a round trip.
