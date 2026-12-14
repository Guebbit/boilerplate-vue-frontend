---
source: src/infrastructure/utils/use-blocking-error.ts
source_sha256: 718687aafab764a476afa7dba4441f3ce8638a2ea8d70efd8e2da558d252592f
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:15:32.537071+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-blocking-error.ts

## Purpose
A Vue composable holding the inline error state for a workflow that cannot proceed (a failed save, delete, refund or lookup, or a lookup that returned nothing). It is the inline counterpart to `notifyErrorMessages`. Failures still reach Faro, but the message stays next to the form or panel it blocked instead of going into the toast queue. It is paired with `InlineErrorAlert` (`src/ui/molecules/`). It lives in `infrastructure` rather than `ui/composables` because it touches observability, which `ui` may not import (per the tier boundary rules in `eslint.config.ts`).

## Key elements
- `useBlockingError()`: factory that returns one workflow's own error state. Each call creates independent refs.
- `UseBlockingErrorReturn`: the return type, with these members:
  - `message: Ref<string | undefined>`: the current message. It is `undefined` before a failure or after `clear`.
  - `type: Ref<'error' | 'warning'>`: the tone. It defaults to `'error'` and is read by `InlineErrorAlert` to colour the alert.
  - `report(error)`: sets `type` to `'error'` and `message` to `getErrorMessage(error)`, then sends the original error to Faro via `useObservabilityStore().captureException`.
  - `warn(text)`: sets `type` to `'warning'` and `message` to the already-translated `text`. It does not report to Faro. It is meant for expected absences, such as a lookup that matched nothing.
  - `clear()`: resets `message` to `undefined`, typically before the next attempt.

## Relationships
- Pairs with `InlineErrorAlert` in `src/ui/molecules/` for rendering.
- `src/infrastructure/utils/logger.ts` is a graph neighbour, but this file does not import or call it. Observability goes through the observability store instead.

## Notes
- The composable never clears the message on success. Callers must reset it themselves, via `clear()` or by setting `message` to `undefined`.
- `type` is not reset by `clear()`, so it is only meaningful while `message` is set.
- Use `report` for real failures and `warn` for expected empty results. Only `report` reaches Faro.
- See `docs/understand/request-flow.md` for choosing between the toast and inline pairings.
