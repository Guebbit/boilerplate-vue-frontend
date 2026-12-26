---
source: tests/unit/app/guards/authentications.spec.ts
source_sha256: f98747645306017d3c2161a59a2e8509b1196a331ca266534b90dddf4c93a1e3
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T23:49:53.416196+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/authentications.spec.ts

## Purpose
Unit tests for `enforceRouteAccess`, the navigation guard in `@/app/guards/authentications`. They check the guard's own decisions: whether to allow, redirect to Login, or redirect to Home. They also check which toast key is shown. CASL, the session store, i18n and notifications are all mocked. The file is flagged `// requires-module: notes`.

## Key elements
- **Mocks**
  - `@/infrastructure/session`: `useSessionStore().can(action, subject)` looks up `"action subject"` in the `held` set.
  - `pinia`: `storeToRefs` returns `visitorStanding`, whose `isAuth` ref is the sign-in flag.
  - `@guebbit/vue-toolkit`: `useNotificationsStore().addMessage` is `addMessageMock`.
  - `@/i18n`: `translate` is the identity function, so assertions see the dictionary key and not a localized string.
- **`route(access?, can?)`**: builds a `RouteLocationNormalized` stub through `asStub`. It has `fullPath: '/en/target'`, `params.locale: 'en'`, and optional `meta.access` and `meta.can`.
- **`routerWithLogin` / `routerWithoutLogin`**: minimal routers exposing only `hasRoute`. The first resolves only `Login`. The second resolves nothing, which simulates a build without the `account` module.
- **`beforeEach`**: clears mocks, sets `isAuth` to `false`, and empties `held`.

## Test cases
- **Pass-through:**
  - A route with no access rule returns `undefined` and sends no toast.
  - An `open` route lets a guest through with no redirect and no toast.
  - A visitor who holds the required rule is let through.
- **`auth` routes, guest:**
  - The guest gets `navigation.error-not-logged` and is redirected to `Login` with `params.locale: 'en'`.
  - The redirect keeps the blocked path (`/en/target`) as the continue target.
  - If there is no `Login` route, the redirect goes to `Home` instead.
- **`auth` routes, authenticated without the rule:**
  - The visitor gets `navigation.error-forbidden` and is sent to `Home` with no continue target.
  - Holding `read Note` does not satisfy `readAll Note` or `update Note`.
  - Adding `readAll Note` to `held` then lets the visitor through.
- **`open` routes, signed-in visitor without the rule:** they get `navigation.error-forbidden` and are sent to `Home`.
- **`guest` routes, authenticated visitor:** they get `navigation.error-already-logged` and are sent to `Home`.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial route objects to `RouteLocationNormalized`.
- Exercises `enforceRouteAccess` and the `RouteAccess` and `RoutePermission` types from `@/app/guards/authentications`.

## Notes
- `held` is a set of strings, not a real CASL `Ability`, so the tests do not cover CASL's rule matching.
- Redirects to `Home` always carry `params: { locale: 'en' }`.
- The comments say a signed-in visitor lacking a permission gets no continue target, because logging in again cannot grant a permission and would loop them.
