---
source: scripts/pairing/paired-backend-path.ts
source_sha256: a29d331f48481b7b733203fbb4b2a2efaca7e477e825ca7718152c794e26a9f2
context_sha256: 574a7cb7cf90bac2ad1bad2e2b6ba5d90f3704238c7b382a237460a38f1f53c9
generated_at: 2026-12-29T05:48:43.557944+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/paired-backend-path.ts

## Purpose
Single source of truth for how this frontend repo locates and drives its paired backend checkout (the Node or PHP twin). It resolves the backend path and reads the env-configured commands and limits for the live e2e reset and the demo backend, so every caller agrees on which backend is meant.

## Key elements
- `DEFAULT_BACKEND_PATH` (`'../boilerplate-node-backend'`): the default sibling-checkout location, named after the repository so a plain `git clone` works.
- `resolveBackendPath()`: returns an absolute path. The first non-empty value wins: `process.env.BACKEND_PATH`, then `BACKEND_PATH` in the cwd's `.env`, then the default. Values are trimmed, and an empty value counts as unset.
- `LIVE_SCENARIO_FILE`: the absolute path of `reports/e2e/scenario.json`. The live reset writes its description of the seeded data there, and `cy.scenario()` reads it back.
- `resolveLiveResetCommand()`: returns the `LIVE_RESET_COMMAND` string, or `undefined` if it is unset or empty. `{backend}` is replaced with the resolved backend path and `{describeTo}` with `LIVE_SCENARIO_FILE`.
- `resolveBackendDemoCommand()`: returns `BACKEND_DEMO_COMMAND` as a `readonly string[]`, split on whitespace, or `undefined`. `{backend}` is substituted first.
- `resolveBackendDemoShardLimit()`: returns `BACKEND_DEMO_SHARD_LIMIT` as a positive integer, or `undefined` for no ceiling. Invalid, zero or negative values are treated as unset.
- `backendPathFromEnvironmentFile()` (private): reads `BACKEND_PATH` from `.env` with `util.parseEnv`. It returns `undefined` if the file is absent.

## Relationships
- `cypress.config.ts` and `scripts/pairing/check-spec-identity.ts` share `DEFAULT_BACKEND_PATH`. The doc comment says this stops them from disagreeing about which backend they mean. Cypress uses it for `cy.exec('npm --prefix ...')` in `cy.restore()`.
- `scripts/demo/run-backend.ts`, `scripts/e2e/run-shards.ts` and `scripts/e2e/with-ports.ts` are neighbors in the dependency graph. The file's comments tie the demo command to `npm run backend:demo` and the shard limit to running several demo backends at once. The file does not say which script calls which resolver.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts` is the unit spec for this module.
- `scripts/docs/check-references.ts` is also a graph neighbor. This file shows no direct interaction with it.

## Notes
- `npm run` does not load `.env`, so `.env` is read here directly. This keeps every CLI looking at the same backend.
- Empty values are deliberately treated as unset, using `||` rather than `??`. `.env-example` declares `BACKEND_PATH =` with no value. With `??`, that would resolve to this repo's own root, and the sibling check would compare the frontend against itself.
- `parseEnv` is used instead of `process.loadEnvFile()`, so reading the file does not merge variables into the environment of spawned processes.
- A missing `.env` is checked with `existsSync` rather than caught, because CI has none.
- The reset and demo commands are not hardcoded. The two backends use different runners, such as an npm script versus `composer`, and `.env-example` holds both spellings. An unset `LIVE_RESET_COMMAND` means the live profile does not reset between specs. An unset `BACKEND_DEMO_COMMAND` means nothing is booted.
- The demo command is split on whitespace and not run through a shell, so signals reach the server process and not an intervening shell. It therefore cannot contain quoted arguments with spaces.
- `resolveBackendPath()` returns a path whether or not a checkout exists there.
- The shard limit is read from the environment and not inferred from the demo command. This keeps one backend's provisioning rules out of this repo's source.
