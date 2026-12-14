---
source: tests/unit/app/error-messages.spec.ts
source_sha256: 306b250e0e1843ce182a3da40c244696b7e950aa11f78fd1377b73428e850506
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:55:25.550493+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/error-messages.spec.ts

## Purpose
Vitest unit test for `@/app/utils/error-messages`. It checks the predicate that both `Error.vue` and `src/app/router/index.ts`'s `onError` use, so that a message outside the app's own dictionary never reaches the page, the URL or Umami's pageview verbatim.

## Key elements
- `describe('isKnownErrorMessage')`: the only test suite in the file.
- Table test (`it.each`) of message → expected result:
  - `error-page.not-found`, `error-page.unexpected` and `navigation.error-forbidden` return `true`.
  - A dynamic-import failure message (`Failed to fetch dynamically imported module: https://example.com/assets/x.js`), `Network Error` and the empty string return `false`.
- Test that `GENERIC_ERROR_KEY` itself passes `isKnownErrorMessage`. The test comment says `Error.vue` translates it like any other known key, so this also sanity-checks the fixture above.

## Relationships
- Imports `GENERIC_ERROR_KEY` and `isKnownErrorMessage` from `@/app/utils/error-messages`, the only module under test.

## Notes
- Known keys look like dotted translation keys (`error-page.*`, `navigation.*`). Raw runtime error text, such as network or chunk-load failures, is treated as unknown.
