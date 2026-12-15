---
source: src/i18n/country-label.ts
source_sha256: e44f00d6f8bea37ca89ec9b715feb95cabb1ab90b00f83a65c672afca48cd001
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:54:21.608706+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/country-label.ts

## Purpose
Provides a single helper that turns an ISO 3166-1 alpha-2 country code into a country name localized in the current viewing language. It labels the options in the country pickers and, through `formatCountry`, printed addresses. Its doc comment describes it as the same idea as `languageLabel` in `language-label.ts`.

## Key elements
- `countryLabel(code, viewingLocale)`: returns `new Intl.DisplayNames([viewingLocale], { type: 'region' }).of(code)`. It falls back to the bare `code` when that result is nullish, or when `Intl.DisplayNames` throws (a malformed BCP-47 tag, or an engine without the data).

## Relationships
No graph neighbors. The file has no imports and no recorded dependency-graph interactions.

## Notes
- It uses the browser's built-in `Intl.DisplayNames`, so it adds no dependency. `i18n-iso-countries` was rejected because it failed the repo's 12-month maintenance window for dependencies.
- The `try/catch` is needed because there is no non-throwing way to validate the locale tag or engine support beforehand. The ESLint `no-restricted-syntax` rule is disabled on that line for this reason.
- The result is never an error. Callers get either the localized name or the raw code, so an unresolvable input shows as the code (for example `IT`).
