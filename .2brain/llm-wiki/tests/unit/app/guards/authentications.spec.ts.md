---
source: tests/unit/app/guards/authentications.spec.ts
source_sha256: f98747645306017d3c2161a59a2e8509b1196a331ca266534b90dddf4c93a1e3
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T04:20:42.537249+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/authentications.spec.ts

## Purpose
Vitest unit tests for `enforceRouteAccess` from `@/app/guards/authentications`, the navigation guard that decides whether a route may be entered. The tests check the guard's own decision logic (redirects, toasts, permission checks). They do not test CASL, the session store or i18n, all of which are mocked. The file starts with a `// requires-module: notes` marker comment.

## Key elements
- **Mocks (`vi.mock`)**:
  - `@/infrastructure/session`: `useSessionStore().can(action, subject)` looks up `"action subject"` in the `held` set.
  - `pinia`: `storeToRefs` returns `visitorStanding`, which holds the `isAuth` ref.
  - `@guebbit/vue-toolkit`: `useNotificationsStore().addMessage` is `addMessageMock`.
  - `@/i18n`: `translate` is the identity function, so assertions see dictionary keys.
- **`held`**: a `Set<string>` of granted rules, such as `'read Note'`.
- **`visitorStanding.isAuth`**: a ref that controls whether the visitor counts as signed in.
- **`route(access?, can?)`**: builds a stub `RouteLocationNormalized` (via `asStub`) with `fullPath: '/en/target'`, `params.locale: 'en'`, and optional `meta.access` and `meta.can`.
- **`routerWithLogin` / `routerWithoutLogin`**: stub routers that expose only `hasRoute`. The first resolves `'Login'`, and the second resolves nothing.
- **`beforeEach`**: clears mocks, sets `isAuth` to false and empties `held`.

## Behaviours covered
- **No access meta**: the navigation passes (returns `undefined`) and no toast is shown.
- **`'auth'` route, guest**:
  - Shows `navigation.error-not-logged`.
  - Redirects to `Login` with `params.locale` set, and keeps the blocked path (`/en/target`) as a continue target.
  - Falls back to `{ name: 'Home', params: { locale } }` when the build has no `Login` route.
- **`'auth'` route, signed in without the required rule**: shows `navigation.error-forbidden` and redirects to `Home` with no continue target.
- **`'auth'` route, signed in with the rule**: passes without a toast.
- **`'open'` route**:
  - A guest passes with no toast.
  - A signed-in visitor lacking the rule is sent Home with `error-forbidden`.
- **`'guest'` route, signed in**: shows `navigation.error-already-logged` and redirects to `Home`.
- **Rule matching**: a rule must match on both action and subject. `read Note` does not satisfy `readAll Note` or `update Note`.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial route objects to `RouteLocationNormalized`.
- Imports the `RouteAccess` and `RoutePermission` types from the guard module under test.

## Notes
- A signed-in visitor who is refused is deliberately sent Home with no continue target. The comment in the test says that logging in again cannot grant a permission, so offering to continue would loop them.
- The `Login`-missing test covers products shipped without the `account` module. The guard must not throw there.
