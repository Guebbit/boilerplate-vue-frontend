---
source: src/infrastructure/utils/use-ambient-error.ts
source_sha256: 040f74ed8f94a8ca844278167e1ca1a0483dc0672b9fde0aa07fc32f4288e0c2
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-15T05:20:24.543046+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-ambient-error.ts

## Purpose
Provides the error handler for background (fire-and-forget) reads that fail. Instead of blocking the UI, a failure shows an ambient toast. The module doc says the failure is also reported to Faro. This file doesn't do that reporting itself. It is the "ambient" half of the blocked-vs-ambient failure strategy in `docs/understand/request-flow-strategies.md`. `useMissingRecord` is the "record is not there" half.

## Key elements
- **`useAmbientError()`** is a composable that returns a handler `(error: unknown) => void`.
  - It resolves `addMessage` from `useNotificationsStore()` (from `@guebbit/vue-toolkit`).
  - The handler it returns calls `notifyErrorMessages(addMessage, error)` to toast the rejected value's messages.
  - Intended usage: `fetchX().catch(onAmbientError)`.

## Relationships
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file doesn't import or call it. Any Faro reporting mentioned in the module doc isn't visible in this file's code.

## Notes
- Call `useAmbientError()` inside `setup`, because the notifications store has to be resolved there. Don't call it from inside the `.catch` callback.
- The returned handler swallows the error after toasting. It doesn't rethrow.
