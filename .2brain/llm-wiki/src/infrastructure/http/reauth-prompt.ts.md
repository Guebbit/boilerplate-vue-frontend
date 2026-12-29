---
source: src/infrastructure/http/reauth-prompt.ts
source_sha256: a8b319476db437a44a6402811dd938ee0ae2618e84d59a4e2bc473a59467a05b
context_sha256: 1a42b79fabd7367ac064940143b1aa65dd28baad9105798691a78dd398caa43e
generated_at: 2026-12-29T05:51:48.818213+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/reauth-prompt.ts

## Purpose
A Pinia store holding the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise shape as `ui/dialog.ts`, but resolves `void` instead of `boolean`, because a step-up answers "a fresh session now exists" rather than yes/no. It lives in `infrastructure/` because `step-up.ts` reads it directly and the infrastructure tier may not import `ui` (per the tier rules in `eslint.config.ts`).

## Key elements
- `useReauthPromptStore` — Pinia store (id `reauth-prompt`) that holds at most one pending step-up request.
- `isOpen` — computed. True while a request is pending.
- `requiredMethods` — computed. The methods the open prompt must collect beyond the first proof (for example `['otp']`). Empty when closed or when only recency is asked.
- `requestStepUp(requiredMethods = [])` — opens the prompt and returns a `Promise<void>`. It is meant to be called by the step-up interceptor, not by components.
- `resolveStepUp()` — resolves the pending promise (a fresh session exists) and clears the pending state.
- `rejectStepUp(reason)` — rejects the pending promise with `reason` and clears the pending state. The reason is forwarded to the interceptor and is not shown to the visitor.
- `PendingStepUp` (internal interface) — holds `requiredMethods`, `resolve` and `reject`.

## Relationships
- `src/infrastructure/http/step-up.ts` — the interceptor that calls `requestStepUp` with the 401's `details.methods`. It is single-flight and never calls `requestStepUp` again while one request is outstanding, which is why the store keeps only one pending entry.
- `@/infrastructure/utils/use-reset-on-viewer-change.ts` — `useResetOnViewerChange` is used to reject any pending prompt when the viewer changes or leaves.
- The dialog contributed by a sign-in module through the `app-dialogs` slot calls `resolveStepUp` after it makes the re-authentication call and adopts the fresh session. It calls `rejectStepUp` when the visitor closes it. The router also calls `rejectStepUp` on a page change.

## Notes
- Calling `requestStepUp` while a request is pending overwrites `pending` without settling the earlier promise. The store relies on the caller being single-flight.
- `resolveStepUp` and `rejectStepUp` do nothing if nothing is pending.
- On a viewer change the rejection reason is `new Error('REAUTH_VIEWER_CHANGED')`. Per the source comment, the parked requests each get their own 401 back and the dialog closes.
