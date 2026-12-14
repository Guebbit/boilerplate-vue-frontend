---
source: src/infrastructure/utils/use-missing-record.ts
source_sha256: 6638a29360f4de5a1eccb334bbb72f06cd38106865c4879dbc66cc460a4be9ab
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:15:51.377870+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-missing-record.ts

## Purpose
A composable for record detail pages that handles the API reporting a record as missing (404) or forbidden (403). Instead of leaving the page stuck on loading placeholders, the visitor is sent to the shell's Error page. Any other failure is shown as an ambient toast.

## Key elements
- `useMissingRecord()` is the only export. It must be called in a setup context, because it calls `useRouter()` and `useNotificationsStore()`. It returns a handler `(error: unknown) => void`, meant to be used as the `onError` of a page's `watch*` call or in the `catch` of a forced refetch.
  - If `absentIs(error, 404)` or `absentIs(error, 403)` matches, it calls `router.replace` to the `Error` route. The params are the current `locale` (as a string), the `status`, and a message key.
  - Otherwise it calls `notifyErrorMessages(addMessage, error)`, which toasts and reports the error.
- `NOT_FOUND_MESSAGE` is `'error-page.not-found'`, used for 404.
- `FORBIDDEN_MESSAGE` is `'navigation.error-forbidden'`, used for 403.

## Relationships
- `src/infrastructure/utils/logger.ts` is the only graph neighbor. This file does not import it or use it directly, so there is no direct interaction visible here.
- Its helpers `absentIs` and `notifyErrorMessages` and the libraries `vue-router` (`useRouter`) and `@guebbit/vue-toolkit` (`useNotificationsStore`) are imported, but they are not graph neighbors.

## Notes
- `router.replace` is used rather than `push`, so Back does not return to the dead page.
- The navigation promise is deliberately discarded with `void` and an ESLint disable comment. The comment says a failed navigation is reported through the router's error handler.
- The 404 message key is in the `error-page.*` namespace, which the comments say only accepts known keys. The 403 key is in `navigation.*`.
