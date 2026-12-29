---
source: src/infrastructure/utils/formatters.ts
source_sha256: ff47600b9aa515dd17166e883f4649c495da587cdcec5356163db7eb85f9274c
context_sha256: b1de210d5173ebc087b7968e6e724c2c285b27d1f2ee327b703a30b3dd7b8492
generated_at: 2026-12-29T05:53:46.769771+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/formatters.ts

## Purpose
Locale-bound formatting wrappers for display values. The pure `formatXBase` functions from `@guebbit/js-toolkit` take a locale and an empty-value glyph as arguments. This file binds them to the app's active locale and to a shared `EMPTY_VALUE`, so call sites never pass either one.

## Key elements
- **`EMPTY_VALUE`**: the fallback glyph for empty or unavailable values. It comes from `runtimeValue('APP_EMPTY_VALUE')`, then `VITE_APP_EMPTY_VALUE`, then `'—'`.
- **`shortRef(id)`**: the last 8 characters of an id. It matches the `#ref` the backend writes in mail subjects.
- **`formatText`**: turns empty or nullish text into `EMPTY_VALUE`.
- **Date and time formatters** (all accept nullish input and return `EMPTY_VALUE` when it is empty):
  - `formatDateTime`: localized date and time.
  - `formatDate`: numeric date in the browser's zone.
  - `formatDeadline`: short month name, 24-hour time (`h23`) and zone name, in the reader's zone.
  - `formatDay`: a `YYYY-MM-DD` day, numeric, read as UTC.
  - `formatUtcDate`: UTC day with the month in words.
  - `formatTime`: time of day only.
- **`formatCurrency(value, currency, format?)`**: formats a decimal-string amount with `Intl.NumberFormat`.
  - The number of decimal places is taken from the input text.
  - A malformed currency code (not three letters) gives a plain number.
  - A non-decimal value gives `EMPTY_VALUE`.
- **`formatPercent(rate)`**: formats a fraction as a percentage with up to 2 fraction digits.
- **`formatMegabytes(bytes)`**: rounds bytes to whole MB, for example `42 MB`.
- **`formatUptime(seconds)`**: wraps the toolkit's `formatDuration`. It returns `EMPTY_VALUE` when `seconds` is `undefined`.
- **`formatFlag(value, trueLabel, falseLabel)`**: maps a boolean to one of two labels.
- **`formatCountry(code)`**: localized country name through `countryLabel`. It returns `''` for an absent code.
- **`AddressLineParts`** and **`formatAddressLine(address)`**: build the one-line address `Name, Street, Zip City, Country`. They return `undefined` when the address is absent.

## Relationships
- **`./money.ts`**: supplies `isDecimal` and `decimalScale`, which `formatCurrency` uses to validate the amount and choose the decimal places.
- **`src/modules/locales/tests/dialog-save-lock.spec.ts`** and **`locale-entries-view.spec.ts`**: tests in the locales module that are linked to this file in the dependency graph. The file content doesn't show how they use it.
- It also depends on `@/i18n` (`getCurrentLocale`), `@/i18n/country-label.ts` and `@/infrastructure/runtime-config`.

## Notes
- **Choosing a date formatter:**
  - `formatDate` uses the browser's zone, so a plain calendar day or a UTC-fixed date can show the wrong day.
  - Use `formatDay` for server-resolved `YYYY-MM-DD` days.
  - Use `formatUtcDate` for UTC-day dates.
  - Use `formatDeadline` where the exact moment and zone matter.
- **No default currency:** `formatCurrency` requires `currency` and has no default, so a missing currency is treated as a bug rather than silently becoming EUR.
- **Empty values differ by function:**
  - `formatCountry` returns `''`.
  - `formatAddressLine` returns `undefined`.
  - Most others return `EMPTY_VALUE`.
- `getLocale()` returns `undefined` when there is no current locale, so `Intl` falls back to the runtime default. `formatCountry` falls back to `'en'` instead.
