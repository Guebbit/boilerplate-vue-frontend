---
source: tests/unit/app/guards/authentications.spec.ts
source_sha256: bb5161147fab5d5f4d4a3849fd5c11d404155268ff3851f9a465f069a2660931
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T12:09:25.660943+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/authentications.spec.ts

## Purpose
Vitest unit tests for `enforceRouteAccess` from `@/app/guards/authentications`, the route guard that decides whether a navigation proceeds, redirects to login, or redirects home. The tests exercise the guard's own decision logic. They use a mocked session, sign-in flag, toast dispatcher and i18n, so CASL and real translations are not involved.

## Key elements
- **`addMessageMock`**: stub for the `addMessage` toast dispatcher from `useNotificationsStore`. Tests assert which message key was shown, or that none was.
- **`held`**: a `Set<string>` of `"action subject"` strings. The mocked `useSessionStore().can(action, subject)` answers from it.
- **`visitorStanding`**: `{ isAuth: ref(false) }`. The mocked `storeToRefs` returns it, so tests toggle sign-in state through `isAuth.value`.
- **`vi.mock` calls**: replace `@/infrastructure/session`, `pinia`, `@guebbit/vue-toolkit` and `@/i18n`. `translate` is the identity function, so assertions see dictionary keys.
- **`route(access?, can?)`**: builds a `RouteLocationNormalized` stub with `fullPath: '/en/target'`, `params.locale: 'en'`, and optional `meta.access` and `meta.can`.
- **`routerWithLogin` / `routerWithoutLogin`**: minimal routers whose `hasRoute` finds only `Login`, or finds nothing.
- **`beforeEach`**: clears mocks, sets `isAuth` to false, and empties `held`.

## Behaviors covered
- **No `access` meta**: navigation passes with no toast.
- **`auth`, guest**:
  - Toasts `navigation.error-not-logged`.
  - Redirects to `Login` with `params.locale`, and the blocked path (`/en/target`) is kept as the continue target.
  - If the router has no `Login` route, redirects to `Home`.
- **`auth`, signed in without the required rule**: toasts `navigation.error-forbidden` and redirects to `Home` with no continue target.
- **`auth`, signed in with the rule**: passes. `read` does not satisfy `display` or `update` on the same subject.
- **`open`**:
  - A guest passes with no redirect or toast, even when `can` is set.
  - A signed-in visitor without the rule is sent `Home` with `navigation.error-forbidden`.
- **`guest`, signed in**: toasts `navigation.error-already-logged` and redirects to `Home`.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast the partial route object to `RouteLocationNormalized`.
- Imports the guard and the `RouteAccess` and `RoutePermission` types from `@/app/guards/authentications`.

## Notes
- The first line, `// requires-module: notes`, is a module-requirement marker. The file does not say how it is consumed.
- The `Home` fallback test covers builds that ship no `account` module, where `Login` does not resolve.
- Permission checks are matched as exact `"action subject"` strings, so the tests do not model CASL semantics.
