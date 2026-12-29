---
source: src/modules/account/two-factor-off.ts
source_sha256: 54533ecff877ba8cacd1370a27817e6f16e4af1177280fcfe37b1514f38b0c74
context_sha256: 239ea451f51af7551045b1d1ba859680d7f9a1eeabafa31a096b8ddecf598ac6
generated_at: 2026-12-29T06:00:10.429389+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/two-factor-off.ts

## Purpose
Provides a single, stateless check for the "2FA stop" condition. This is the refusal the API returns after too many wrong codes in a row. When it happens, the authenticator app and emailed codes are switched off until a backup code works or an email undo leaves no app on. The reauth dialog and the challenge view share this check, so the logic lives in one place.

## Key elements
- `isTwoFactorOff(value: unknown): boolean` is the only export. It takes whatever a `.catch` caught and returns whether the first API error's `code` equals `ERROR_CODES.TWO_FACTOR_FACTORS_OFF`.

## Relationships
- **Imports** `ERROR_CODES` from `@api/error-codes` for the error code constant.
- **Imports** `getFirstApiError` from `@/infrastructure/http/envelope.ts` to pull the first error out of the caught value.
- **`components/ReauthDialog.vue`** and **`views/TwoFactorChallenge.vue`** are the two consumers named in the module doc comment.
- **`tests/two-factor-off.spec.ts`** is the spec for this file.

## Notes
- The parameter is typed `unknown`, so callers can pass a caught value without narrowing it first.
- Only the first API error is checked. If `getFirstApiError` returns nothing for the value, the optional chaining yields `undefined`, which does not equal the code, so the result is `false`.
