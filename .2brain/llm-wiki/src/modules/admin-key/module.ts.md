---
source: src/modules/admin-key/module.ts
source_sha256: a19ccedccb6ba0fa4854f30dd341dcb5e9bbd2b8e664add42c7ac7efc354c67f
context_sha256: 09da19377dcfeb43eeff7661b44df1663056aaa90bef43b27aee4e21bd4a13ec
generated_at: 2026-12-24T23:20:01.588522+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/module.ts

## Purpose
Module manifest for `admin-key`, the empty tier's only sign-in. It is a single shared key typed into one field, and it is available in dev and e2e builds only. It declares the `session` credential, so a build that includes an account module cannot also ship this one, because the registry refuses a second session.

## Key elements
- **`keyScreen`** (not exported): `import.meta.env.DEV || import.meta.env.VITE_E2E === 'true'`. It gates everything that exists only in dev and e2e builds.
- **Default export** (`satisfies AppModule`): the module definition.
  - `name`: `'admin-key'`.
  - `session`: `adminKeySession` when `keyScreen` is true, otherwise `undefined`.
  - `routes`: the routes from `./routes` when `keyScreen` is true, otherwise `[]`.
  - `responseSchemas`: lazy import of `adminKeyResponseSchemas` from `./response-schemas`.
  - `devBlocks`: a "The shared admin key" block, present only when `import.meta.env.DEV` is true. It has two lines:
    - A line linking to the `Login` route.
    - A `serverOnly` line saying that with no key set, guarded routes answer 401.
  - `locales`: lazy `en` and `it` dictionaries from `./locales/*.json`, wrapped with `dictionary`.
  - `slots`: when `keyScreen` is true, adds an async `AdminKeyStorageRows.vue` component to the `privacy-storage` slot. Otherwise `undefined`.

## Relationships
- `src/modules/admin-key/session.ts`: supplies `adminKeySession`, the credential registered as the module's `session`.
- `src/modules/admin-key/routes.ts`: supplies the route list, which is included only when `keyScreen` is true.
- `src/modules/admin-key/module.yaml` and `src/modules/admin-key/browser-storage.yaml`: sit alongside this manifest in the module directory. This file does not reference them in code. The privacy-storage slot component documents the module's one storage key.
- `src/modules/admin-key/tests/module.spec.ts`: tests for this module.
- `@/kernel/registry`: provides `AppModule` and `dictionary`.
- The `site` module's privacy page renders the `privacy-storage` slot contributed here.

## Notes
- A production build ships no key screen, no key storage and no storage row. Vite folds `import.meta.env.DEV` to false, so the dev-block text does not reach production.
- The module has no sibling dependencies and its subdomain is `generic`.
- Because the `session` is declared here, the registry allows at most one session-providing module per build.
