---
source: src/app/guards/authentications.ts
source_sha256: 48ca23257db6125e1633f6a6cd534d8302707ee9e6df19cfc90728e0b22b77a1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:51:12.273324+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/guards/authentications.ts

## Purpose
Route access control for the router. It defines the types a route uses to declare who may enter it (`meta.access`, `meta.can`), and provides two guard functions: one that silently restores the session, and one that enforces the route's requirement and redirects blocked visitors with a notification. The actual allow/deny decision is delegated to `canAccess`, which the router guard, the nav and the History link all share, so reachability and visibility cannot disagree.

## Key elements
- `RouteAccess` — `'guest' | 'auth' | 'open'`. Absent means public.
  - `guest`: anonymous only (login, signup, password reset).
  - `auth`: any authenticated visitor.
  - `open`: anyone. `meta.can` is then checked only for signed-in visitors.
- `RoutePermission` — a `[action, subject]` pair as CASL is asked. It is derived from `PermissionSubject` and `ActionOn`, so an invalid pair such as `['checkout', 'Order']` fails to compile.
- `declare module 'vue-router'` — augments `RouteMeta` with:
  - `access`: a `RouteAccess`.
  - `can`: a `RoutePermission`.
  - `title`: dictionary key for the page title. It feeds `document.title`, the route announcer and the `LayoutDefault` hero.
  - `customHero`: set when a route renders its own hero.
  - `centered`: centers the `LayoutDefault` content column.
- `tryRestoreAuth()` — calls `sessionCredential()?.restore()`. It resolves to `void` and swallows any error. If no credential module is registered, the visitor stays a guest.
- `enforceRouteAccess(to, router)` — reads `isAuth` and `can` from `useSessionStore()` and calls `canAccess(to.meta, visitor)`. It returns `undefined` if allowed. Otherwise it adds a notification and returns a redirect location:
  - `meta.access === 'guest'` (an authenticated visitor): notifies `navigation.error-already-logged` and redirects to `Home`.
  - Anonymous visitor: notifies `navigation.error-not-logged` and redirects via `signInLocation(router, to.fullPath, locale)`, which keeps the `continue` target.
  - Authenticated but not permitted: notifies `navigation.error-forbidden` and redirects to `Home` with no `continue` target.

## Relationships
- `@/kernel/route-access` (`canAccess`): the single predicate that makes the allow/deny decision.
- `@/infrastructure/session`: supplies `useSessionStore`, `sessionCredential` and the `ActionOn` / `PermissionSubject` types.
- `@/app/router/navigation`: supplies `readLocaleParameter` and `signInLocation`.
- `@/i18n` (`translate`): provides the notification text.
- `@guebbit/vue-toolkit` (`useNotificationsStore`): displays the redirect messages.
- `vue-router`: `RouteMeta` is augmented here, and `RouteLocationNormalized` is used as the parameter type.

## Notes
- `enforceRouteAccess` is meant to run after `tryRestoreAuth` in the same global `beforeEach`. It then reads already-loaded state instead of fetching it.
- Requirements live only on the route record, since the guard is mounted globally rather than as a per-route `beforeEnter`.
- `session.can` is read directly off the store because `storeToRefs` drops actions.
- The router parameter only needs `hasRoute`. `signInLocation` uses it to check for a `Login` route, since a build without an `account` module has none and pushing an unresolvable name throws. In that case the redirect goes Home.
- Types check the VALUE of `meta.access`, but a misspelled KEY (`acces`) still type-checks and reads as a public page. Each module's `<module>/tests/routes.spec.ts` pins every route's `meta.access` to catch this.
- Permissions are rules over subjects, not a role ladder. The pair vocabulary comes from `@api/permission-vocabulary`, generated from `authorization-keys.generated.yaml`.
