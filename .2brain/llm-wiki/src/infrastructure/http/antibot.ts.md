---
source: src/infrastructure/http/antibot.ts
generated_at: 2026-12-19T06:08:47.539512+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/antibot.ts

## Purpose
Front-end helpers for forms that sit in front of the backend's `humanChallengeGate`. `.vue` files import from here instead of `@api` directly (restricted by `no-restricted-imports`). It attaches a solved human-challenge token to outgoing requests. It also detects the 403 that means the visitor should be shown the challenge widget and retry the same submit. The paired backend counterpart is a `human-challenge.ts` middleware in the backend repository.

## Key elements
- `withAntibotToken(token, options?)`: returns axios request config with the `antibot-challenge-token` header set to `token`.
  - If `token` is falsy (`undefined`, or an empty string), it returns `options` unchanged. This covers the `none` provider and a challenge that hasn't been solved yet.
  - Otherwise it returns a shallow copy of `options` whose `headers` merge any existing headers with the token header.
- `isAntibotVerificationFailed(error)`: returns `true` when the first structured API error on a rejected value has code `ERROR_CODES.ANTIBOT_VERIFICATION_FAILED`.
- `ANTIBOT_TOKEN_HEADER` (private): the header name `humanChallengeGate` reads on gated requests.

## Relationships
- Imports `getFirstApiError` from `src/infrastructure/http/envelope.ts`. That function extracts the first structured error from a caught value, and `isAntibotVerificationFailed` compares its `code`.
- Imports `ERROR_CODES` from `@api/error-codes` for the error code constant.
- Takes the `AxiosRequestConfig` type from axios.
- Its docs refer to the `HumanCheck` component, which emits the token, and to `orvalMutator`, which merges headers the same way. Neither is imported here.

## Notes
- Headers are merged with an object spread, so other per-call options such as `onUploadProgress` carry over. An ESLint `no-misused-spread` suppression on that line explains why the spread is safe.
- Only the first API error is checked. A response that carries the antibot code in a later position would not be detected.
