---
source: tests/unit/app/guards/authentications.spec.ts
source_sha256: bb5161147fab5d5f4d4a3849fd5c11d404155268ff3851f9a465f069a2660931
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T08:56:15.487616+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/authentications.spec.ts

## Purpose
Vitest unit tests for `enforceRouteAccess` from `@/app/guards/authentications`. They check the guard's own decision logic (redirects, toasts, continue targets) for the `auth`, `open` and `guest` route access modes and for per-route permission rules. The real session, Pinia, toolkit and i18n modules are mocked out, so CASL itself is not exercised.

## Key elements
- **`addMessageMock`**: spy standing in for the toolkit's `useNotificationsStore().addMessage`. Tests assert which toast key was shown.
- **`held`**: a `Set<string>` of `"action subject"` strings. The mocked `useSessionStore().can` answers from it.
- **`visitorStanding`**: `{ isAuth: ref(false) }`, returned by the mocked `storeToRefs`, so tests toggle sign-in state.
- **`vi.mock` calls**: replace `@/infrastructure/session`, `pinia`, `@guebbit/vue-toolkit` and `@/i18n`. `translate` is the identity function, so assertions see dictionary keys.
- **`route(access?, can?)`**: builds a stub `RouteLocationNormalized` via `asStub`. It has `fullPath: '/en/target'`, `params.locale: 'en'`, and optional `meta.access` and `meta.can`.
- **`routerWithLogin` / `routerWithoutLogin`**: minimal router stubs exposing only `hasRoute`. The first resolves `Login`, the second resolves nothing.
- **`beforeEach`**: clears mocks, sets `isAuth` to false and empties `held`.

Scenarios covered:
- **Permitted route:** no redirect and no toast.
- **Guest on an `auth` route:** toast `navigation.error-not-logged`, redirect to `Login` with `params.locale: 'en'`. The serialized result contains `/en/target`, so the blocked path is kept as the continue target.
- **Guest on an `auth` route with no `Login` route:** redirect to `Home`.
- **Authenticated visitor lacking the rule:** toast `navigation.error-forbidden`, redirect to `Home` with no continue target.
- **`open` route:** a guest passes with no toast. A signed-in visitor lacking the rule is sent home with `error-forbidden`.
- **`guest` route:** an authenticated visitor is sent to `Home` with `navigation.error-already-logged`.
- **Matching rule:** holding the rule lets the visitor through. A rule differing in action, such as `read` versus `display` or `update`, is refused.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial route objects to `RouteLocationNormalized`.
- Imports `enforceRouteAccess` and the `RouteAccess` and `RoutePermission` types from `@/app/guards/authentications`, which it tests.

## Notes
- The first line, `// requires-module: notes`, appears to mark the test as depending on the `notes` module. The tests use `Note` as the subject.
- Redirecting a guest to `Login` with a continue target is intentional, so that logging in lands them on their original destination. Authenticated visitors without the rule get no continue target, since logging in again cannot grant a permission.
- The `Home` fallback for a missing `Login` route covers builds shipping without an `account` module.
