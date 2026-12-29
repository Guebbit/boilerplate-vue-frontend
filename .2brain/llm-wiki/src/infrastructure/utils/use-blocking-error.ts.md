---
source: src/infrastructure/utils/use-blocking-error.ts
source_sha256: 1250b589bcdbc28c2d0e0b67a4b55c7143775deb7dfa4bf92c313b88564d4094
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-29T05:54:16.107279+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-blocking-error.ts

## Purpose
A Vue composable holding the error state for one blocked workflow (a save, delete, refund or lookup that failed or came back empty). It is the inline counterpart to toast-based `notifyErrorMessages` in `errors.ts`. The message stays next to the form or panel it blocked, where `InlineErrorAlert` (`src/ui/molecules/`) renders it. Real failures are still reported to Faro. It lives in `infrastructure` instead of `ui/composables` because it touches observability, which `ui` may not import.

## Key elements
- **`useBlockingError(failedText?)`**: the composable. `failedText` is an optional string, ref or getter. It is the toast text used when a failure lands after the page is gone, and if absent the toast repeats the message.
- **`UseBlockingErrorReturn`**: the return type, with these members:
  - `message: Ref<string | undefined>`: the current message. Callers reset it on their own next success.
  - `type: Ref<'error' | 'warning'>`: the tone, which `InlineErrorAlert` uses for colour.
  - `report(error, text?)`: for a caught failure. It sets the tone to `'error'` and the message to `text` or `getErrorMessage(error)`. It then sends the original error to `useObservabilityStore().captureException`. A dropped step (`isDroppedStep`) is ignored entirely.
  - `warn(text)`: for an expected absence, such as a lookup that matched nothing. It sets the tone to `'warning'` and does not send anything to Faro.
  - `clear()`: sets `message` to `undefined`, typically before the next attempt.
- **`outcomeUnknown`** (private): true when the error's `status` is `0`, or is `502`/`504` and `isGatewayFailure(error)` holds.

## Relationships
- Imports `useObservabilityStore` from `@/infrastructure/observability/store.ts` to capture exceptions.
- Imports `getErrorMessage`, `isDroppedStep` and `isGatewayFailure` from `@/infrastructure/utils/errors.ts`.
- Imports `usePageGone` from `@/infrastructure/utils/use-page-gone.ts` to detect that the page is gone.
- Imports `useSessionStore` from `@/infrastructure/session.ts` to read the viewer's id.
- Imports `useNotificationsStore` from `@guebbit/vue-toolkit` to show the fallback toast.
- The listed neighbour `logger.ts` is not imported here. Observability goes through the observability store instead.

## Notes
- **Outcome unknown:** when `outcomeUnknown` is true, `report` ignores the caller's `text`, because no fixed sentence about the outcome can be true. It uses `getErrorMessage(error)` instead.
- **Toast on late failures:** `tellIfGone` toasts only when the page is gone, a viewer id was recorded at scope disposal, and the current viewer id still matches it. If the user signed out or changed, nobody is told.
- **Toast text:**
  - `report` uses the message itself when the outcome is unknown. Otherwise it uses `text`, then `failedText`, then the message.
  - `warn` uses `failedText`, then `text`.
- **Scope disposal:** the viewer id is captured in `onScopeDispose(..., true)`, so the composable must be called inside an effect scope.
- Related docs, per the file header: `docs/understand/request-flow.md` and `docs/understand/request-flow-strategies.md#forms-and-late-answers`.
