---
source: src/ui/composables/use-form-notice.ts
source_sha256: baaa732ba5f40096b3ff5190b6c35add889440e99a573e59e1cd46d4e7c0a35a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:13:54.943217+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-form-notice.ts

## Purpose
Owns the lifecycle of the shared "Please fix the highlighted form errors" notice that forms show when a send is refused. The notice is dismissed only by events (form re-sent, page left, surrounding dialog closed), never by a timer, so slow readers aren't deprived of it (WCAG 2.2.1). The fields keep their own errors regardless.

## Key elements
- `hideFormNotice(): void` — reads the notifications store (`useNotificationsStore` from `@guebbit/vue-toolkit`), translates the key `generic.fix-errors`, and calls `hideMessage(id)` for every message whose text equals that translation. All other toasts are left untouched.

## Relationships
No graph neighbors. It depends on two external pieces:
- `useNotificationsStore` from `@guebbit/vue-toolkit` for `messages` and `hideMessage`.
- `translate` from `@/i18n` to resolve the notice text.

## Notes
- Matching is by translated message text, not by ID, so it hides the notice "whichever form raised it". Any other toast with identical text would also be hidden.
- The module comment names the intended triggers (re-send, page leave, dialog close), but this file only exposes the hide function. Callers must invoke it at those moments.
- The file lives under `composables` but exports a plain function rather than a `use*` composable.
