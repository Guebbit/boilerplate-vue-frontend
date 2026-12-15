---
source: src/infrastructure/utils/use-ambient-error.ts
generated_at: 2026-12-14T10:03:29.997765+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-ambient-error.ts

## Purpose
Composable that supplies the error handler for fire-and-forget background reads. When such a read fails, the handler shows an "ambient" toast and reports the error to Faro. It is the "ambient" half of the blocked-vs-ambient failure split described in `docs/understand/request-flow-strategies.md#blocked-vs-ambient-failures`. `useMissingRecord` covers the "record is not there" half.

## Key elements
- `useAmbientError()`: the only export. It resolves `addMessage` from `useNotificationsStore()` (`@guebbit/vue-toolkit`) and returns a handler `(error: unknown) => void`. The handler calls `notifyErrorMessages(addMessage, error)`.

Intended usage: `fetchX().catch(onAmbientError)`.

## Relationships
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file does not import it or call it directly. The Faro reporting mentioned in the module doc is not visible in this file's code.
- Outside the graph neighbors, the file imports `notifyErrorMessages` from `@/infrastructure/utils/errors.ts`, which turns the rejected value into toast messages, and `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- Call `useAmbientError()` during `setup`, where the notifications store can be resolved, not inside the async callback.
- The handler accepts `unknown`, so it can be attached directly to a promise `.catch`.
