---
source: src/app/vue-error-handler.ts
source_sha256: bf26f3dacf9c7a43c147c3de18655f83577cb0019b1bfd10b2c5621dbf9cebe7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:54:08.747575+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/vue-error-handler.ts

## Purpose
Provides the Vue app's last-resort error handler, intended for `app.config.errorHandler` (wired in `main.ts`). When a component's render, setup, or watcher throws and nothing downstream catches it, this logs the error, reports it to Faro through the observability store, and shows the visitor a generic error notification instead of leaving a blank page.

## Key elements
- **`handleUncaughtVueError(error, instance, info): void`** – the only export, matching Vue's `errorHandler` signature.
  - Logs `'[Vue]'`, `info`, and `error` via `logger.error`.
  - Calls `useObservabilityStore().captureException(...)`. Non-`Error` values are wrapped with `new Error(String(error))`.
  - Calls `useNotificationsStore().addMessage(translate(GENERIC_ERROR_KEY))` to show a translated generic message.
  - `instance` is unused. `info` is Vue's lifecycle-hook description (e.g. "render function").

## Relationships
- `@guebbit/vue-toolkit`: `useNotificationsStore` supplies `addMessage` for the user-facing notification.
- `@/i18n`: `translate` localizes the message.

## Notes
- The store calls sit inside a `try/catch` that swallows any failure. The stores may not be initialised yet (e.g. an error during bootstrap, before `setActivePinia`), and reporting the original error must not throw a second error that replaces it. The ESLint `no-restricted-syntax` rule is disabled on that `try` for this reason.
- Logging happens before the `try`, so the error is always logged even if reporting and notification fail.
