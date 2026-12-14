---
source: src/modules/admin-key/routes.ts
generated_at: 2026-12-14T08:18:35.277330+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/routes.ts

## Purpose
Declares the single route of the `admin-key` module: the screen where a visitor enters the key. The route is named `Login` because the app shell redirects unauthenticated visitors to a route with that name.

## Key elements
- **Default export**: an array of `RouteRecordRaw` (checked with `satisfies`) holding one route:
  - `path: 'login'` (relative, no leading slash)
  - `name: 'Login'`
  - `meta.access: 'guest'`, so the screen is for visitors who hold no key
  - `meta.title: 'admin-key-page.page-title'`, which looks like an i18n key
  - `component`: lazy-loaded with `() => import('./views/AdminKey.vue')`, i.e. `src/modules/admin-key/views/AdminKey.vue`

## Relationships
- Sits next to `src/modules/admin-key/module.ts`, its only graph neighbor. This file only exports the route array. The file itself does not show how `module.ts` consumes the routes.
- The only thing it imports at runtime is the lazy-loaded view `src/modules/admin-key/views/AdminKey.vue`. That view is not a graph neighbor.

## Notes
- The `Login` name is a contract with the shell. Renaming it would break the redirect for unauthenticated visitors.
- The path is relative, so the final URL depends on where the module's routes are mounted. That mounting is not visible in this file.
