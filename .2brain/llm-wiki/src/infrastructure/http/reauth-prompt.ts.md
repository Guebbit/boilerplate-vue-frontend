---
source: src/infrastructure/http/reauth-prompt.ts
source_sha256: a8b319476db437a44a6402811dd938ee0ae2618e84d59a4e2bc473a59467a05b
context_sha256: 1a42b79fabd7367ac064940143b1aa65dd28baad9105798691a78dd398caa43e
generated_at: 2026-12-29T05:07:20.903191+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/reauth-prompt.ts

## Purpose
A Pinia store that holds the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise shape as `ui/dialog.ts`, but resolves `void` instead of `boolean`, because a step-up answers "a fresh session now exists", not yes/no. It lives in `infrastructure/` rather than `ui/` because `step-up.ts` reads it directly, and the infrastructure tier may not import `ui` (see the tier rules in `eslint.config.ts`).

## Key elements
- `useReauthPromptStore` – the Pinia store (id `reauth-prompt`). It holds at most one pending request, unlike `ui/dialog.ts`'s queue.
  - `isOpen` – computed. True while a request is pending.
  - `requiredMethods` – computed. The extra proofs the open prompt must collect (for example `['otp']`). It is empty while closed.
  - `requestStepUp(requiredMethods = [])` – creates the pending entry and returns a `Promise<void>`. It is called by the step-up interceptor, never directly by a component.
  - `resolveStepUp()` – resolves the pending promise (a fresh session exists) and clears the entry.
  - `rejectStepUp(reason)` – rejects the pending promise and clears the entry. The dialog calls it when the visitor closes it, and the router calls it on a page change. The reason goes to the interceptor and is never shown to the visitor.
- `PendingStepUp` (internal interface) – `{ requiredMethods, resolve, reject }`.

## Relationships
- `step-up.ts` – the interceptor calls `requestStepUp` with the 401's `details.methods`. It is single-flight, so it never calls `requestStepUp` again while one request is outstanding. This is why the store holds only one entry.
- `@/infrastructure/utils/use-reset-on-viewer-change.ts` – the store registers `useResetOnViewerChange` so a viewer change or departure rejects the pending prompt with `Error('REAUTH_VIEWER_CHANGED')`.
- The dialog (contributed by a sign-in module through the `app-dialogs` slot) makes the re-authentication call, adopts the fresh session, and then resolves or rejects through this store.

## Notes
- Calling `requestStepUp` while a prompt is pending would overwrite `pending` without settling the earlier promise. The code relies on `step-up.ts` never doing this.
- `resolveStepUp` and `rejectStepUp` do nothing if no request is pending.
- On a viewer change, the parked requests each get their own 401 back and the dialog closes.
