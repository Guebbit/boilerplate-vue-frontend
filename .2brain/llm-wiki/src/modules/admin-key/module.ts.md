---
source: src/modules/admin-key/module.ts
source_sha256: f6facd4074ab31c3fc81733b0b6761e2216319e395427350834a61fe0b635f0b
context_sha256: c25e362fbf70239e43aab4384986d8a3cf87d36c2d352ce2300441009b207fa1
generated_at: 2026-12-14T08:18:24.422092+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/module.ts

## Purpose
Module manifest for `admin-key`, the empty tier's only sign-in: one shared key typed into one field. It declares the `session` credential, so a build that includes an account module cannot also ship this one (the registry refuses a second). Subdomain: `generic`; depends on no sibling module.

## Key elements
- **Default export** (`satisfies AppModule`): the manifest object with these fields:
  - `name: 'admin-key'`.
  - `session: adminKeySession`: the credential the shell sends with every request.
  - `routes`: the module's route definitions, including the key screen (the `Login` route).
  - `responseSchemas`: lazy dynamic import of `./response-schemas` (`adminKeyResponseSchemas`).
  - `devBlocks`: a dev-only documentation block titled "The shared admin key", linking `docs/modules/admin-key.md`. It has two lines: entering the key on the `Login` route, and a `serverOnly` note that guarded routes answer 401 when no key is set. It is `undefined` outside `import.meta.env.DEV`.
  - `locales`: lazy `en` and `it` JSON dictionaries, wrapped with `dictionary`.
  - `slots['privacy-storage']`: an async component, `AdminKeyStorageRows.vue`, that adds the module's storage key to `site`'s privacy page.

## Relationships
- `./routes` and `./session` supply the `routes` and `session` values. `adminKeySession` is the credential declaration.
- `@/kernel/registry` provides the `AppModule` type and the `dictionary` helper. The registry enforces the single-`session` rule.
- `scripts/audit/tier-parity/tier-parity.yaml` is a graph neighbor. Its contents aren't visible here, so no interaction is described beyond that.
- The `privacy-storage` slot targets the `site` module's privacy page.

## Notes
- Vite folds `import.meta.env.DEV` to false in a production build, so the dev-block text does not reach production.
- Response schemas, locales and the slot component are all lazily loaded.
