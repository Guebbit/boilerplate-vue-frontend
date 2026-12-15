---
source: src/infrastructure/utils/use-missing-record.ts
generated_at: 2026-12-14T10:04:01.014860+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-missing-record.ts

## Purpose
A composable for record detail pages that decides what to do when the API reports a record as missing or forbidden. A 404 or 403 redirects the visitor to the shell's Error page, so they are not left on loading placeholders forever. Any other failure is shown as an ambient toast.

## Key elements
- `useMissingRecord()`: the only export. It must be called in a setup context, because it calls `useRouter()` and `useNotificationsStore()`. It returns an `(error: unknown) => void` handler.
- Returned handler:
  - Checks the error against 404 and 403 with `absentIs`.
  - If neither status matches, it calls `notifyErrorMessages(addMessage, error)` and returns.
  - If one matches, it calls `router.replace` with route name `Error` and params `locale`, `status` and `message`. The locale is read from the current route's params.
- `NOT_FOUND_MESSAGE` (`'error-page.not-found'`): the message used for a 404. It lives in the `error-page.*` namespace.
- `FORBIDDEN_MESSAGE` (`'navigation.error-forbidden'`): the message used for a 403.

## Relationships
- `src/infrastructure/utils/logger.ts` is listed as a graph neighbor, but this file does not import or call it directly. The docblock says non-matching errors are "toasted and reported", so any logging probably happens inside `notifyErrorMessages`, which this file does not show.
- Otherwise the file depends only on external or helper modules: `useRouter` from `vue-router`, `useNotificationsStore` from `@guebbit/vue-toolkit`, and `absentIs` and `notifyErrorMessages` from the `errors.ts` helper.

## Notes
- The handler is meant to be passed as the `onError` of a page's `watch*` call and to the `catch` of a forced refetch.
- `router.replace` is used instead of `push`, so Back does not return to the dead page.
- The navigation promise is deliberately not awaited (`void`, with an ESLint disable comment). Per the comment, vue-router reports a failed navigation through the router's error hook.
- The `locale` param is stringified with `String(...)`.
- Only known message keys are allowed in the `error-page.*` namespace, according to the docblock.
