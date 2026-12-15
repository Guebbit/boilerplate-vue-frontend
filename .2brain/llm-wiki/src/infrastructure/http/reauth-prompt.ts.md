---
source: src/infrastructure/http/reauth-prompt.ts
source_sha256: 65bf5e3598f579c3103279ca4a9080643d56ab036bbba70daf64e5cef0924c6e
context_sha256: 1a42b79fabd7367ac064940143b1aa65dd28baad9105798691a78dd398caa43e
generated_at: 2026-12-14T09:58:14.776271+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/reauth-prompt.ts

## Purpose
Pinia store holding the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise approach as `src/ui/dialog.ts`, but its promise resolves `void` rather than `boolean`, because a step-up answers "a fresh session now exists" rather than yes/no. It lives in `infrastructure/` instead of `ui/` because `step-up.ts` reads it directly, and the infrastructure tier may not import `ui` (per the tier rules in `eslint.config.ts`).

## Key elements
- `useReauthPromptStore` — Pinia store with id `'reauth-prompt'`. It holds at most one pending request.
  - `isOpen` — computed; true while a request is pending. `ReauthDialog.vue` uses it to decide whether to show.
  - `requiredMethods` — computed; the 401's `details.methods` (e.g. `['otp']`) that the re-authentication must also prove. It is an empty array while closed.
  - `requestStepUp(requiredMethods = [])` — opens the prompt and returns a `Promise<void>`. It is meant to be called by the step-up interceptor, never directly by a component.
  - `resolveStepUp()` — resolves the pending promise (a fresh session exists) and clears the pending entry.
  - `rejectStepUp(reason)` — rejects the pending promise with `reason` and clears the pending entry. The reason is forwarded to the interceptor and is not shown to the visitor.
- `PendingStepUp` (internal, not exported) — the pending entry's shape: `requiredMethods`, `resolve`, `reject`.

## Relationships
- `src/infrastructure/http/step-up.ts` — the interceptor that calls `requestStepUp`. It is single-flight, so it never calls `requestStepUp` again while one request is outstanding.

## Notes
- The store has a single `pending` slot, unlike the queue in `src/ui/dialog.ts`. A second `requestStepUp` call while one is pending would overwrite the first entry, so the single-flight behaviour in `step-up.ts` is what keeps this safe.
- `ReauthDialog.vue` is the only renderer. The actual `POST /account/reauth` call and token adoption happen there, through `useReauthStore().reauth()`, not in this store.
- The store registers `useResetOnViewerChange` so that, when the viewer changes or leaves, any pending prompt is rejected with `Error('REAUTH_VIEWER_CHANGED')`. The parked requests each get their own 401 back and the dialog closes.
- `resolveStepUp` and `rejectStepUp` do nothing when nothing is pending. This is why the viewer-change reset is safe to run at any time.
