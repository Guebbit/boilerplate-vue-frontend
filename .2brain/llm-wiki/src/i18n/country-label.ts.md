---
source: src/i18n/country-label.ts
source_sha256: e44f00d6f8bea37ca89ec9b715feb95cabb1ab90b00f83a65c672afca48cd001
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:06:23.768523+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/country-label.ts

## Purpose
Provides a country's display name localized in the viewing language. It is the country counterpart of `languageLabel` in `language-label.ts`. It labels the country pickers' options and, through `formatCountry`, printed addresses. It uses the browser's built-in `Intl.DisplayNames`, so it needs no dependency.

## Key elements
- `countryLabel(code, viewingLocale)`: takes an ISO 3166-1 alpha-2 code (e.g. `IT`) and a locale. It returns the country name in that locale via `new Intl.DisplayNames([viewingLocale], { type: 'region' }).of(code)`. It returns the bare `code` if `of` yields nothing or if construction or lookup throws (a malformed BCP-47 tag, or an engine without the data).

## Relationships
No graph neighbors. The source comments say `languageLabel` follows the same idea and reasoning, and that `formatCountry` and the country pickers use the label. Neither link is expressed as an import in this file.

## Notes
- `i18n-iso-countries` was rejected because it failed the repo's 12-month maintenance window for dependencies.
- The `try/catch` is deliberate. `Intl.DisplayNames` throws on a malformed tag or an unsupported engine, and there is no non-throwing way to check either beforehand. The `no-restricted-syntax` ESLint rule is disabled on that line for this reason.
- A fallback to the raw code is silent, so callers can't tell a failed lookup from a successful one.
