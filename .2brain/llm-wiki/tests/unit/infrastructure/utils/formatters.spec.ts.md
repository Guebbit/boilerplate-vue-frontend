---
source: tests/unit/infrastructure/utils/formatters.spec.ts
source_sha256: fade1356bbbedd9e92a13bacfda8992de89e1a421bdaf4032aaed8225f9d10b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:24:25.341323+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/formatters.spec.ts

## Purpose
Vitest unit tests for the display formatters in `@/infrastructure/utils/formatters`. The file was written after a mutation run scored the formatters 0%, because nothing in the suite exercised them. These functions render every detail page, and each has a fallback branch that only runs when data is missing. That is the case nobody checks by hand.

## Key elements
- **`formatText`**: returns the text unchanged. Undefined, null, empty and whitespace-only input give `EMPTY_VALUE`. Surrounding whitespace on non-blank text is preserved.
- **`formatDateTime` / `formatDate`**: localized output that contains the year. `formatDate` drops the time part. Both fall back for undefined, null and `''`.
- **`formatUtcDate`**: prints the UTC calendar day, with the month in words and no time of day, whatever zone the browser is in. For example, `2026-10-30T23:59:59.999Z` shows as 30 while `formatDate` shows 31 in Auckland.
- **`formatDeadline`**: a date with time and zone, in the browser's zone. Midnight UTC prints as "May 4 … 20:00 EDT" in New York and "May 5 … 12:00" in Auckland. The month follows the active language, and the test checks Italian ("mag").
- **`formatCurrency(amount, code, options?)`**:
  - Takes the amount as a string.
  - Keeps the decimal places written in the string, including HUF, IDR and IQD, where `Intl` would drop them.
  - Supports zero-exponent (JPY) and three-exponent (KWD) amounts.
  - Does not lose precision on `'9007199254740993.01'`.
  - Honours explicit `Intl` options.
  - Degrades to a plain number format for an invalid or empty currency code.
  - Treats zero as a real value.
- **`formatPercent`**: takes a rate. `0.22` gives 22%, and `0.055` gives "5.5%" rather than the old `Math.round` result of "6%". Zero is not treated as missing.
- **`formatTime`**: time of day only, with no year. Falls back for undefined and null.
- **`formatMegabytes`**: converts bytes to a rounded "N MB". Rounds rather than truncates, and `0` gives `'0 MB'`.
- **`formatFlag(value, trueLabel, falseLabel)`**: picks a label. Undefined and null give `EMPTY_VALUE`, not the false label.
- **`formatUptime`**: seconds become `'5m'` or `'2h 5m'`. `0` gives `'0m'` and undefined gives `EMPTY_VALUE`.
- **`pretendBrowserZone(zone)`**: local test helper. It spies on `Intl.DateTimeFormat` and `Date.prototype.toLocaleString` to inject a `timeZone`.
- The imports also include `formatAddressLine` and `formatCountry`. The visible part of the file also mentions a final section on module bindings that use `||`/`??` fallbacks, but its content is not shown here.

## Relationships
- Tests `@/infrastructure/utils/formatters`, including the `EMPTY_VALUE` constant.
- Uses `loadLocale` from `@/i18n` to switch to Italian and back to English for the `formatDeadline` test.

## Notes
- Time-zone tests use `vi.spyOn`, not `process.env.TZ`. Stryker runs Vitest in worker threads, where `process.env` is a copy and a zone change has no effect.
- Locale-sensitive assertions use tolerant regexes, such as `[,.]` for the decimal mark and `€|EUR` for the symbol. They do not assume one locale's output.
- The Italian `formatDeadline` test restores `'en'` in a `finally` block so the locale does not leak into other tests.
- Several tests assert that zero is formatted rather than treated as missing. The tests distinguish falsy-but-valid values from undefined and null.
