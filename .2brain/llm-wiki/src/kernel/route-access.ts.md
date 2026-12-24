---
source: src/kernel/route-access.ts
source_sha256: b89b02ce83c75f83bf1d393da31147964fcd9dba3e4767085384fa1216b355aa
context_sha256: 9bde57821fdc8f126efe8248c90c719e207db7ed55c33fff593ecfd2595106ec
generated_at: 2026-12-24T23:19:47.272731+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-access.ts

## Purpose
Defines the single rule that decides whether a visitor may enter a route and whether its link should be shown. It lives in the kernel because four callers ask the same question: the router guard, the nav, the History link, and the api-keys revoke question's audit link. Keeping one expression means they cannot disagree.

## Key elements
- **`canAccess(meta, visitor): boolean`**: the only export.
  - `meta` is `Pick<RouteMeta, 'access' | 'can'>`. `access` is the standing requirement and `can` is the permission requirement as an `[action, subject]` tuple.
  - `visitor` is `{ isAuth, can(action, subject) }`. `can` is the function the session store answers permission rules with.
  - It returns `true` when the route may be entered and its link shown.

Evaluation order:
1. `access: 'guest'` returns `!isAuth`.
2. `access: 'auth'` with an unauthenticated visitor returns `false`.
3. `access: 'open'` with an unauthenticated visitor returns `true`.
4. If `meta.can` is absent, it returns `true`.
5. Otherwise it returns `isAuth && visitor.can(meta.can[0], meta.can[1])`.

## Relationships
- Imports the `RouteMeta` type from `vue-router` and the `PermissionAction` and `PermissionSubject` types from `@/infrastructure/session`. These are type-only imports.
- The header and doc comment name the callers: the router guard (via `enforceRouteAccess`, to decide whether to allow a page), the nav (`AppNavigation`, which calls it directly to decide whether to show a link), the History link, and the api-keys revoke question's audit link.
- `docs/understand/security.md` is a graph neighbor. This file is not shown to interact with it beyond that documentation link.

## Notes
- `meta.can` implies a session. An anonymous visitor is refused before the abilities are consulted. The one exception is `access: 'open'`, where an anonymous visitor passes and `meta.can` is only checked for signed-in visitors.
- With neither `access` nor `can` set, the route is public.
- Permission checks are exact. A staff screen would ask for `['readAll', 'Order']`, which a customer holding only `read:Order` does not satisfy.
- The doc comment says the rule was unified because two separate lists could drift. That produced either a visible link that bounced the user or a reachable page with no link to it.
