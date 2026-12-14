---
source: src/app/guards/authentications.ts
source_sha256: 48ca23257db6125e1633f6a6cd534d8302707ee9e6df19cfc90728e0b22b77a1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:03:16.716235+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/guards/authentications.ts

## Purpose
Route access control for the router. It defines the `meta.access` / `meta.can` route-meta vocabulary and provides the two functions a global `beforeEach` runs: one silently restores the session, the other enforces the route's requirement and redirects with a notification. The access decision itself is delegated to `canAccess` (`src/kernel/route-access.ts`), the single predicate shared by the router guard, the nav and the History link, so reachability and visibility cannot disagree.

## Key elements
- `RouteAccess` — type `'guest' | 'auth' | 'open'`. `guest` is anonymous only (authenticated visitors are sent home). `auth` is any authenticated visitor. `open` is anyone, but `meta.can` is then checked only for signed-in visitors. An absent value means the route is public.
- `RoutePermission` — type: a `[action, subject]` pair, as CASL is asked, built per `PermissionSubject` from `ActionOn<TSubject>`. An action that no rule carries on a subject (e.g. `['checkout', 'Order']`) is a compile error. The vocabularies come from `@api/permission-vocabulary`.
- `declare module 'vue-router'` — augments `RouteMeta` with:
  - `access?: RouteAccess`
  - `can?: RoutePermission`
  - `title?`: dictionary key, used for `document.title`, the route announcer and the `LayoutDefault` hero.
  - `customHero?`: when true, the route renders its own hero instead of the generic one.
  - `centered?`: centers the `LayoutDefault` content column.
- `tryRestoreAuth()` — calls `sessionCredential()?.restore()` and always resolves to `void`, swallowing errors. With no credential module registered it is a no-op and the visitor stays a guest.
- `enforceRouteAccess(to, router)` — reads `isAuth` and `session.can` from `useSessionStore()` and returns `undefined` if `canAccess(to.meta, visitor)` passes. Otherwise it adds a notification and returns a redirect location:
  - `access === 'guest'` (already signed in): notifies `navigation.error-already-logged` and redirects to `Home`.
  - Anonymous: notifies `navigation.error-not-logged` and redirects via `signInLocation(router, to.fullPath, locale)`, which keeps the `continue` target.
  - Authenticated but not permitted: notifies `navigation.error-forbidden` and redirects to `Home`, with no `continue` target.

## Relationships
- `@/kernel/route-access` — `canAccess` makes the allow/deny decision.
- `@/infrastructure/session` — supplies `sessionCredential`, `useSessionStore` and the `PermissionSubject` / `ActionOn` types.
- `@/app/router/navigation` — `readLocaleParameter` and `signInLocation` build the redirect locations.
- `@guebbit/vue-toolkit` — `useNotificationsStore().addMessage` shows the redirect message.
- `@/i18n` — `translate` resolves the message keys.
- `vue-router` — the module augmentation and the `RouteLocationNormalized` type.
- `pinia` — `storeToRefs` is used to read `isAuth`.

## Notes
- `enforceRouteAccess` is meant to be mounted once globally, not as a per-route `beforeEnter`. It runs after `tryRestoreAuth` in the same `beforeEach`, so it reads session state instead of fetching it.
- `session.can` is read directly off the store. `storeToRefs` drops actions, and reading it directly keeps it bound to the live abilities.
- The `router` parameter is only used for `hasRoute`. A build with no `account` module has no `Login` route, so `signInLocation` can fall back to Home instead of pushing an unresolvable name, which would throw.
- The type check covers `meta.access` values but not meta keys. A misspelled key such as `acces` type-checks and leaves the page public. The per-module `<module>/tests/routes.spec.ts` files catch this by pinning each route's `meta.access` against a hard-coded table.
- There is no role ladder. Narrower requirements are expressed as permission rules in `meta.can`, evaluated against the server's published rules.
- Every redirect notifies the visitor.
