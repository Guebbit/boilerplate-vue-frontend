---
source: src/infrastructure/utils/formatters.ts
source_sha256: ff47600b9aa515dd17166e883f4649c495da587cdcec5356163db7eb85f9274c
context_sha256: 9c55eeab0ffcf6d82bbc798e5577db31dd4fca846d1dd77fd4378679ac90baed
generated_at: 2026-12-14T08:13:47.060627+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/formatters.ts

## Purpose
Locale-bound display formatters for the app. Each function wraps a pure formatter (mostly from `@guebbit/js-toolkit`, or `Intl` directly) and binds it to the active locale (`getCurrentLocale()`) and a shared empty-value glyph, so call sites never pass either themselves.

## Key elements
- **`EMPTY_VALUE`**: fallback glyph for missing values. It is read from `runtimeValue('APP_EMPTY_VALUE')`, then `VITE_APP_EMPTY_VALUE`, then `'—'`.
- **`shortRef(id)`**: the last 8 characters of an id (the `#ref` shown to tell records apart).
- **`formatText`**: empty or nullish text becomes `EMPTY_VALUE`.
- **Date/time formatters** (all wrap the toolkit's `formatDateTime`):
  - `formatDateTime`: locale default date and time.
  - `formatDate`: numeric date only.
  - `formatTime`: time only, with seconds.
  - `formatDeadline`: short month name, 24-hour time (`h23`) and short zone name, in the reader's zone.
  - `formatDay`: numeric date with `timeZone: 'UTC'`, for plain `YYYY-MM-DD` days.
  - `formatUtcDate`: long month name, in UTC.
- **`formatCurrency(value, currency, format?)`**: formats a decimal string as currency. It takes the number of decimal places from the text itself. It has no default currency. A malformed currency code (not three letters) gives a plain number. A value that is not a decimal string gives `EMPTY_VALUE`.
- **`formatPercent(rate)`**: a fraction as a percentage, up to 2 fraction digits.
- **`formatMegabytes(bytes)`**: bytes rounded to whole `N MB`.
- **`formatUptime(seconds)`**: wraps the toolkit's `formatDuration`. It returns `EMPTY_VALUE` only when `seconds` is `undefined`.
- **`formatFlag`**: maps a boolean to a true or false label, or `EMPTY_VALUE` when it is nullish.
- **`formatCountry(code)`**: country name through `countryLabel`. It falls back to `'en'` if no locale is set and returns `''` for an absent code.
- **`AddressLineParts`** and **`formatAddressLine`**: join `fullName, street, "zip city", country name` into one line. They return `undefined` when there is no address.

## Relationships
- **`src/infrastructure/utils/money.ts`**: `formatCurrency` uses `isDecimal` to validate the amount string and `decimalScale` to choose the fraction digits.

## Notes
- The date formatters differ in time zone on purpose. `formatDate` and `formatDeadline` use the browser zone. `formatDay` and `formatUtcDate` use UTC so a server-fixed calendar day is not shifted a day by the viewer's zone.
- `formatCurrency` passes the decimal string straight to `Intl.NumberFormat.format`, so no float rounding happens.
- Empty-value behavior is not uniform. `formatCountry` returns `''` and `formatAddressLine` returns `undefined`, while the other formatters return `EMPTY_VALUE`.
