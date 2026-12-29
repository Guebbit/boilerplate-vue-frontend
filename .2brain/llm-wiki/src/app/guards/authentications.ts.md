---
source: src/app/guards/authentications.ts
source_sha256: a814a0f0666f8dcbd110af94f272c86455a68eded585d90b2f652770f7b81f35
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:05:45.869105+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/guards/authentications.ts

## Purpose
Route access control for the router. It provides the global guard logic that enforces each route's `meta.access` and `meta.can`, and a silent session-restore step that runs before it. It also augments vue-router's `RouteMeta` type so those fields (and some layout/title fields) are typed. Access decisions are delegated to `canAccess` (`src/kernel/route-access.ts`), which the router guard, the nav and the History link share, so what is reachable and what is shown agree.

## Key elements
- `RouteAccess` — `'guest' | 'auth' | 'open'`. A missing value means the route is public.
  - `guest`: anonymous only. Authenticated visitors are sent home.
  - `auth`: any authenticated visitor.
  - `open`: anyone. `meta.can` is checked only for signed-in visitors.
- `RoutePermission` — a CASL-style `[action, subject]` tuple, typed per `PermissionSubject` so invalid pairs (e.g. `['checkout', 'Order']`) fail to compile. The action and subject lists come from `@api/permission-vocabulary`.
- `declare module 'vue-router'` / `RouteMeta` — adds these optional fields:
  - `access`
  - `can`
  - `title`: dictionary key, used for `document.title`, the route announcer, and the `LayoutDefault` hero.
  - `customHero`: the route renders its own `PageHeader` instead of the generic hero.
  - `centered`: `LayoutDefault` centers the content column.
- `tryRestoreAuth()` — calls `sessionCredential()?.restore()` and swallows both the result and any error. It always resolves to `void`. With no credential module registered, it does nothing and the visitor stays a guest.
- `enforceRouteAccess(to, router)` — reads the session store (`isAuth`, `can`) and calls `canAccess(to.meta, visitor)`. If access is allowed, it returns `undefined`. Otherwise it notifies the visitor and returns a redirect:
  - `access === 'guest'` (already logged in): message `navigation.error-already-logged`, redirect to `Home`.
  - Anonymous: message `navigation.error-not-logged`, redirect via `signInLocation(router, to.fullPath, locale)`, which keeps the `continue` target.
  - Authenticated but not permitted: message `navigation.error-forbidden`, redirect to `Home` with no `continue` target.

## Relationships
- `@/kernel/route-access` — `canAccess` makes the actual allow/deny decision.
- `@/infrastructure/session` — supplies `useSessionStore` (`isAuth`, `can`), `sessionCredential` (restore), and the `ActionOn` / `PermissionSubject` types.
- `@/app/router/navigation` — `readLocaleParameter` (locale kept on redirects) and `signInLocation` (builds the sign-in redirect, using `router.hasRoute`).
- `@/i18n` (`translate`) and `@guebbit/vue-toolkit` (`useNotificationsStore`) — produce the redirect messages.
- `vue-router` — provides the `RouteLocationNormalized` and `Router` types, and the `RouteMeta` augmentation.
- `@/infrastructure/session` and the other modules above are the only real dependencies. No graph neighbors are listed.

## Notes
- `tryRestoreAuth` must run before `enforceRouteAccess` in the same `beforeEach`, so the guard reads loaded state instead of fetching it.
- The guard is mounted once globally rather than as per-route `beforeEnter`, so the route record is the only place a requirement is written.
- `session.can` is read directly off the store, because `storeToRefs` drops actions.
- Messages are shown only after `router.isReady()`. On a direct page load the dictionary arrives later, and until then a key translates to itself. If the first navigation fails, the message is dropped.
- The `RouteMeta` augmentation checks the value of `access` but not the key. A misspelled key such as `acces` type-checks and leaves the page public. Each module's `tests/routes.spec.ts` catches this by pinning `meta.access` per route.
- A build with no `account` module has no `Login` route. `signInLocation` handles this, and the notes say it falls back to Home.
