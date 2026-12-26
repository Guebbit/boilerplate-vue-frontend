---
source: src/infrastructure/utils/use-ambient-error.ts
source_sha256: 040f74ed8f94a8ca844278167e1ca1a0483dc0672b9fde0aa07fc32f4288e0c2
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-24T23:31:03.465910+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-ambient-error.ts

## Purpose
Provides the error handler for fire-and-forget background reads. When such a read fails, the handler shows an "ambient" toast, and the module header says the failure is also reported to Faro. It is the "ambient" half of the blocked-vs-ambient failure strategy described in `docs/understand/request-flow-strategies.md#blocked-vs-ambient-failures`. `useMissingRecord` is the "record is not there" half.

## Key elements
- `useAmbientError()`: a composable that resolves `addMessage` from `useNotificationsStore()` (`@guebbit/vue-toolkit`). It returns a handler `(error: unknown) => void`.
  - The returned handler calls `notifyErrorMessages(addMessage, error)`, imported from `src/infrastructure/utils/errors.ts`, to toast the error's messages.
  - It is meant to be used as `fetchX().catch(onAmbientError)`.

## Relationships
- Depends on `src/infrastructure/utils/errors.ts` (`notifyErrorMessages`) for extracting and toasting messages, and on the notifications store from `@guebbit/vue-toolkit`.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file's content has no import of it or call to it. The Faro reporting mentioned in the header is not visible here.

## Notes
- Call `useAmbientError()` in `setup`, because the notifications store has to be resolvable there. Call the returned handler later from the `.catch`.
- The file has no error handling of its own. It only wires the store to `notifyErrorMessages`.
