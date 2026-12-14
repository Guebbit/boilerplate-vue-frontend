---
source: src/infrastructure/utils/use-ambient-error.ts
generated_at: 2026-12-14T08:15:21.647233+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-ambient-error.ts

## Purpose
Composable that supplies the error handler for fire-and-forget background reads. When such a read fails, the handler shows an ambient toast with the error's messages. The module doc describes it as the "ambient" half of the blocked-vs-ambient failure strategy in `docs/understand/request-flow-strategies.md`, with `useMissingRecord` as the "record is not there" half.

## Key elements
- `useAmbientError()`: the only export. It resolves the notifications store's `addMessage` and returns a handler `(error: unknown) => void`. The handler passes `addMessage` and the error to `notifyErrorMessages`.

Intended usage: `fetchX().catch(onAmbientError)`.

## Relationships
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file does not import or call it. The module doc says failures are "reported to Faro", and no code here does that. Any reporting would have to happen inside `notifyErrorMessages`, which is not visible in this file.

## Notes
- Call `useAmbientError()` in `setup`, where the notifications store can be resolved. Do not call it inside the catch callback or other async code.
- The returned handler takes `unknown`, so it can be attached directly to a promise `.catch`.
- External dependencies: `useNotificationsStore` from `@guebbit/vue-toolkit` provides `addMessage`, and `notifyErrorMessages` from `@/infrastructure/utils/errors.ts` turns the rejected value into toast messages.
