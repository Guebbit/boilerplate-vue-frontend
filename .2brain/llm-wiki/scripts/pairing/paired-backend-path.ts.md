---
source: scripts/pairing/paired-backend-path.ts
generated_at: 2026-12-19T04:28:59.387254+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/paired-backend-path.ts

## Purpose
Single source of truth for how this frontend repo locates and drives its paired backend checkout (the live e2e profile and demo profile). It resolves the backend path and the env-configured commands and limits, so that the Cypress config and the pairing scripts all agree on which backend they mean.

## Key elements
- `DEFAULT_BACKEND_PATH` — `'../boilerplate-node-backend'`, the sibling-checkout default named after the repository.
- `resolveBackendPath()` — returns an absolute path. The first non-empty value wins: `BACKEND_PATH` in `process.env`, then `BACKEND_PATH` in the working directory's `.env` file, then the default. It is resolved against `process.cwd()`.
- `LIVE_SCENARIO_FILE` — absolute path resolved from `reports/e2e/scenario.json`. The live reset writes the seeded-scenario description there, and `cy.scenario()` reads it back.
- `resolveLiveResetCommand()` — returns `LIVE_RESET_COMMAND` with `{backend}` and `{describeTo}` substituted, or `undefined` if unset or empty. `{backend}` becomes the resolved backend path. `{describeTo}` becomes `LIVE_SCENARIO_FILE`.
- `resolveBackendDemoCommand()` — returns `BACKEND_DEMO_COMMAND` with `{backend}` substituted and split on whitespace into an argv array, or `undefined` if unset or empty.
- `resolveBackendDemoShardLimit()` — returns `BACKEND_DEMO_SHARD_LIMIT` as a positive integer, or `undefined` (unbounded) if it is unset or invalid.
- `backendPathFromEnvironmentFile()` — private. Reads `BACKEND_PATH` from the `.env` file in the working directory using `util.parseEnv`, only if the file exists.

## Relationships
The file comments name two consumers:
- `cypress.config.ts` uses the resolved backend path for its reset step.
- `scripts/pairing/check-spec-identity.ts` uses the same default, so the two cannot disagree about the backend.

The `npm run backend:demo` command (per the file's comments) is the intended consumer of `resolveBackendDemoCommand`. `scripts/demo/run-backend.ts` and `scripts/e2e/run-shards.ts` are graph neighbors, and the demo command and shard limit appear to be meant for them. `scripts/docs/check-references.ts` is also a graph neighbor, but nothing in this file shows how it relates.

`tests/unit/scripts/pairing/paired-backend-path.spec.ts` is the unit spec for this module.

## Notes
- An empty value counts as unset for every variable here. `.env-example` declares `BACKEND_PATH =` with no value, so a plain `??` would resolve to this repo's own root and the sibling check would compare the frontend against itself.
- The `.env` file is read directly because `npm run` does not load it. `parseEnv` is used instead of `process.loadEnvFile()` so nothing is merged into the environment of spawned processes. A missing `.env` is normal, for example in CI, and is checked with `existsSync` rather than caught.
- The reset and demo commands are deliberately not hardcoded. The TypeScript and PHP backends use different runners (an npm script versus `composer`). With no command set, the live profile skips resetting between specs, and the demo profile boots nothing.
- The demo command is split on whitespace and not run through a shell. A shell would take the kill signal instead of the server it wraps.
- `{backend}` and `{describeTo}` are substituted using replacer functions, so the values are inserted literally.
- An invalid shard limit, such as a non-integer, zero or negative value, is treated as unset and not as a limit of zero.
