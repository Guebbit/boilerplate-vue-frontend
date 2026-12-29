---
source: src/kernel/route-access.ts
source_sha256: b89b02ce83c75f83bf1d393da31147964fcd9dba3e4767085384fa1216b355aa
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:10:14.930805+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-access.ts

## Purpose
Defines the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers ask the same question: the router guard, the nav, the History link, and the api-keys revoke question's audit link. Keeping one expression means they cannot disagree.

## Key elements
- `canAccess(meta, visitor): boolean` is the only export.
  - `meta` is `Pick<RouteMeta, 'access' | 'can'>`. `access` is the visitor's standing, and `can` is a `[action, subject]` permission pair.
  - `visitor` is `{ isAuth, can(action, subject) }`, where `can` is what the session store answers rules with.
  - Rules, in order:
    1. `access: 'guest'` returns `!isAuth`.
    2. `access: 'auth'` with an anonymous visitor returns `false`.
    3. `access: 'open'` with an anonymous visitor returns `true`.
    4. With no `meta.can`, it returns `true`, so a route with neither field is public.
    5. Otherwise it returns `isAuth && visitor.can(...)`.

## Relationships
The file has no graph neighbors. Its only imports are types: `RouteMeta` from `vue-router`, and `PermissionAction` and `PermissionSubject` from `@/infrastructure/session`. According to its doc comment:
- The router calls it through `enforceRouteAccess` (`app/guards/authentications.ts`) to decide whether to allow a page.
- `AppNavigation` calls it directly to decide whether to show the link to a page.

## Notes
- `meta.can` implies a session. An anonymous visitor is refused before abilities are consulted. The exception is `access: 'open'`, which admits anonymous visitors and checks `can` only for signed-in ones.
- For `'open'` and for routes with no `access` value, `can` is checked only when the visitor is signed in. Routes with no `access` and a `can` rule still require `isAuth`.
- The permission check is action-specific. A staff screen asking `['readAll', 'Order']` is not satisfied by a customer who only holds `read:Order`.
- Do not split the rule into separate guard and nav lists. The doc comment says this previously produced either a visible link that bounced the user or a reachable page with no link to it.
