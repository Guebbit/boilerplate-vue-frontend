---
source: scripts/pairing/paired-backend-path.ts
source_sha256: a29d331f48481b7b733203fbb4b2a2efaca7e477e825ca7718152c794e26a9f2
context_sha256: f314304e96c9900948ffe8c2b971186c0405149f1d25ffec544643a07cd4944e
generated_at: 2026-12-24T04:16:20.077428+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/paired-backend-path.ts

## Purpose
Single source of truth for where the paired backend checkout lives and how to drive it from this repo. It resolves the backend path, the live-profile reset command, the demo-boot command and the demo shard ceiling, so every consumer reads the same configuration and cannot disagree about which backend they mean.

## Key elements
- `DEFAULT_BACKEND_PATH` (`'../boilerplate-node-backend'`): the default sibling-checkout location, named after the repository.
- `resolveBackendPath()`: returns an absolute path. The first non-empty value wins: `process.env.BACKEND_PATH`, then `BACKEND_PATH` in the working directory's `.env` file, then the default. Values are trimmed.
- `LIVE_SCENARIO_FILE`: absolute path of the scenario JSON file under `reports/e2e/`. The live reset writes its description of what it seeded there, and the scenario helper reads it back.
- `resolveLiveResetCommand()`: returns the `LIVE_RESET_COMMAND` string, or `undefined` if it is unset or empty. It substitutes `{backend}` (the resolved path) and `{describeTo}` (`LIVE_SCENARIO_FILE`).
- `resolveBackendDemoCommand()`: returns `BACKEND_DEMO_COMMAND` as a whitespace-split `readonly string[]`, or `undefined` if it is unset or empty. It substitutes `{backend}`.
- `resolveBackendDemoShardLimit()`: returns `BACKEND_DEMO_SHARD_LIMIT` as a positive integer, or `undefined` for no ceiling. Anything that isn't a positive integer counts as unset.
- `backendPathFromEnvironmentFile()` (private): reads `BACKEND_PATH` from the working directory's `.env` using `util.parseEnv`, and returns `undefined` if the file is missing.

## Relationships
- `cypress.config.ts` and `scripts/pairing/check-spec-identity.ts` share `DEFAULT_BACKEND_PATH`. The source comment says the Cypress config uses it for the backend-restore step.
- `scripts/demo/run-backend.ts` implements `npm run backend:demo` and is the natural consumer of the demo command. The source comment says that script spawns the backend.
- `scripts/e2e/run-shards.ts` is the natural consumer of the demo shard limit.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts` is the unit spec for this module.
- `scripts/docs/check-references.ts` is also linked in the dependency graph. This file doesn't show what it uses.

## Notes
- **Empty means unset.** `.env-example` declares these variables with no value, so every copied `.env` defines them as `''`. The code uses `||` instead of `??` for this reason. With `??`, an empty `BACKEND_PATH` would resolve to this repo's own root.
- **`.env` is read by hand.** `npm run` doesn't load `.env`, so this module parses it itself. It uses `parseEnv` rather than `process.loadEnvFile()`, so nothing is merged into the environment of spawned processes. Only `BACKEND_PATH` is read from `.env` this way. The other variables are read from `process.env` only.
- **The path is resolved against `process.cwd()`**, so the result depends on where the process is run. `LIVE_SCENARIO_FILE` is resolved the same way, when the module loads.
- **No default reset or demo command.** If `LIVE_RESET_COMMAND` is unset, the live profile doesn't reset between specs. If `BACKEND_DEMO_COMMAND` is unset, nothing is booted. This stops one backend's command from being run against the other.
- **The demo command is split on whitespace, not run through a shell.** This way, signals reach the server itself and not a wrapping shell. Arguments with quoted spaces are therefore not supported.
- **Placeholder substitution uses replacer functions**, so `$` sequences in the path or file name aren't interpreted as replacement patterns.
