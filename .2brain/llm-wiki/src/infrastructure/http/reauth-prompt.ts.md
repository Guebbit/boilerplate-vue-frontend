---
source: src/infrastructure/http/reauth-prompt.ts
source_sha256: 65bf5e3598f579c3103279ca4a9080643d56ab036bbba70daf64e5cef0924c6e
context_sha256: 1a42b79fabd7367ac064940143b1aa65dd28baad9105798691a78dd398caa43e
generated_at: 2026-12-14T08:10:17.237150+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/reauth-prompt.ts

## Purpose
Pinia store holding the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise shape as `src/ui/dialog.ts`, but resolves `void` rather than `boolean`, because a step-up answers "a fresh session now exists" rather than yes/no. It lives in `infrastructure/` because `step-up.ts` reads it directly and the infrastructure tier may not import `ui` (per the tier rules in `eslint.config.ts`).

## Key elements
- `useReauthPromptStore` — the Pinia store (id `'reauth-prompt'`). It holds at most one pending request.
- `isOpen` — computed. True while a request is pending. The dialog component that renders the prompt uses it to decide whether to show.
- `requiredMethods` — computed. The methods the open prompt must collect beyond the first proof, e.g. `['otp']`. It is empty when the prompt is closed.
- `requestStepUp(requiredMethods = [])` — opens the prompt and returns a `Promise<void>`. It is meant to be called by the step-up interceptor, not by components.
- `resolveStepUp()` — resolves the pending promise (a fresh session exists) and clears the pending entry.
- `rejectStepUp(reason)` — rejects the pending promise with `reason` and clears the entry. It is used when the visitor closes the dialog without re-proving their password. The reason is forwarded to the interceptor and is not shown to the visitor.
- `PendingStepUp` (internal interface) — `{ requiredMethods, resolve, reject }`.

## Relationships
- `src/infrastructure/http/step-up.ts` — the consumer. It calls `requestStepUp` with the methods the server's 401 response asked for and awaits the result. It is single-flight, so it never calls `requestStepUp` again while a request is outstanding.

## Notes
- The only renderer is a dialog component in the account module. The `POST /account/reauth` call and token adoption happen there, through `useReauthStore().reauth()`, not in this store.
- A viewer-change hook (`useResetOnViewerChange`) is registered so that a viewer change or logout rejects any pending prompt with `new Error('REAUTH_VIEWER_CHANGED')`. Per the source comment, the parked requests then each get their own 401 back and the dialog closes. It does nothing when nothing is pending.
- Calling `requestStepUp` while a request is already pending overwrites `pending`. The earlier promise is never settled. The design relies on `step-up.ts` being single-flight to avoid this.
- `resolveStepUp` and `rejectStepUp` are safe to call when nothing is pending, because they use optional chaining.
