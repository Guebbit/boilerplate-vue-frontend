---
source: src/infrastructure/utils/use-blocking-error.ts
source_sha256: 1250b589bcdbc28c2d0e0b67a4b55c7143775deb7dfa4bf92c313b88564d4094
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-29T05:09:26.594648+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-blocking-error.ts

## Purpose
A Vue composable holding the inline error state of one blocked workflow (a failed save, delete, refund or lookup, or an empty lookup). A view renders it through `InlineErrorAlert` instead of a toast, so the message stays next to whatever it blocked. It is the inline counterpart of `notifyErrorMessages` in `errors.ts`: real failures are still reported to Faro, but the message isn't queued as a toast. It lives in `infrastructure/utils` rather than `ui/composables` because it touches observability, which the `ui` tier may not import (per `eslint.config.ts` boundary rules).

## Key elements
- **`useBlockingError(failedText?)`**: the exported composable. `failedText` is a string, ref or getter describing what failed. It is used as the toast text if the page is gone. Returns `UseBlockingErrorReturn`.
- **`UseBlockingErrorReturn`**: the return interface.
  - `message`: `Ref<string | undefined>`. Callers reset it on their own next success.
  - `type`: `Ref<'error' | 'warning'>`. `InlineErrorAlert` uses it for colour.
  - `report(error, text?)`: records an error and sends it to Faro.
  - `warn(text)`: records an expected absence (for example, a lookup that matched nothing) as a `'warning'`. It does not report to Faro.
  - `clear()`: sets `message` back to `undefined`.
- **`outcomeUnknown` (private)**: true when the error has `status === 0`, or a 502/504 that `isGatewayFailure` confirms. In that case the outcome of the write is unknown.

## Behavior of `report`
- A dropped step (`isDroppedStep`) is ignored entirely.
- The message is the supplied `text`, or `getErrorMessage(error)` if none is given. If the outcome is unknown, `text` is discarded and `getErrorMessage(error)` is always used, because no fixed sentence about the result can be true.
- It sets `type` to `'error'` and calls `useObservabilityStore().captureException(error)` with the original error.
- It then calls the late-toast logic described below.

## Relationships
- `logger.ts` is a graph neighbor, but this file doesn't import it. Observability goes through `useObservabilityStore` from `@/infrastructure/observability/store.ts`.
- Dependencies:
  - `errors.ts`: `getErrorMessage`, `isDroppedStep`, `isGatewayFailure`.
  - `use-page-gone.ts`: `usePageGone`.
  - `session.ts`: `useSessionStore`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore`.
- The `InlineErrorAlert` molecule in `src/ui/molecules/` consumes `message` and `type`.

## Notes
- **Late failures become toasts.** `report` and `warn` call an internal `tellIfGone`. If the page is gone (`usePageGone()`), it calls `useNotificationsStore().addMessage(text)`.
  - The toast text for `report` is the unknown-outcome message, else `text`, else `failedText`, else the message. The toast text for `warn` is `failedText`, else the text.
  - The toast is shown only if the same viewer who was present when the scope was disposed is still signed in. The `onScopeDispose` callback records the viewer id as `leftBy`. If nobody was signed in at disposal, or the viewer has since signed out or changed, no toast is shown.
- `onScopeDispose(..., true)` is called with its second argument `true`, so no warning is emitted if there is no active effect scope.
- Which error-handling pairing a call site should use is covered in `docs/understand/request-flow.md` and `docs/understand/request-flow-strategies.md#forms-and-late-answers`.
