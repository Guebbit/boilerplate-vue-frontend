---
source: src/modules/account/two-factor-off.ts
source_sha256: 6e93fc74464a249f6378f2a160c024f73ed91854cfce7b226a5ee7da6933391c
context_sha256: 239ea451f51af7551045b1d1ba859680d7f9a1eeabafa31a096b8ddecf598ac6
generated_at: 2026-12-14T10:32:42.848220+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/two-factor-off.ts

## Purpose
Provides a single stateless check for the "2FA stop" condition: too many wrong codes in a row switched the authenticator app and emailed codes off, so only a backup code works until one is used. It is shared by the reauth dialog and the challenge view so both detect this refusal the same way.

## Key elements
- `isTwoFactorOff(value: unknown): boolean` — takes whatever a `.catch` caught and checks whether the first API error's `code` equals `ERROR_CODES.TWO_FACTOR_FACTORS_OFF`. The result is a boolean; if no API error can be extracted, the comparison does not match.

## Relationships
- Uses `getFirstApiError` (imported from the envelope helper in `@/infrastructure/http`) to pull the first error out of the unknown caught value.
- Uses `ERROR_CODES` from `@api/error-codes` for the `TWO_FACTOR_FACTORS_OFF` code.
- Consumed by `src/modules/account/components/ReauthDialog.vue` and `src/modules/account/views/TwoFactorChallenge.vue`, per the module doc comment.
- Covered by `src/modules/account/tests/two-factor-off.spec.ts`.

## Notes
- The input is typed `unknown` on purpose, since it is used at the `.catch` boundary. No type narrowing is needed by callers.
- Only the first API error is inspected. Any further errors in the response are ignored.
