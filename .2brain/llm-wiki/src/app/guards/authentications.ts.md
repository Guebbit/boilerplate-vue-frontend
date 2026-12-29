---
source: src/app/guards/authentications.ts
source_sha256: a814a0f0666f8dcbd110af94f272c86455a68eded585d90b2f652770f7b81f35
context_sha256: 2a4b8df7f33caa848982824cc63f6076fdb403471cffdb2c992a71798564b627
generated_at: 2026-12-29T05:49:53.842068+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/guards/authentications.ts

## Purpose
Route access control for the router. It reads a route's `meta.access` and `meta.can`, decides whether the visitor may enter, and redirects with a notification if not. The decision itself is delegated to `canAccess` (`src/kernel/route-access.ts`), the single predicate shared by the router guard, the nav and the History link, so what is reachable and what is shown cannot disagree.

## Key elements
- `RouteAccess` — type `'guest' | 'auth' | 'open'`. Absent `meta.access` means public.
  - `guest`: anonymous only. Authenticated visitors are sent home.
  - `auth`: any authenticated visitor.
  - `open`: anyone. `meta.can` is then checked only for signed-in visitors.
- `RoutePermission` — a CASL `[action, subject]` pair, built from `PermissionSubject` and `ActionOn<TSubject>`. A wrong action for a subject (e.g. `['checkout', 'Order']`) is a compile error. It is a pair rather than a key string because the client evaluates rules per subject type.
- `declare module 'vue-router'` — augments `RouteMeta` with:
  - `access?`
  - `can?`
  - `title?`: dictionary key, used for `document.title`, the route announcer and the `LayoutDefault` hero.
  - `customHero?`: when true, the route renders its own `PageHeader` instead of the generic hero.
  - `centered?`: `LayoutDefault` centers the content column.
- `tryRestoreAuth()` — silently restores the session by calling `sessionCredential()?.restore()`. It never redirects, and it resolves to `void` even if the restore fails. With no credential module registered, the visitor stays a guest.
- `enforceRouteAccess(to, router)` — the global guard body. It returns `undefined` to allow navigation, or a redirect location.
  - It builds `{ isAuth, can }` from the session store and calls `canAccess(to.meta, visitor)`.
  - On denial it picks the redirect:
    - `guest` route, visitor authenticated: `Home`, with the `navigation.error-already-logged` message.
    - Anonymous visitor: `signInLocation(router, to.fullPath, locale)`, with `navigation.error-not-logged`. This keeps a `continue` target.
    - Authenticated but not permitted: `Home` with `navigation.error-forbidden`, and no `continue` target.

## Relationships
- `tests/cross-cutting/module-map.spec.ts` is the only listed graph neighbor. The file does not reference it, and the content shows no direct interaction.
- Imports from `@/infrastructure/session` (`useSessionStore`, `sessionCredential`, permission types), `@/kernel/route-access` (`canAccess`), `@/app/router/navigation` (`readLocaleParameter`, `signInLocation`), `@/i18n` (`translate`) and `@guebbit/vue-toolkit` (`useNotificationsStore`).
- Per the docs, `enforceRouteAccess` runs after `tryRestoreAuth` in the same `beforeEach`, so the profile is already loaded and the guard only reads state.

## Notes
- Access is not a role ladder. Screens declare the specific rule they need in `meta.can`.
- The type system checks the *value* of `meta.access`, but not a misspelled key. `acces: 'admin'` type-checks and the page is silently public. Each module's `<module>/tests/routes.spec.ts` guards against this by pinning every route's `meta.access` against a hard-coded table.
- `can` is read directly off the store, not via `storeToRefs`, which drops actions. This keeps it bound to the live abilities.
- Notifications are deferred until `router.isReady()`, because on a direct page load the dictionary arrives after the guard runs and a key would translate to itself. If the first navigation failed, the error is swallowed, since the error page explains itself.
- `router` is typed as `Pick<Router, 'hasRoute' | 'isReady'>`. `hasRoute` lets the sign-in redirect avoid pushing a missing `Login` route, which throws in vue-router (for example in a build with no `account` module).
