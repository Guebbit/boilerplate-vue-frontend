---
source: src/infrastructure/http/antibot.ts
source_sha256: 5487d2a3605b74951cdfb8754489cd7569afe3fee3eeabc9f7d30004f488b5b1
context_sha256: ccbf8d8228da45ac00a655deb4fd9153032978ce3fb0ad55b4c6bf5406f5bd70
generated_at: 2026-12-24T23:30:01.224927+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/antibot.ts

## Purpose
Frontend helpers for forms that call a backend route guarded by `humanChallengeGate`. Vue files use this module instead of importing `@api` directly (enforced by the `no-restricted-imports` lint rule). It attaches a solved human-challenge token to a request and detects the specific 403 that means the visitor should solve the widget and retry. It pairs with the backend's human-challenge middleware.

## Key elements
- `withAntibotToken(token, options?)` merges the `antibot-challenge-token` header into an `AxiosRequestConfig`.
  - If `token` is falsy (`undefined` because the provider is `none`, or because the visitor hasn't solved the challenge), it returns `options` unchanged.
  - Otherwise it returns a shallow copy of `options` whose `headers` keep the caller's existing headers and add the token.
- `isAntibotVerificationFailed(error)` returns `true` when the first structured API error on a rejected value has code `ERROR_CODES.ANTIBOT_VERIFICATION_FAILED`. Callers use it to render `HumanCheck` inline and retry the same submit.
- `ANTIBOT_TOKEN_HEADER` is a private constant for the header name that `humanChallengeGate` reads.

## Relationships
- `src/infrastructure/http/envelope.ts`: `isAntibotVerificationFailed` uses its `getFirstApiError` to pull the first structured error out of the caught value.

## Notes
- `withAntibotToken` returns `undefined` when there is no token and no `options`, so its return type is `AxiosRequestConfig | undefined`.
- The header merge uses an object spread, which copies `AxiosHeaders`' own enumerable entries. An ESLint disable comment covers this, and the comment says `orvalMutator` merges headers the same way.
