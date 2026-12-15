---
source: tests/unit/app/error-messages.spec.ts
source_sha256: 306b250e0e1843ce182a3da40c244696b7e950aa11f78fd1377b73428e850506
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:08:18.875883+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/error-messages.spec.ts

## Purpose
Vitest unit test for `isKnownErrorMessage` and `GENERIC_ERROR_KEY` from `@/app/utils/error-messages`. Per the file's header comment, the predicate is shared by the error page and the router's `onError` handler. It ensures that only messages in the app's own dictionary reach the page, the URL, or Umami's pageview verbatim.

## Key elements
- **`isKnownErrorMessage` table test** (`it.each`): checks the predicate against known and unknown inputs.
  - Returns `true` for `error-page.not-found`, `error-page.unexpected` and `navigation.error-forbidden`.
  - Returns `false` for a dynamic-import failure message (`Failed to fetch dynamically imported module: …`), `Network Error` and an empty string.
- **Generic key test**: asserts `isKnownErrorMessage(GENERIC_ERROR_KEY)` is `true`, so the generic key is translated like any other known key.

## Relationships
- Imports `GENERIC_ERROR_KEY` and `isKnownErrorMessage` from `@/app/utils/error-messages`, which is the only module under test.
- It has no other graph neighbors.

## Notes
- Known keys look like dotted i18n-style identifiers (`error-page.*`, `navigation.*`). Raw runtime error text, such as network or chunk-load failures, is treated as unknown.
- The second test checks that the generic key is accepted, which the table of fixtures above does not cover.
