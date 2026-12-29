---
source: scripts/pairing/paired-backend-path.ts
source_sha256: a29d331f48481b7b733203fbb4b2a2efaca7e477e825ca7718152c794e26a9f2
context_sha256: 574a7cb7cf90bac2ad1bad2e2b6ba5d90f3704238c7b382a237460a38f1f53c9
generated_at: 2026-12-29T05:04:09.921505+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/paired-backend-path.ts

## Purpose
Single source of truth for how this frontend repo locates and drives its paired backend checkout. It resolves the backend path and the commands for resetting and booting the backend, so every consumer agrees on which backend it means.

## Key elements
- `DEFAULT_BACKEND_PATH` is `'../boilerplate-node-backend'`, a sibling checkout named after the repository.
- `resolveBackendPath()` returns the absolute backend path. The first non-empty value wins:
  1. `BACKEND_PATH` in `process.env`.
  2. `BACKEND_PATH` in the working directory's `.env`, read with `parseEnv`.
  3. `DEFAULT_BACKEND_PATH`.
  The result is resolved against `process.cwd()`.
- `LIVE_SCENARIO_FILE` is the absolute path `reports/e2e/scenario.json`. The live reset writes the seeded scenario description there, and `cy.scenario()` reads it back.
- `resolveLiveResetCommand()` returns the `LIVE_RESET_COMMAND` string, or `undefined` when it is unset or empty. In that case the live profile does not reset between specs. It substitutes `{backend}` with the resolved backend path and `{describeTo}` with `LIVE_SCENARIO_FILE`.
- `resolveBackendDemoCommand()` returns the `BACKEND_DEMO_COMMAND` as an argv array, or `undefined` when it is unset or empty. It substitutes `{backend}` and splits on whitespace.
- `resolveBackendDemoShardLimit()` returns the `BACKEND_DEMO_SHARD_LIMIT` ceiling on concurrent demo backends. It returns `undefined`, meaning unbounded, unless the value is a positive integer.
- `backendPathFromEnvironmentFile()` is a non-exported helper. It reads `.env` only if the file exists.

## Relationships
The file's own comments name `cypress.config.ts` and `scripts/pairing/check-spec-identity.ts` as the consumers of `DEFAULT_BACKEND_PATH`. The comments say they share it so they cannot disagree about which backend they mean. `cypress.config.ts` uses it for the `cy.exec('npm --prefix ...')` call behind `cy.restore()`.

The file's comments describe `resolveBackendDemoCommand()` as the command behind `npm run backend:demo`. The other neighbors (`scripts/demo/run-backend.ts`, `scripts/e2e/run-shards.ts`, `scripts/e2e/with-ports.ts`, `scripts/docs/check-references.ts`) are dependency-graph neighbors. `scripts/e2e/run-shards.ts` is plausibly where the shard limit applies, but the file does not say so. `tests/unit/scripts/pairing/paired-backend-path.spec.ts` is its unit test.

## Notes
- Empty values count as unset throughout. `.env-example` declares these variables with no value, so copied `.env` files define them as `''`. With `??`, an empty `BACKEND_PATH` would resolve to this repo's own root.
- `.env` is read directly because `npm run` does not load it. `parseEnv` is used instead of `process.loadEnvFile()`, so nothing is merged into the environment of spawned processes.
- A missing `.env` is normal (CI has none). It is checked with `existsSync` rather than caught.
- The reset and demo commands are deliberately not hardcoded. The TypeScript backend uses npm scripts and the PHP backend uses `composer`. The choice lives in `.env-example`, so one backend's command can't run against the other.
- The demo command is split on whitespace rather than run through a shell. A shell would receive the kill signal instead of the server it wraps.
- `resolveBackendPath()` returns a path whether or not anything exists there.
