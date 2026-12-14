---
source: src/infrastructure/utils/money.ts
source_sha256: c81dfae173d5039e143492c1bf3fb9af267480642db0d7fac1a82057876a903d
context_sha256: 6b942bad9700bdd32e8deff064b58ce7110927fd01badf44fdd23a24d2708a1f
generated_at: 2026-12-14T08:14:33.656806+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/money.ts

## Purpose
Pure, Vue-free helpers for money amounts as the API sends them: decimal strings written at the currency's own number of places (`"19.90"`, JPY `"1000"`, KWD `"1.500"`). The string carries its scale, so the client needs no currency table. Arithmetic is done on whole minor units in `BigInt` and written back at the same scale, so no float touches an amount.

## Key elements
- `NON_NEGATIVE_DECIMAL` — regex for digits with an optional fraction (no sign).
- `isDecimal(text)` — whether text is a plain decimal with optional minus and fraction.
- `decimalScale(text)` — number of fraction digits; 0 for non-decimal text.
- `toMinor(text)` — amount as a `bigint` of minor units; `0n` for non-decimal text.
- `fromMinor(minor, scale)` — writes minor units back as a decimal string at a scale (`fromMinor(5n, 3)` is `"0.005"`).
- `sumDecimals(amounts)` — exact sum at the widest input scale; `"0"` for an empty list.
- `multiplyDecimal(amount, quantity)` — exact amount × whole count, at the amount's own scale.
- `compareDecimals(a, b)` — compares by value (`"71"` equals `"71.00"`); returns -1, 0 or 1.
- `zeroDecimal(scale)` — zero written at a scale (`"0.00"`).
- `padDecimal(text, scale)` — pads typed input to the currency's scale (`"12.5"` → `"12.50"`). Returns the text unchanged if it is not a decimal or has more places than `scale`, so the server's refusal reaches the user.
- `normalizeAmount(text, locale?)` — converts a typed amount in the viewer's locale format (`"1.234,50"` in Italian) to a plain API decimal. Group and decimal marks come from `Intl.NumberFormat(locale).formatToParts`.
- `boundOf(text, locale?)` — turns a filter field into a non-negative plain decimal, or `undefined` if blank or invalid. Not padded, since a filter has no single currency.

Internal (not exported): `DECIMAL` regex, `partsOf` (sign/whole/fraction split), `toMinorAt` (minor units at a larger scale), `escapeRegExp`.

## Relationships
- `src/infrastructure/utils/formatters.ts` is listed as a graph neighbor. This file does not import it and no interaction is visible here.

## Notes
- `normalizeAmount` is deliberately strict. A group mark must be followed by exactly three digits, with 1–3 leading digits. Italian `41.50` (a dot is its group mark) and English `41,50` are therefore refused rather than read as a different amount.
- A refusal is returned as the trimmed input with `?` appended. This never matches the decimal pattern, so the field shows its normal invalid-amount message and nothing is sent. Input that merely does not parse is returned trimmed, without the `?`.
- `padDecimal` and `normalizeAmount` can pass bad text through, so callers should validate with `isDecimal` or the pattern.
- `toMinor` and `decimalScale` fail soft on non-decimal text (`0n` and `0`) instead of throwing.
- `multiplyDecimal` calls `BigInt(quantity)`, which throws a `RangeError` for a non-integer `quantity`.
