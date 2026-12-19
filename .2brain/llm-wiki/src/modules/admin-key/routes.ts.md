---
source: src/modules/admin-key/routes.ts
generated_at: 2026-12-19T04:32:23.244605+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/routes.ts

## Purpose
Declares the admin-key module's single route: the screen where a visitor enters the key. The route is named `Login` because the app shell redirects unauthenticated visitors to a route with that name.

## Key elements
- **Default export**: a `RouteRecordRaw[]` (checked with `satisfies`) holding one record:
  - `path: 'login'`, `name: 'Login'`
  - `meta.access: 'guest'`, so the screen is for visitors who hold no key
  - `meta.title: 'admin-key-page.page-title'`, which looks like an i18n key
  - `component`: lazy-loaded with `() => import('./views/AdminKey.vue')`, which resolves to `src/modules/admin-key/views/AdminKey.vue`

## Relationships
- `src/modules/admin-key/module.ts` is the module's neighbor in the dependency graph. The file itself doesn't show how the two connect. Its default export is presumably what the module definition registers as the module's routes.

## Notes
- The route name `Login` is a contract with the shell. Renaming it would break the redirect for unauthenticated visitors.
- The path `'login'` has no leading slash, so it is relative. The final URL depends on where the module's routes are mounted.
