---
source: src/infrastructure/http/antibot.ts
source_sha256: 5487d2a3605b74951cdfb8754489cd7569afe3fee3eeabc9f7d30004f488b5b1
context_sha256: ccbf8d8228da45ac00a655deb4fd9153032978ce3fb0ad55b4c6bf5406f5bd70
generated_at: 2026-12-14T08:08:09.140392+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/antibot.ts

## Purpose
Frontend helpers for forms that post to backend endpoints guarded by `humanChallengeGate`. A `.vue` file imports these helpers instead of `@api` directly (`no-restricted-imports`). The helpers attach a solved human-challenge token to a request and detect the failure that means "show the widget and retry." The paired backend counterpart is `<paired-backend>/src/infrastructure/http/middlewares/human-challenge.ts`.

## Key elements
- **`withAntibotToken(token, options?)`** merges a solved `HumanCheck` token into an axios request config's headers under `antibot-challenge-token`, alongside any headers the caller already set.
  - With a falsy token (`undefined` when the provider is `none` or the visitor hasn't solved it yet), it returns `options` unchanged.
  - Otherwise it returns a shallow copy of `options` with the extra header.
- **`isAntibotVerificationFailed(error)`** returns `true` when the first structured API error on a rejected value has code `ERROR_CODES.ANTIBOT_VERIFICATION_FAILED`. It signals that the UI should render `HumanCheck` inline and let the visitor retry the same submit.
- **`ANTIBOT_TOKEN_HEADER`** is a module-private constant. It holds the header name `humanChallengeGate` reads on gated requests.

## Relationships
- Uses `getFirstApiError` from `src/infrastructure/http/envelope.ts` to pull the first structured error out of an unknown rejected value. This is how `isAntibotVerificationFailed` reads the error code.
- Also imports `ERROR_CODES` from `@api/error-codes` and the `AxiosRequestConfig` type from `axios`.

## Notes
- The header spread carries an `eslint-disable` for `no-misused-spread`. The comment says the object spread copies exactly AxiosHeaders' own enumerable entries, and that `orvalMutator` merges headers the same way.
- The helpers only attach a header and classify an error. Rendering `HumanCheck` and retrying the submit are left to the calling form.
