---
source: src/infrastructure/http/antibot.ts
source_sha256: d4ec018e571efa7d35d22f3399c79170b9d242de5f72bc83392510c456adf0c2
context_sha256: ccbf8d8228da45ac00a655deb4fd9153032978ce3fb0ad55b4c6bf5406f5bd70
generated_at: 2026-12-29T05:51:14.910858+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/antibot.ts

## Purpose
Client-side helpers for forms protected by the backend's `humanChallengeGate`. It manages the solved human-check token, attaches it to API requests, and detects the 403 that means "show the widget and retry". Per the file's header, `.vue` files should call this module rather than import `@api` directly (`no-restricted-imports`). The server counterpart is `<paired-backend>/src/infrastructure/http/middlewares/human-challenge.ts`.

## Key elements
- **`useAntibotToken()`**: composable holding one form's solved check. It returns:
  - `token`: a `ref<string>` to set from `HumanCheck`'s `solved` event.
  - `resetSignal`: a numeric `ref` to pass to the check box. Raising it empties the box.
  - `spendToken(attempt)`: runs `attempt(sent)` with the current token. In a `finally`, it clears the token and increments `resetSignal`, whether the attempt succeeded or failed. If no token was sent, it does nothing.
- **`withAntibotToken(token, options?)`**: returns `options` unchanged when `token` is falsy. Otherwise it returns a shallow copy of the axios config with the `antibot-challenge-token` header merged in next to any existing headers.
- **`isAntibotVerificationFailed(error)`**: returns `true` when the first structured API error has code `ERROR_CODES.ANTIBOT_VERIFICATION_FAILED`.
- **`ANTIBOT_TOKEN_HEADER`** (private): the header name `antibot-challenge-token`, which the server reads on every gated request.

## Relationships
- Imports `getFirstApiError` from `./envelope.ts`. `isAntibotVerificationFailed` uses it to read the first error out of a rejected value.
- Imports `ERROR_CODES` from `@api/error-codes` for the `ANTIBOT_VERIFICATION_FAILED` code.
- Uses the `AxiosRequestConfig` type from axios and `ref` from Vue.
- The comments name `HumanCheck` (the widget that emits the token) and `orvalMutator` (which merges headers the same way). Neither is imported here.

## Notes
- The server uses up a token before it checks anything else, so a failed try also burns it. `spendToken` therefore always clears the token and bumps `resetSignal`, and the user must tick the box again.
- When the provider is `none` or the visitor hasn't solved the check, the token is `undefined`. No header is added and `spendToken` doesn't reset anything.
- The header merge spreads `options?.headers` with a `no-misused-spread` ESLint suppression, because spreading `AxiosHeaders` copies its own enumerable entries.
