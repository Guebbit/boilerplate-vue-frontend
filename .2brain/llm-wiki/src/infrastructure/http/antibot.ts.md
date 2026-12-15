---
source: src/infrastructure/http/antibot.ts
generated_at: 2026-12-14T09:56:07.870608+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/antibot.ts

## Purpose
Frontend helpers for forms that submit to a backend route protected by `humanChallengeGate`. Vue components import this module instead of `@api` directly (enforced by the `no-restricted-imports` lint rule). It attaches a solved human-challenge token to a request and detects the 403 that means the challenge failed. The module doc points to the paired backend's human-challenge middleware (`src/infrastructure/http/middlewares/human-challenge.ts` in that backend repo).

## Key elements
- `withAntibotToken(token, options?)`: takes the token emitted by `HumanCheck` and merges it into the request's axios headers under `antibot-challenge-token`.
  - If `token` is falsy (the provider is `none`, or the visitor has not solved the challenge yet), it returns `options` unchanged.
  - Otherwise it returns a shallow copy of `options` with the header added next to any existing headers.
- `isAntibotVerificationFailed(error)`: returns `true` when the first structured API error on a rejected value has the `ANTIBOT_VERIFICATION_FAILED` error code. Callers use it to render `HumanCheck` inline and let the visitor retry the same submit.
- `ANTIBOT_TOKEN_HEADER` (not exported): the header name `humanChallengeGate` reads.

## Relationships
- `envelope.ts`: `isAntibotVerificationFailed` uses its `getFirstApiError` to pull the first structured error out of the caught value.

## Notes
- The header merge spreads `options?.headers`, which may be an `AxiosHeaders` instance. An ESLint disable for `no-misused-spread` covers this, and the comment says `orvalMutator` merges headers the same way.
- Existing options such as `onUploadProgress` are preserved in the returned config.
