---
source: tests/unit/infrastructure/utils/money.spec.ts
source_sha256: 569d8dfe2871da18f590977d0c87f66a30f8331515eec3f1324c05c1ed70f01b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:09:48.584206+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/money.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/utils/money.ts`, which handles money as decimal text. Expected values are worked out by hand from the inputs in minor units, not read back from the implementation. The tests check exact arithmetic with no float drift, formatting, validation, and locale-aware parsing of typed amounts.

## Key elements
Each `describe` block covers one export from `@/infrastructure/utils/money`:

- **`decimalScale`**: counts decimal places (`'19.90'` → 2, `'1000'` → 0). Text that isn't money gives 0.
- **`toMinor` / `fromMinor`**: round-trip between decimal text and minor units (`'19.90'` ↔ `1990n` at scale 2; `'-5.25'` ↔ `-525n`). A case with `'9007199254740993.01'` checks that digits a float would lose are kept.
- **`multiplyDecimal`**: unit price × integer quantity, keeping the unit price's scale (`'19.99' × 3` → `'59.97'`).
- **`sumDecimals`**: exact sum written at the widest input scale. It handles signed amounts and returns `'0'` for an empty list.
- **`compareDecimals`**: returns -1, 0 or 1 and ignores trailing zeros (`'71'` equals `'71.00'`).
- **`zeroDecimal`**: zero at a given scale (`'0'`, `'0.00'`, `'0.000'`).
- **`padDecimal`**: pads to a given number of places. Over-scale amounts and non-decimal text are returned unchanged.
- **`isDecimal`**, **`NON_NEGATIVE_DECIMAL`**, **`boundOf`**:
  - `isDecimal` accepts a signed decimal only. Exponent notation, comma separators and the empty string are rejected.
  - `NON_NEGATIVE_DECIMAL` is a regex that rejects negatives.
  - `boundOf` trims its input and returns `undefined` for blank, non-decimal or negative values.
- **`normalizeAmount`**: converts typed amounts to plain decimal text by locale (`'it'`: `'1.234,50'` → `'1234.50'`; `'en'`: `'1,234.50'` → `'1234.50'`). It trims whitespace.

## Relationships
No graph neighbors. The only dependency is the module under test, `@/infrastructure/utils/money`, plus `vitest`.

## Notes
- `normalizeAmount` does not itself reject garbage. The tests check that the result then fails `NON_NEGATIVE_DECIMAL.test(...)` (`'abc'`, `'1,2,3'`, `'12..5'`, `''`).
- `boundOf` takes an optional locale. A filter typed in the other locale's format is dropped (`'41.50'` with `'it'` and `'41,50'` with `'en'` both give `undefined`).
- In locale `'it'`, `'1.234'` normalizes to `'1234'`, so the dot is read as a thousands separator.
- Over-scale input is deliberately left unpadded "so the server can refuse it".
