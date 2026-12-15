---
source: src/infrastructure/utils/formatters.ts
source_sha256: ff47600b9aa515dd17166e883f4649c495da587cdcec5356163db7eb85f9274c
context_sha256: 9c55eeab0ffcf6d82bbc798e5577db31dd4fca846d1dd77fd4378679ac90baed
generated_at: 2026-12-14T10:01:49.059279+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/formatters.ts

## Purpose
Locale-bound display formatters for the app. Each function wraps a pure formatter (mostly from `@guebbit/js-toolkit`, otherwise `Intl` directly) and binds the active locale and the shared empty-value glyph, so call sites never pass either. It also holds a few small presentation helpers (short ids, megabytes, addresses).

## Key elements
- `EMPTY_VALUE`: fallback glyph for missing values. It comes from `runtimeValue('APP_EMPTY_VALUE')`, then `VITE_APP_EMPTY_VALUE`, then `'—'`.
- `shortRef(id)`: the last 8 characters of an id.
- `formatText`, `formatFlag`: wrappers over the toolkit's `formatText` and `formatFlag` that supply `EMPTY_VALUE`.
- Date and time formatters, all built on the toolkit's `formatDateTime` and all returning `EMPTY_VALUE` for nullish input:
  - `formatDateTime`: localized date and time.
  - `formatDate`: numeric date, in the browser's zone.
  - `formatDeadline`: a short-month date with 24-hour time (`h23`) and a short zone name, in the reader's zone.
  - `formatDay`: a numeric `YYYY-MM-DD` day read as UTC.
  - `formatUtcDate`: a UTC date with the month spelled out.
  - `formatTime`: time of day only.
- `formatCurrency(value, currency, format?)`: formats a decimal string with `Intl.NumberFormat`. It returns `EMPTY_VALUE` if the value is not a decimal string.
- `formatPercent(rate)`: formats a fraction as a percentage with up to 2 fraction digits.
- `formatMegabytes(bytes)`: rounds bytes to whole megabytes, as `"42 MB"`.
- `formatUptime(seconds)`: wraps the toolkit's `formatDuration`, and returns `EMPTY_VALUE` only for `undefined`.
- `formatCountry(code)`: a country code as its localized name, via `countryLabel`. An absent code gives `''`, not `EMPTY_VALUE`.
- `AddressLineParts` / `formatAddressLine(address)`: a one-line address in the form `Name, Street, Zip City, Country`. It returns `undefined` when the address is absent.

## Relationships
- `src/infrastructure/utils/money.ts`: `formatCurrency` uses `isDecimal` to validate the input and `decimalScale` to get the number of decimal places to show.

## Notes
- Choose the date formatter by the zone you want:
  - `formatDate` and `formatDeadline` use the browser's zone.
  - `formatDay` and `formatUtcDate` pin `timeZone: 'UTC'`, so the browser's zone cannot shift the day.
- `formatCurrency` has no default currency. The digits shown match the decimal places in the input text (`"19.90"` shows 2, `"1000"` shows 0). The value is passed to `Intl` as a string, so no float rounding occurs.
- A currency code that is not three letters is not passed to `Intl`, which would throw a `RangeError`. The amount is formatted as a plain number instead.
- Not every formatter falls back to `EMPTY_VALUE`. `formatCountry` returns `''` and `formatAddressLine` returns `undefined`.
- `getLocale()` returns `undefined` when there is no active locale, so `Intl` uses the runtime default. `formatCountry` falls back to `'en'` instead.
