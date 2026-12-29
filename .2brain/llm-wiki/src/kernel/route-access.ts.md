---
source: src/kernel/route-access.ts
source_sha256: a5a51f9e11fba6fdc49d837883ac04b33bf15659c635717b216db905a952221e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:55:05.070394+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-access.ts

## Purpose
Defines the single rule for whether a visitor may enter a route. It lives in the kernel because four callers ask the same question: the router guard, the navigation, the History link, and the audit links of the api-keys and personal-tokens revoke questions. Keeping one expression means none of them can disagree. Before, there were two separate lists, and a link could be visible but bounce the user, or a page could be reachable with no link to it.

## Key elements
- `canAccess(meta, visitor): boolean` is the only export.
  - `meta` is `Pick<RouteMeta, 'access' | 'can'>`. `access` is the standing requirement and `can` is a `[action, subject]` permission pair.
  - `visitor` is `{ isAuth, can(action, subject) }`, where `can` comes from the session store.
  - It returns `true` when the route may be entered and its link shown.

Evaluation order:
1. `access: 'guest'` returns `!isAuth`. `meta.can` is not consulted.
2. `access: 'auth'` with an anonymous visitor returns `false`.
3. `access: 'open'` with an anonymous visitor returns `true`.
4. If `meta.can` is absent, it returns `true`, so a route with neither field is public.
5. Otherwise it returns `isAuth && visitor.can(meta.can[0], meta.can[1])`.

## Relationships
No graph neighbors are listed. The source only imports types:
- `RouteMeta` from `vue-router`.
- `PermissionAction` and `PermissionSubject` from `@/infrastructure/session`.

The doc comment names two callers. The router calls it through `enforceRouteAccess` in `app/guards/authentications.ts` to decide whether to allow a page. `AppNavigation` calls it directly to decide whether to show a link.

## Notes
- The two halves, `access` and `can`, are ANDed. `meta.can` implies a session, so an anonymous visitor is refused before abilities are checked. The exception is `access: 'open'`, which lets anonymous visitors through and asks `meta.can` only of signed-in ones.
- Permissions are action-specific. A staff screen using `['readAll', 'Order']` is not satisfied by a customer who only holds `read:Order`.
- The function is pure. All session state comes in through the `visitor` argument.
