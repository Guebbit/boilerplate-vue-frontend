---
source: src/app/vue-error-handler.ts
source_sha256: bf26f3dacf9c7a43c147c3de18655f83577cb0019b1bfd10b2c5621dbf9cebe7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:06:14.481834+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/vue-error-handler.ts

## Purpose
Provides the Vue app's last-resort error handler, intended for `app.config.errorHandler` and wired in `main.ts`. When a component's render, setup or watcher throws and nothing downstream catches it, this reports the error to Faro and shows the visitor a generic error notification instead of leaving a blank page.

## Key elements
- `handleUncaughtVueError(error, instance, info): void` — matches Vue's `errorHandler` signature.
  - Logs `'[Vue]'`, `info` and the error via `logger.error`.
  - Calls `useObservabilityStore().captureException(...)`. A non-`Error` value is wrapped with `new Error(String(error))`.
  - Calls `useNotificationsStore().addMessage(translate(GENERIC_ERROR_KEY))` to notify the visitor.
  - `instance` is unused, because Faro receives the error itself rather than the component it came from.

## Relationships
No graph neighbors are listed, so no interactions with other files in the dependency graph are documented here. The file's only imports from outside the project's own modules are the `ComponentPublicInstance` type from `vue` and `useNotificationsStore` from `@guebbit/vue-toolkit`. It also imports `translate` from `@/i18n`.

## Notes
- The store calls sit in a `try/catch` that swallows any failure. Errors thrown during app bootstrap can occur before `setActivePinia` runs, when the stores are not yet usable. Reporting must not throw a second error that masks the original.
- The `catch` is silent, so in that case the error is only logged and no notification is shown.
- The file carries an ESLint disable for `no-restricted-syntax` on the `try`, with the justification that an observability or notification failure must never mask the error it is reporting.
