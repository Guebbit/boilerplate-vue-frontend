---
source: src/modules/admin-key/routes.ts
generated_at: 2026-12-15T05:20:59.112304+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/routes.ts

## Purpose
Defines the single route for the admin-key module: the screen where a visitor enters the key. It is named `Login` because the app shell redirects unauthenticated visitors to a route with that name.

## Key elements
- **Default export**: an array of `RouteRecordRaw` (checked with `satisfies`) containing one record:
  - `path: 'login'`, `name: 'Login'`
  - `meta.access: 'guest'`, so the screen is for visitors who hold no key
  - `meta.title: 'admin-key-page.page-title'`, which looks like an i18n key for the page title
  - `component`: lazy-loaded with `() => import('./views/AdminKey.vue')`, which resolves to `src/modules/admin-key/views/AdminKey.vue`

## Relationships
- Its neighbor `src/modules/admin-key/module.ts` is in the same module. This file's content doesn't show how the two connect. The default-exported route array is presumably what the module registers.

## Notes
- The path `'login'` has no leading slash, so it is relative. The final URL depends on where the module's routes are mounted.
- Don't rename `Login` without updating the shell's redirect, which depends on that name.
