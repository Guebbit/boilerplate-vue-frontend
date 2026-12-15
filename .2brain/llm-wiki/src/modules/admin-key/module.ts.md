---
source: src/modules/admin-key/module.ts
source_sha256: f6facd4074ab31c3fc81733b0b6761e2216319e395427350834a61fe0b635f0b
context_sha256: 1bd0aa3b716296ccdc78e42dc3a3180af1ecdfb034d3b2ed858347e0c7753579
generated_at: 2026-12-15T05:20:52.542178+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/module.ts

## Purpose
Module manifest for `admin-key`, the empty tier's only sign-in: one shared key typed into one field. It declares the `session` credential, so a build that includes an account module cannot also ship this one (the registry refuses a second). It wires together the module's routes, session, response schemas, locales, dev-only docs blocks and a privacy-page slot contribution.

## Key elements
- **Default export** is an object that `satisfies AppModule` (from `@/kernel/registry`), with subdomain `generic` and no sibling-module dependencies.
  - `name: 'admin-key'`.
  - `session: adminKeySession`, the credential the shell sends with every request (from `./session`).
  - `routes`, imported from `./routes`.
  - `responseSchemas`, a lazy loader that imports `./response-schemas` and returns `adminKeyResponseSchemas`.
  - `devBlocks`, set only when `import.meta.env.DEV` is true and `undefined` otherwise. Vite folds the flag to false in a build, so no text reaches production. It holds one block, "The shared admin key" (docs: `docs/modules/admin-key.md`), with two lines. The first is "Enter the key" and links to the `Login` route. The second says guarded routes answer 401 when no key is set, and is marked `serverOnly`.
  - `locales`, with lazy `en` and `it` JSON dictionaries loaded from `./locales/*.json` and passed through `dictionary`.
  - `slots['privacy-storage']`, which contains an async component, `src/modules/admin-key/components/AdminKeyStorageRows.vue`.

## Relationships
- `./routes`: its default export is used as the module's `routes`.
- `./session`: `adminKeySession` is registered as the module's `session`.
- `@/kernel/registry`: provides the `AppModule` type and the `dictionary` helper.
- The `privacy-storage` slot is how the module's one storage key is listed on `site`'s privacy page. `site` is not imported here.

## Notes
- Because the module declares `session`, it is mutually exclusive with any account module, and the registry enforces this.
- The module's docs are at `docs/modules/admin-key.md`, in the section "what-it-does".
