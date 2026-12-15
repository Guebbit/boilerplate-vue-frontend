---
source: src/kernel/route-access.ts
source_sha256: 3454d09bd4123e97cb0b9fb5ee0046a5c48e42e8e21622b1c170ce121a700226
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:05:11.706166+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-access.ts

## Purpose
Holds the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers ask the same question: the router guard, the nav, the History link, and the api-keys revoke question's audit link. Using one expression means they cannot disagree.

## Key elements
- `canAccess(meta, visitor)`: returns `true` when the route may be entered and its link shown.
  - `meta`: `Pick<RouteMeta, 'access' | 'can'>`. `access` is the standing requirement and `can` is the permission requirement as an `[action, subject]` tuple. If both are absent, the route is public.
  - `visitor`: `{ isAuth: boolean; can(action, subject): boolean }`. `can` is the function the session store answers rules with.

Evaluation order:
1. `access: 'guest'` allows only non-authenticated visitors.
2. `access: 'auth'` refuses anonymous visitors.
3. `access: 'open'` lets anonymous visitors through without consulting `can`.
4. If `meta.can` is absent, the route is allowed.
5. Otherwise the visitor must be authenticated and `visitor.can(meta.can[0], meta.can[1])` must hold.

## Relationships
No dependency-graph neighbors. The code imports only types: `RouteMeta` from `vue-router`, and `PermissionAction` and `PermissionSubject` from `@/infrastructure/session`.

## Notes
- `meta.can` implies a session. Anonymous visitors are refused before permissions are consulted, except under `access: 'open'`. In that case an anonymous visitor passes, and `can` is applied only to signed-in visitors.
- The `access` and `can` halves are ANDed.
- A staff screen should ask for the staff action (`['display', 'Order']`). A customer holding only `read:Order` does not satisfy it.
- According to its doc comment, the router guard (`enforceRouteAccess`) uses it to decide whether to allow a page, and `AppNavigation` uses it to decide whether to show the link to a page.
- The reason for the single rule is that separate lists for guarding and for showing links used to drift apart. That produced either a visible link that bounced the visitor, or a reachable page with no link to it.
