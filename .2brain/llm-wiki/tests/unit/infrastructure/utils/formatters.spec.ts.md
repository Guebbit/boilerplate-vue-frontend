---
source: tests/unit/infrastructure/utils/formatters.spec.ts
source_sha256: fade1356bbbedd9e92a13bacfda8992de89e1a421bdaf4032aaed8225f9d10b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:08:59.697150+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/formatters.spec.ts

## Purpose
Vitest unit tests for the display formatters in `@/infrastructure/utils/formatters`. The file was written after a first mutation-testing run scored that module 0%, because no test called it. The formatters are used by every detail page, and each has a fallback branch for missing data that is rarely exercised by hand.

## Key elements
- **`formatText`**: returns the text unchanged, or `EMPTY_VALUE` for `undefined`, `null`, `''` and whitespace-only text. Surrounding whitespace on non-blank text is kept.
- **`formatDateTime` / `formatDate`**: localized output containing the year. `formatDate` must drop the time of day. Both return `EMPTY_VALUE` for missing input.
- **`pretendBrowserZone(zone)`**: local test helper. It spies on `Intl.DateTimeFormat` and `Date.prototype.toLocaleString` to inject a `timeZone` default. It does not use `process.env.TZ`, because Stryker runs Vitest in worker threads where `process.env` is a copy.
- **`formatUtcDate`**: prints the UTC calendar day with the month in words and no time, whatever the browser zone. The test uses `Pacific/Auckland`.
- **`formatDeadline`**: shows the browser-local date, time and zone for a UTC instant. It is tested for `America/New_York` (previous evening, `20:00`, EDT/GMT-4), `Pacific/Auckland` (next day, `12:00`) and the Italian locale (month word `mag`).
- **`formatCurrency(amount, code, options?)`**:
  - Takes the amount as a string and keeps its own decimal places: JPY gives 0, KWD gives 3, and HUF/IDR/IQD keep the places in the text.
  - Does not lose precision on large values such as `9007199254740993.01`.
  - Honours explicit `Intl` options.
  - Falls back to a plain number format for an invalid or empty currency code.
  - Returns `EMPTY_VALUE` for non-strings.
  - Formats zero.
- **`formatPercent`**: takes a rate as a fraction. `0.055` must render as 5.5%, not 6%. Zero is formatted, and non-numbers give `EMPTY_VALUE`.
- **`formatTime`**: time of day only, with no year.
- **`formatMegabytes`**: converts bytes to whole MB and rounds rather than truncates (`'44 MB'`, `'0 MB'`).
- **`formatFlag(value, trueLabel, falseLabel)`**: picks a label. `undefined` and `null` give `EMPTY_VALUE`, not the false label.
- **`formatUptime`**: seconds rendered as `5m`, `0m` or `2h 5m`, and `EMPTY_VALUE` for `undefined`.
- Imports `formatDay`, `formatAddressLine` and `formatCountry`. Beyond the section described below, the visible portion of the file shows no tests for them.
- The visible content ends in a section about two module bindings. It is described as testing the fallback edge of `||`/`??` expressions that only run in an unconfigured environment, such as an unset env var.

## Relationships
No graph neighbors. The file depends directly on `@/infrastructure/utils/formatters` (the subject under test) and on `loadLocale` from `@/i18n`.

## Notes
- Zero, `0m` and `0 MB` are tested as real values, not as missing. Only `undefined`, `null` and empty input fall back to `EMPTY_VALUE`.
- Assertions on dates and currency tolerate locale differences, for example the decimal separator `[,.]` and `€|EUR`.
- The Italian locale test restores `'en'` in a `finally` block, so the active language does not leak into other tests.
- `pretendBrowserZone` installs spies without restoring them in the visible code. The file imports `afterEach` and `beforeEach`, which may handle cleanup in the part not shown.
