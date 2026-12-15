---
source: tests/unit/infrastructure/utils/money.spec.ts
source_sha256: 569d8dfe2871da18f590977d0c87f66a30f8331515eec3f1324c05c1ed70f01b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:25:10.026552+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/money.spec.ts

## Purpose
Vitest unit tests for the decimal-text money helpers in `src/infrastructure/utils/money.ts`. Expected values are worked out by hand in minor units rather than read back from the implementation. The tests pin down exact (non-float) arithmetic, scale handling, validation, and locale-aware input parsing.

## Key elements
- **`decimalScale`**: counts decimal places (`'19.90'` → 2, `'1000'` → 0). Non-money text such as `'not money'` gives 0.
- **`toMinor` / `fromMinor`**: round-trip text to minor units and back at a given scale (`'19.90'` ↔ `1990n`, `'-5.25'` ↔ `-525n`). A test checks that `'9007199254740993.01'` survives the round trip, since a float would lose digits.
- **`multiplyDecimal`**: unit price × integer quantity with no float drift (`'19.99' × 3` → `'59.97'`). The result keeps the input's scale.
- **`sumDecimals`**:
  - Adds exactly (`0.10 + 0.20` → `'0.30'`).
  - Writes the result at the widest input scale.
  - Handles signed amounts.
  - Returns `'0'` for an empty list.
- **`compareDecimals`**: returns -1, 0 or 1. `'71'` and `'71.00'` compare equal, and negatives are handled.
- **`zeroDecimal`**: writes zero at a given scale (`2` → `'0.00'`).
- **`padDecimal`**: pads to a scale (`'12.5'`, 2 → `'12.50'`). It leaves an over-scale value (`'12.505'`) or non-decimal text (`'abc'`) unchanged.
- **`isDecimal`**: accepts a signed plain decimal. It rejects exponent notation, comma separators and the empty string.
- **`NON_NEGATIVE_DECIMAL`**: a regex that rejects negatives and accepts `'1.50'`.
- **`boundOf`**: trims a bound string. It returns `undefined` for blank, `undefined`, non-decimal or negative input. An optional locale argument lets it parse viewer-format input.
- **`normalizeAmount(typed, locale)`**: converts typed amounts to plain decimal text. The cases below use `it` and `en`.
  - `it`: `'1.234,50'` → `'1234.50'`; `'1.234'` → `'1234'`.
  - `en`: `'1,234.50'` → `'1234.50'`.
  - Surrounding whitespace is trimmed.
  - Garbage input is not rejected by this function. It returns something that then fails `NON_NEGATIVE_DECIMAL`.

## Relationships
The only interaction is with `@/infrastructure/utils/money`, which this file imports and tests. It has no other graph neighbors.

## Notes
- Many cases use `it.each` tables, and the expected values are literal strings or numeric literals.
- Over-scale and non-decimal input is deliberately left as typed by `padDecimal`, so the server can refuse it.
- `boundOf` with a locale rejects text in the other locale's format (`'41.50'` with `it`, `'41,50'` with `en`).
