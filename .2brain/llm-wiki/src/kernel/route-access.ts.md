---
source: src/kernel/route-access.ts
source_sha256: b89b02ce83c75f83bf1d393da31147964fcd9dba3e4767085384fa1216b355aa
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:31:34.105697+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-access.ts

## Purpose
Holds the single access rule that decides whether a visitor may enter a route and whether its link should be shown. It lives in the kernel because four callers need the same answer: the router guard, the navigation, the History link, and the api-keys revoke question's audit link. Keeping one expression means they can't disagree.

## Key elements
- `canAccess(meta, visitor): boolean` is the only export. It is a pure function.
  - `meta` is `Pick<RouteMeta, 'access' | 'can'>`. `access` is the standing requirement and `can` is a `[action, subject]` permission pair.
  - `visitor` is `{ isAuth, can }`, where `can(action, subject)` is the session store's permission check.
  - Returns `true` when the route may be entered and its link shown.

Evaluation order:
1. `access: 'guest'` allows only unauthenticated visitors.
2. `access: 'auth'` with an anonymous visitor is refused.
3. `access: 'open'` with an anonymous visitor is allowed. `meta.can` is not consulted for them.
4. With no `meta.can`, the route is allowed. A route with neither field is public.
5. Otherwise the visitor must be authenticated and `visitor.can(meta.can[0], meta.can[1])` must be true.

## Relationships
No graph neighbors. It imports only types: `RouteMeta` from `vue-router`, and `PermissionAction` and `PermissionSubject` from `@/infrastructure/session`. Its doc comment names these callers, none of which are graph neighbors:
- The router, via `enforceRouteAccess`, to allow or refuse a page.
- `AppNavigation`, to decide whether to show a link.
- The History link and the api-keys revoke audit link.

## Notes
- `meta.can` implies a session. Anonymous visitors are refused before permissions are checked, except under `access: 'open'`.
- With `access: 'open'`, a signed-in visitor still has `meta.can` checked.
- Permissions are exact. A staff screen asks for something like `['readAll', 'Order']`, which a customer holding only `read:Order` does not satisfy.
- The comment says the rule was once two separate lists (guard and nav). That caused either a visible link that bounced the user or a reachable page with no link. Change access behavior here, not in the callers.
