---
source: src/modules/antibot/module.ts
source_sha256: a1e45fe8c1e4ad6c3fb2b5f471de2708926d7c3d6611aa0af6ba0fbd50fd921a
context_sha256: 02f852aea0552cf0db3fdf0fdfdbd154efa0c244edddc1c8f98b68320863a77a
generated_at: 2026-12-14T10:37:18.064792+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/module.ts

## Purpose
App-module manifest for the `antibot` module, a route-less UI module. It contributes the human-check widget to the `human-check` slot, which every form that sends an antibot token renders. It also adds a note to the privacy page's storage table.

## Key elements
- **Default export** (`satisfies AppModule`): the module manifest.
  - `name: 'antibot'`.
  - `routes: []`: no routes.
  - `slots['human-check']`: `HumanCheck.vue`, loaded with `defineAsyncComponent`.
  - `slots['privacy-storage']`: `TurnstileStorageNote.vue`, also async. It names Cloudflare on the privacy page when the check is Turnstile.
  - `locales`: lazily imported English and Italian JSON dictionaries, passed through `dictionary`.
  - `devBlocks`: a development-only "Human check" block (see Notes).

## Relationships
- `src/modules/antibot/tests/development-block.spec.ts` is the only graph neighbor. It sits in this module's `tests` folder, so it presumably covers the `devBlocks` behavior. The file content doesn't show this directly.
- Other imports (`publicConfig`, `dictionary`, the `AppModule` type, the components and locale files) are not graph neighbors and are not documented here.

## Notes
- The components are lazy on purpose. `HumanCheck.vue` imports `altcha`, so a static import would pull the vendor widget into the entry chunk. `tests/cross-cutting/entry-chunk-budget.spec.ts` guards the entry chunk size.
- `devBlocks` is `undefined` outside development. Vite folds `import.meta.env.DEV` to `false` in a build, so the dev text never reaches production.
- The dev block has three lines:
  - A pointer to the Signup route in the `account` module.
  - A live detail line showing the provider, "identity budgets always on" and the email policy, read from the public config. If the config is empty, it shows "unknown: the API did not answer".
  - A `serverOnly` line for the check itself.
- The dev block links to `docs/modules/antibot.md`, which is also the context map for this module.
