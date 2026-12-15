---
source: src/infrastructure/utils/use-blocking-error.ts
source_sha256: 718687aafab764a476afa7dba4441f3ce8638a2ea8d70efd8e2da558d252592f
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T10:03:40.018131+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-blocking-error.ts

## Purpose
A Vue composable that holds the inline error state for a workflow that cannot proceed (a failed save, delete, refund or lookup, or a lookup that returned nothing). It is the inline counterpart to a toast. The message stays next to the form or panel it blocked, and real failures are still reported to Faro. It lives in `infrastructure/utils` rather than `ui/composables` because it touches observability, which the `ui` tier may not import (per the ESLint tier boundary rules).

## Key elements
- `useBlockingError()` creates one workflow's error state and returns a `UseBlockingErrorReturn`.
- `UseBlockingErrorReturn` is the exported interface for that return value.
- `message: Ref<string | undefined>` is the current message. It is `undefined` before a failure and after `clear`.
- `type: Ref<'error' | 'warning'>` is the tone. It starts as `'error'`. `InlineErrorAlert` reads it to colour the alert.
- `report(error)` sets `type` to `'error'` and `message` to the display text derived from the error. It then captures the original error through the observability store.
- `warn(text)` sets `type` to `'warning'` and `message` to the given, already-translated text. It sends nothing to Faro, because it is meant for expected absences such as an empty lookup.
- `clear()` resets `message` to `undefined`, typically before the next attempt.

## Relationships
- Pairs with `InlineErrorAlert` in `src/ui/molecules/`, which renders `message` and `type`.
- `src/infrastructure/utils/logger.ts` is a graph neighbour, but this file does not import it or call it directly.

## Notes
- The composable only writes `message` through `report` or `warn`. Callers must reset it to `undefined` themselves on their next success.
- `type` is meaningless while `message` is unset.
- The observability store is accessed inside `report`, at call time, not when the composable is created.
- `docs/understand/request-flow.md` explains whether a call site should use the toast or the inline pairing.
