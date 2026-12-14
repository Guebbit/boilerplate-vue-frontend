---
source: scripts/pairing/paired-backend-path.ts
generated_at: 2026-12-14T07:58:34.391349+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/paired-backend-path.ts

## Purpose
Single source of truth for how this frontend repo locates and drives its paired backend checkout (the Node/TypeScript or PHP twin). It resolves the backend path and reads the commands and limits that `.env` / the environment declare for resetting, booting and sharding, so every consumer agrees on which backend it means.

## Key elements
- `DEFAULT_BACKEND_PATH` — `'../boilerplate-node-backend'`, the sibling-checkout default (the repository name).
- `resolveBackendPath()` — returns an absolute path. First non-empty value wins: `process.env.BACKEND_PATH`, then `BACKEND_PATH` from the cwd's `.env`, then the default. Resolved against `process.cwd()`. The path may not exist.
- `LIVE_SCENARIO_FILE` — absolute path of the scenario JSON file, resolved from `reports/e2e/scenario.json` against the working directory. The live reset writes the seeded-scenario description (JSON like `GET /__test/scenario`) there, and the scenario reader reads it back.
- `resolveLiveResetCommand()` — returns the `LIVE_RESET_COMMAND` string, or `undefined` if unset or empty. Substitutes `{backend}` (resolved backend path) and `{describeTo}` (`LIVE_SCENARIO_FILE`). Used to reset the live backend's database between specs.
- `resolveBackendDemoCommand()` — returns `BACKEND_DEMO_COMMAND` as a whitespace-split `string[]`, or `undefined` if unset or empty. Substitutes `{backend}`. Used by `npm run backend:demo`.
- `resolveBackendDemoShardLimit()` — returns `BACKEND_DEMO_SHARD_LIMIT` as a positive integer, or `undefined` (meaning unbounded) if it is missing or invalid.
- `backendPathFromEnvironmentFile()` (internal) — reads `BACKEND_PATH` from `.env` with `parseEnv`, only if the file exists.

## Relationships
- `cypress.config.ts` uses the shared default path, so the Cypress config and the spec-identity check agree on which backend they mean.
- `scripts/pairing/check-spec-identity.ts` uses the same path, so both tools target the same backend.
- `scripts/demo/run-backend.ts` consumes the demo command (and the backend path it substitutes).
- `scripts/e2e/run-shards.ts` is the likely consumer of the demo shard limit.
- `scripts/docs/check-references.ts` is a graph neighbor. This file doesn't show how it interacts with it.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts` is the unit spec for this module.

## Notes
- An empty value counts as unset everywhere. `.env-example` declares these variables with no value, so `??` would wrongly resolve `BACKEND_PATH=''` to this repo's own root.
- `.env` is read directly because `npm run` doesn't load it. `parseEnv` is used instead of `process.loadEnvFile()` so nothing is merged into the environment of spawned processes.
- A missing `.env` is normal (CI has none), so the file is checked with `existsSync` rather than caught.
- The reset and demo commands are deliberately not hardcoded. The two backends use different runners (npm script vs `composer`), so the choice lives in `.env-example`.
- The demo command is split on whitespace rather than run through a shell, so signals reach the server process itself.
- Substitutions use replacer functions, so `$` sequences in paths aren't interpreted.
