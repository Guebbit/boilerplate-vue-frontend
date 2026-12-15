---
source: scripts/pairing/paired-backend-path.ts
source_sha256: a29d331f48481b7b733203fbb4b2a2efaca7e477e825ca7718152c794e26a9f2
context_sha256: f314304e96c9900948ffe8c2b971186c0405149f1d25ffec544643a07cd4944e
generated_at: 2026-12-14T09:46:28.425123+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/paired-backend-path.ts

## Purpose
Single source of truth for how this frontend repo locates and drives its paired backend checkout. It resolves the backend path and reads the env-configured commands for resetting the live backend and booting the demo backend, so every caller agrees on which backend is meant. `npm run` does not load `.env`, so this file reads it itself.

## Key elements
- `DEFAULT_BACKEND_PATH` — `'../boilerplate-node-backend'`, the sibling-checkout default (the repository name).
- `resolveBackendPath()` — returns an absolute path. First non-empty value wins: `process.env.BACKEND_PATH`, then `BACKEND_PATH` from the `.env` file in the working directory, then the default.
- `LIVE_SCENARIO_FILE` — absolute path of the scenario JSON under `reports/e2e/`. The live reset writes the seeded-scenario JSON there and `cy.scenario()` reads it back.
- `resolveLiveResetCommand()` — returns `LIVE_RESET_COMMAND` with `{backend}` and `{describeTo}` substituted, or `undefined` if unset or empty. When it is `undefined`, the live profile does not reset between specs.
- `resolveBackendDemoCommand()` — returns `BACKEND_DEMO_COMMAND` with `{backend}` substituted and split on whitespace into an argv array, or `undefined` if unset or empty.
- `resolveBackendDemoShardLimit()` — returns `BACKEND_DEMO_SHARD_LIMIT` as a positive integer, or `undefined` (no ceiling) for unset or invalid values.
- `backendPathFromEnvironmentFile()` (private) — reads `BACKEND_PATH` from the `.env` file via `parseEnv`, only if the file exists.

## Relationships
- `cypress.config.ts` — uses the shared default and the reset command for the `npm --prefix ...` reset command run behind the restore step.
- `scripts/pairing/check-spec-identity.ts` — shares the backend path with Cypress, so the two cannot disagree about which backend they mean.
- `scripts/demo/run-backend.ts` — the code behind `npm run backend:demo`. It boots the backend from the demo command.
- `scripts/e2e/run-shards.ts` — the shard-limit value caps how many demo backends can run at once.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts` — unit tests for this module.
- `scripts/docs/check-references.ts` — a graph neighbor. No interaction is visible from this file's content.

## Notes
- Empty values count as unset throughout. `.env-example` declares `BACKEND_PATH =` with no value, so `??` would resolve to the repo's own root and the sibling check would compare the frontend against itself.
- `parseEnv` is used instead of `process.loadEnvFile()`, so nothing is merged into the environment of spawned processes.
- A missing `.env` is normal (CI has none). It is checked with `existsSync`, not caught.
- The demo command is split on whitespace instead of being run through a shell. A shell would receive the kill signal instead of the server it wrapped.
- The reset and demo commands are deliberately not hardcoded. The Node and PHP backends use different runners (npm script vs `composer`), and both spellings live in `.env-example`.
- `{backend}` and `{describeTo}` are substituted with function replacers, so special replacement patterns in a path are not interpreted.
- `LIVE_SCENARIO_FILE` resolves against the cwd at import time.
