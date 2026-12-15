---
source: scripts/pairing/paired-backend-path.ts
generated_at: 2026-12-15T05:17:26.756652+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/paired-backend-path.ts

## Purpose
Single source of truth for how this frontend repo locates and drives its paired backend checkout (a sibling repo, `boilerplate-node-backend` by default). It resolves the backend path and the commands/limits used by the live e2e and demo profiles, so every consumer reads the same values from the real environment or `.env`.

## Key elements
- `DEFAULT_BACKEND_PATH` (`'../boilerplate-node-backend'`): default sibling-checkout location, relative to the repo root. It is the repository name, so a plain `git clone` gives a working layout.
- `resolveBackendPath()`: returns the absolute backend path. The first non-empty value wins: `process.env.BACKEND_PATH`, then `BACKEND_PATH` from `.env`, then the default. Values are trimmed, and empty counts as unset.
- `LIVE_SCENARIO_FILE`: absolute path (resolved from the working directory) to `reports/e2e/scenario.json`, under the `.gitignore`d `reports/` directory. The live reset writes a description of what it seeded here, and `cy.scenario()` reads it back.
- `resolveLiveResetCommand()`: returns the `LIVE_RESET_COMMAND` string, or `undefined` if unset or empty. It substitutes `{backend}` with the resolved backend path and `{describeTo}` with `LIVE_SCENARIO_FILE`. With no command, the live profile does not reset between specs.
- `resolveBackendDemoCommand()`: returns `BACKEND_DEMO_COMMAND` as a whitespace-split argv array (`readonly string[]`), or `undefined`. It substitutes `{backend}`.
- `resolveBackendDemoShardLimit()`: returns `BACKEND_DEMO_SHARD_LIMIT` as a positive integer, or `undefined` for no ceiling. Invalid values (non-integer, zero, negative) count as unset.
- Private `backendPathFromEnvironmentFile()`: reads `BACKEND_PATH` from `<cwd>/.env` with `util.parseEnv`. It checks that the file exists instead of catching errors.

## Relationships
- `cypress.config.ts` and `scripts/pairing/check-spec-identity.ts` share the default path, so they cannot disagree about which backend they mean.
- `scripts/demo/run-backend.ts` and `scripts/e2e/run-shards.ts` fit the demo command and shard-limit helpers. The file's comments describe `npm run backend:demo` as running the demo command, and the shard limit as capping how many demo backends run at once. The code here doesn't show how those two files call the helpers.
- `scripts/docs/check-references.ts` is a graph neighbor, but the file shows no direct interaction with it.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts` is the unit spec for this module.

## Notes
- `npm run` does not load `.env`, so `.env` is read here explicitly. This keeps CLIs from reading different backends.
- `.env-example` declares `BACKEND_PATH =` with no value, so copied `.env` files define it as `''`. A plain `??` would resolve that to the repo's own root, which is why the code uses `||` after trimming.
- The reset and demo commands are deliberately not hardcoded. The Node and PHP backends expose them through different runners (npm script versus `composer`), and the choice lives in `.env-example`.
- The demo command is split on whitespace rather than run through a shell. This way, signals reach the server process instead of an intervening shell.
- `.env` is parsed with `parseEnv` rather than `process.loadEnvFile()`, so nothing is merged into the environment of spawned processes.
- `.env` is looked up relative to `process.cwd()`, not the script location.
