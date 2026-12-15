---
source: src/modules/users/routes.ts
source_sha256: 630f01a5535fae657f3f14d55a21f8f178f7c9fbb112b439617f79cd2cc6e3da
context_sha256: 7cdbb7a19a4d4366daf05e35177e6ee8824e00bc525355affc2067e204ad3593
generated_at: 2026-12-14T11:13:01.354607+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/routes.ts

## Purpose
Route table for the users module. It declares the vue-router records for listing, creating, viewing and editing users. Each record pairs a path with a lazy-loaded view and a `meta.access` level that the router guard enforces.

## Key elements
- **Default export**: an array of `RouteRecordRaw` records, checked with `satisfies RouteRecordRaw[]`. The module registry mounts it.
- **`UsersList`** (`users`): lazy-loads `src/modules/users/views/UsersList.vue`. It needs `read` on `User`.
- **`UserCreate`** (`users/create`): lazy-loads `src/modules/users/views/UserCreate.vue`. It needs `create` on `User`.
- **`UserTarget`** (`users/:id`): lazy-loads `src/modules/users/views/UserTarget.vue`. It needs `read` on `User`. It has `props: true`, so the `id` param is passed to the view as a prop.
- **`UserEdit`** (`users/:id/edit`): lazy-loads `src/modules/users/views/UserEdit.vue`. It needs `update` on `User`. It also has `props: true`.
- **`meta`** on every route: `access: 'auth'`, a `can: [action, 'User']` permission pair, and a `title` i18n key (e.g. `users-list-page.page-title`).

## Relationships
- `src/modules/users/module.ts`: the module definition in the same directory. The file comment says this table is "mounted under the app's module registry", so `module.ts` presumably supplies these routes to that registry. This file doesn't import it.
- `src/modules/users/tests/routes.spec.ts`: the spec for this route table.

## Notes
- Paths have no leading slash (`users`, not `/users`). They are relative, so the mount point determines the final URL.
- `users/create` is declared before `users/:id`, so the static path is listed ahead of the dynamic one.
- Views are loaded with dynamic `import()`, so each is split into its own chunk.
