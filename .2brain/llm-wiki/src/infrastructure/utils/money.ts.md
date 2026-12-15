---
source: src/infrastructure/utils/money.ts
source_sha256: c81dfae173d5039e143492c1bf3fb9af267480642db0d7fac1a82057876a903d
context_sha256: 6b942bad9700bdd32e8deff064b58ce7110927fd01badf44fdd23a24d2708a1f
generated_at: 2026-12-14T10:02:40.013093+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/money.ts

## Purpose
Pure, Vue-free helpers for money as the API sends it: decimal strings written at the currency's own number of places (`"19.90"`, JPY `"1000"`, KWD `"1.500"`). Because the text carries its scale, no currency table is needed. Arithmetic is done on whole minor units in `BigInt` and written back at the same scale, so no float touches an amount. The file also parses typed, locale-formatted amounts into plain decimals.

## Key elements
- `NON_NEGATIVE_DECIMAL` – exported regex for digits with an optional fraction (no sign).
- `isDecimal(text)` – true for a plain decimal with optional minus and fraction.
- `decimalScale(text)` – number of fraction digits; 0 for non-decimal text.
- `toMinor(text)` – decimal string to `bigint` minor units (`"19.90"` → `1990n`); `0n` for non-decimal text.
- `fromMinor(minor, scale)` – minor units back to a decimal string at a scale (`5n, 3` → `"0.005"`); handles negatives.
- `sumDecimals(amounts)` – exact sum at the widest input scale; `"0"` for an empty list.
- `multiplyDecimal(amount, quantity)` – exact product with a whole count, at the amount's scale.
- `compareDecimals(a, b)` – value comparison returning -1/0/1, so `"71"` equals `"71.00"`.
- `zeroDecimal(scale)` – zero written at a scale (`"0.00"`).
- `padDecimal(text, scale)` – pads a typed value to the currency's places (`"12.5"` → `"12.50"`). It returns the text unchanged if it is not a decimal or has more places than `scale`, so the server's refusal reaches the user.
- `normalizeAmount(text, locale?)` – reads a locale-formatted typed amount (e.g. Italian `"1.234,50"`) into a plain decimal. Group and decimal marks come from `Intl.NumberFormat(locale).formatToParts`.
- `boundOf(text, locale?)` – turns a filter box into a non-negative plain decimal, or `undefined` if blank or invalid. It is not padded because a filter has no single currency.

Internal (not exported): `DECIMAL`, `partsOf`, `toMinorAt` (rescales to a larger scale), `escapeRegExp`.

## Relationships
`src/infrastructure/utils/formatters.ts` is a graph neighbor. This file does not import it, and the code shown here has no reference to it.

## Notes
- Non-decimal input degrades silently in most helpers (`toMinor` gives `0n`, `decimalScale` gives 0), so validate with `isDecimal` first where it matters.
- `normalizeAmount` signals a refusal by appending `?` to the trimmed input. That string never matches the amount pattern, so the field shows its normal invalid-amount message and nothing is sent. A group mark must be followed by exactly three digits, so Italian `41.50` and English `41,50` are both refused rather than misread. If the input has more than one decimal mark, or the group marks are badly placed, it also refuses. Any other text that does not read as a decimal is returned trimmed and unchanged.
- `multiplyDecimal` converts `quantity` with `BigInt(quantity)`, which throws for a non-integer number.
- `toMinorAt` assumes the target scale is at least the text's own scale.
