---
source: src/infrastructure/http/antibot.ts
source_sha256: d4ec018e571efa7d35d22f3399c79170b9d242de5f72bc83392510c456adf0c2
context_sha256: ccbf8d8228da45ac00a655deb4fd9153032978ce3fb0ad55b4c6bf5406f5bd70
generated_at: 2026-12-29T05:06:48.958043+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/antibot.ts

## Purpose
Client-side helpers for forms protected by the backend's `humanChallengeGate`. Vue components import from here rather than from `@api` directly (enforced by `no-restricted-imports`). The file holds and spends the solved human-check token, attaches it to a request, and detects the 403 that means "show the widget and retry". The server counterpart is `human-challenge.ts` in the paired backend's `src/infrastructure/http/middlewares/`.

## Key elements
- `useAntibotToken()`: composable for one form's solved check. It returns:
  - `token`: a `ref<string>`, set from `HumanCheck`'s `solved` event.
  - `resetSignal`: a numeric `ref`. Passed to the checkbox widget, where an increment empties it.
  - `spendToken(attempt)`: calls `attempt` with the current token. When it settles, it clears the token and increments `resetSignal`, on success or failure. If no token was sent, it does nothing.
- `withAntibotToken(token, options?)`: returns `options` unchanged when there is no token. Otherwise it returns a shallow copy whose headers include `antibot-challenge-token` alongside any headers already set. Other axios options, such as `onUploadProgress`, are kept.
- `isAntibotVerificationFailed(error)`: `true` when the first structured API error has code `ERROR_CODES.ANTIBOT_VERIFICATION_FAILED`.
- `ANTIBOT_TOKEN_HEADER` (private constant): the header name `antibot-challenge-token`, which the server gate reads.

## Relationships
- `./envelope.ts`: `isAntibotVerificationFailed` uses its `getFirstApiError` to read the first error from a rejected value.
- `@api/error-codes`: supplies `ERROR_CODES.ANTIBOT_VERIFICATION_FAILED`.
- `HumanCheck` (component): per the doc comments, it supplies the token and consumes `resetSignal`.

## Notes
- Tokens are single-use. The server consumes a token before it checks anything else, so a failed attempt that carried a token still spends it. The user must tick the box again, which is why `spendToken` clears the token in `.finally`.
- When the provider is `none`, or the visitor hasn't solved the check, the token is `undefined`. In that case `withAntibotToken` attaches nothing.
- Typical flow:
  1. Submit through `spendToken` with `withAntibotToken`.
  2. If `isAntibotVerificationFailed` matches the error, show `HumanCheck` inline.
  3. Retry the same submit.
- The `eslint-disable` on the header spread is deliberate. It copies AxiosHeaders' own enumerable entries, the same way `orvalMutator` merges headers.
