---
source: scripts/e2e/run-shards.ts
source_sha256: 4eea821315e4f80f919a5eae075c839d1cb3a5e062da12bb60013a1683cbbf56
context_sha256: 36af030f55f53d4df45ddde951aa6f90779b4f20755c51a33a302afa3372283c
generated_at: 2026-12-14T09:37:04.396745+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/run-shards.ts

## Purpose
Worker behind `npm run test:e2e`. It runs the Cypress e2e specs in parallel shards against one built (`vite preview`) bundle instead of a dev server, so shard count doesn't affect timing. Each shard gets its own demo backend with an in-memory Mongo, so shards can't reset each other's data. Specs are balanced across shards by measured durations to cut wall-clock time.

## Key elements
- **`REPO_ROOT`**: the repo root, resolved two levels up from this file. A single `..` would match no specs.
- **`.env` loading**: calls `process.loadEnvFile()` and ignores a missing file, since CI has none.
- **Live-profile guard**: exits with code 2 if `CYPRESS_liveProfile === 'true'`. Live uses one real shared database, so `test:e2e:live` stays sequential.
- **`positiveInteger` / `shardCount`**: `E2E_SHARDS` parsed as a positive integer, defaulting to 4.
- **`specs`**: functional specs found by globbing `FUNCTIONAL_SPEC_GLOBS`. Paths are converted to posix separators, sorted, and keyed by full relative path, not basename.
- **Duration resolution**: `resolveSpecSeconds` returns measured seconds and a list of unmeasured specs. A warning is printed for the unmeasured ones, and they are weighed at the mean.
- **Empty-suite guard**: exits with code 2 if no specs are found, so the gate can't go green having run nothing.
- **`weighted` / `shards` / `functionalShards`**: `weighSpecs` then `balanceShards` (longest-first onto the least-loaded shard), keeping only non-empty shards.
- **`antibotSpecs`**: specs matched by `ANTIBOT_SPEC_GLOBS`. They run as one extra shard against a backend with the human-challenge provider on.
- **`sliceRequest` / `sliceShard`**: `E2E_SLICE=<i>/<N>` or `antibot` makes this process run only one slice, as a single local shard, for a CI matrix job. `sliceShard` uses `liveShardFiles` and sums the weights to get its predicted load.
- **`ownedFunctionalShards` / `active`**: the shards this process actually runs. Exits with code 2 if none are selected or any is empty.
- **Summary log**: prints the spec and shard counts, the predicted wall-clock time, and the sequential estimate.
- **Cold-cache stagger**: a comment explains that each shard waits behind the previous one before spawning Cypress. Concurrent cold-cache bundling was observed to cause load-time failures. The rest of that logic is beyond the visible portion.

## Relationships
- `scripts/e2e/cypress-spec-globs.ts` supplies `FUNCTIONAL_SPEC_GLOBS` and `ANTIBOT_SPEC_GLOBS`. `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` is its unit test.
- `scripts/e2e/shard-balancer.ts` supplies `weighSpecs` and `balanceShards`.
- `scripts/e2e/spec-durations.ts` supplies `resolveSpecSeconds`. Its report is appended to by a Cypress `after:spec` hook on every run, so the numbers improve over time.
- `scripts/e2e/live-shard.ts` supplies `liveShardFiles` and `parseSliceRequest`. It uses the same split as the nightly live matrix.
- `scripts/pairing/paired-backend-path.ts` supplies `resolveBackendDemoCommand` and `resolveBackendDemoShardLimit`, used to boot the paired repo's demo backend.
- `scripts/demo/scratch-directory.ts` supplies `createDemoScratchDirectory` and `removeDemoScratchDirectory`.
- `scripts/e2e/ports.ts` supplies `appOriginEnvironment`, `shardBackendPortBase` and `shardSinkPortBase`.
- `scripts/e2e/webhook-sink.ts` supplies `sinkUrlForPort`.
- `scripts/e2e/antibot-backend.ts` supplies `ANTIBOT_BACKEND_ENV`.
- `scripts/e2e/shard-process.ts` supplies `runWatched`.
- `scripts/e2e/shard-verdict.ts` supplies `countFinishedSpecs` and `judgeShard`.
- `scripts/e2e/flaky-report.ts` supplies `printFlakyReport` and `resetFlakyReport`.
- `scripts/fail-script.ts` supplies `failScript`.
- All of these are imported at the top of the file. The visible portion doesn't show how most of them are used. This applies to the backend, scratch-directory, port, sink, process, verdict, flaky-report and `failScript` helpers.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but no use of it is visible in the shown portion.

## Notes
- Wall-clock can't drop below the longest single spec, whatever the shard count.
- Weights come from measured durations, not file size. A spec whose cases are all `cy.skipUnlessLive()` is nearly free under the demo profile.
- Each shard's Cypress carries `CYPRESS_apiUrl`, which the page picks up as a runtime `__E2E_API_URL` override.
- The warning for unmeasured specs suggests refreshing the recorded seconds with `npm run e2e:spec-seconds -- --mode <jwt|cookie> <file>`.
- The script runs top-level code with no exported API. All guards call `process.exit(2)`.
- CI runners have 4 vCPUs, so CI uses one `E2E_SLICE` per runner.
