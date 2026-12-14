---
source: src/kernel/route-access.ts
source_sha256: 3454d09bd4123e97cb0b9fb5ee0046a5c48e42e8e21622b1c170ce121a700226
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:17:11.231134+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-access.ts

## Purpose
Defines the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers need the same answer: the router guard, the navigation, the History link, and the api-keys revoke question's audit link. A single expression keeps them from disagreeing.

## Key elements
- `canAccess(meta, visitor): boolean`: the only export.
  - `meta` is `Pick<RouteMeta, 'access' | 'can'>`. `access` is the standing requirement and `can` is a `[PermissionAction, PermissionSubject]` pair. If both are absent, the route is public.
  - `visitor` is `{ isAuth, can }`, where `can(action, subject)` is the session store's permission check.
  - Returns `true` when the route may be entered and its link shown.

Evaluation order:
1. `access: 'guest'` returns `!isAuth`. Only anonymous visitors pass, and `meta.can` is not consulted.
2. `access: 'auth'` with an anonymous visitor returns `false`.
3. `access: 'open'` with an anonymous visitor returns `true`.
4. No `meta.can` returns `true`.
5. Otherwise it returns `isAuth && visitor.can(meta.can[0], meta.can[1])`.

## Relationships
- The dependency graph lists no neighbors.
- Imports the `RouteMeta` type from `vue-router`, and `PermissionAction` and `PermissionSubject` types from `@/infrastructure/session`. These are type-only imports.
- Per its doc comment, the router guard (`enforceRouteAccess`) calls it to decide whether to allow a page, and `AppNavigation` calls it directly to decide whether to show the link to that page.
- The module comment also names the History link and the api-keys revoke audit link as callers.

## Notes
- `meta.can` implies a session. An anonymous visitor is refused before the permission is checked. The exception is `access: 'open'`, which admits anonymous visitors and applies `meta.can` only to signed-in ones.
- `access: 'guest'` ignores `meta.can` entirely.
- Permission checks use the exact action, not a weaker one. A staff screen asks `['display', 'Order']`, which a customer holding only `read:Order` does not satisfy.
- The same function drives both guarding and link visibility. This avoids a visible link that bounces the user, or a reachable page with no link.
