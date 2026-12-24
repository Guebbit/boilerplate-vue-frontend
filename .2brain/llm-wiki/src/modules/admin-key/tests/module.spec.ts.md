---
source: src/modules/admin-key/tests/module.spec.ts
source_sha256: c0727da5b9cfca541168e9ceb0b142df9e11877bf497d5e293f174a35a9fea30
context_sha256: 47366d7bd2788eafdaa91d2392c29795cdd5743cdcc87b7162edde1a177e04f5
generated_at: 2026-12-24T23:20:48.494366+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/module.spec.ts

## Purpose
Vitest spec that verifies the `admin-key` module manifest (`../module`) changes with the build flavor. In a production build it must expose no key screen, session or storage row. In an e2e build those must be present.

## Key elements
- `loadManifest(environment)`: helper that calls `vi.resetModules()`, stubs `DEV` to `false`, applies any extra env stubs, then dynamically imports `../module` and returns its default export. The stubs are applied before the import because the build flags are read once when the module loads.
- Test "ships no key screen, session or storage row in a production build": loads the manifest with no extra env. It expects `routes` to equal `[]`, and `session` and `slots` to be absent (asserted with `toBeUndefined`).
- Test "keeps them in an e2e build": loads the manifest with `VITE_E2E: 'true'`. It expects `routes` to contain an entry with `name: 'Login'`, and `session` and `slots` to be defined (asserted with `toBeDefined`).

## Relationships
- Imports the default export (the manifest) from `src/modules/admin-key/module.ts`, the only module under test. The spec relies on that manifest having `routes`, `session` and `slots` fields that depend on the `DEV` and `VITE_E2E` flags.
- `scripts/lighthouse/evaluate.ts` is a graph neighbor, but this file does not reference it.

## Notes
- Each call to `loadManifest` resets the module registry, so every test gets a freshly evaluated manifest. Importing `../module` statically would defeat the stubbing.
- The tests do not call `vi.unstubAllEnvs()`. Whether stubs carry over between tests depends on the Vitest config, for example `unstubEnvs`. This file does not show that setting.
