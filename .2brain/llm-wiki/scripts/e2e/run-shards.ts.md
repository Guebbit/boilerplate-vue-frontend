---
source: scripts/e2e/run-shards.ts
source_sha256: 4eea821315e4f80f919a5eae075c839d1cb3a5e062da12bb60013a1683cbbf56
context_sha256: 36af030f55f53d4df45ddde951aa6f90779b4f20755c51a33a302afa3372283c
generated_at: 2026-12-14T07:49:23.714236+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/run-shards.ts

## Purpose
Worker behind `npm run test:e2e`. It runs the Cypress e2e specs in parallel shards against one built preview server (not a dev server, which compiles routes on demand and causes timing flakes). Each shard gets its own demo backend with an in-memory Mongo, so `cy.restore()` in one shard cannot affect another. Specs are balanced by measured durations to cut wall-clock time.

## Key elements
- **`REPO_ROOT`**: two levels up from this file. The comment warns that one level would make every glob match nothing.
- **Live-profile guard**: exits with code 2 if `CYPRESS_liveProfile === 'true'`. Sharding would reset one shared real database under every shard.
- **`positiveInteger` / `shardCount`**: `E2E_SHARDS`, default 4.
- **`specs`**: `FUNCTIONAL_SPEC_GLOBS` expanded with `globSync`. Paths are normalised to posix separators and sorted, and each spec is keyed by its full relative path rather than its basename, because every module has its own `a11y.cy.ts`.
- **Durations**: `resolveSpecSeconds` returns measured seconds plus an `unmeasured` list. A warning is printed for unmeasured specs, and `weighSpecs` weighs them at the mean.
- **Empty-match check**: exits with code 2 if no specs are found, so a broken runner cannot go green having tested nothing.
- **`weighted` / `shards` / `functionalShards`**: `weighSpecs` then `balanceShards` (longest-first onto the least-loaded shard), keeping only non-empty shards.
- **`antibotSpecs`**: specs matching `ANTIBOT_SPEC_GLOBS`. They form one extra shard that needs a backend with the human-challenge provider on.
- **`sliceRequest` / `sliceShard`**: handle `E2E_SLICE` (`<i>/<N>` or `antibot`) for CI. `liveShardFiles` computes the same balanced split the nightly live matrix uses.
- **`ownedFunctionalShards` / `active`**: the shards this process runs. That is all of them locally, or one slice (or none, for antibot) under `E2E_SLICE`. The antibot shard is appended when applicable.
- **Empty-slice check and summary log**: exits with code 2 if the selection is empty, then logs the spec count, shard count and predicted wall-clock against sequential time.
- **Shard stagger**: a comment block explains that each shard waits behind the previous one before spawning Cypress. This avoids a cold-cache race on Cypress's bundling of the support file and specs. The rest of the file is beyond the visible portion.

## Relationships
- `scripts/pairing/paired-backend-path.ts`: imports `resolveBackendDemoCommand` and `resolveBackendDemoShardLimit` for starting the paired repo's demo backend.
- `scripts/demo/scratch-directory.ts`: imports `createDemoScratchDirectory` and `removeDemoScratchDirectory`.
- `scripts/e2e/cypress-spec-globs.ts`: provides `FUNCTIONAL_SPEC_GLOBS` and `ANTIBOT_SPEC_GLOBS`. The unit spec `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` covers that module.
- `scripts/e2e/antibot-backend.ts`: provides `ANTIBOT_BACKEND_ENV` for the antibot shard's backend.
- `scripts/e2e/ports.ts`: provides `appOriginEnvironment`, `shardBackendPortBase` and `shardSinkPortBase`.
- `scripts/e2e/webhook-sink.ts`: provides `sinkUrlForPort`.
- `scripts/e2e/shard-balancer.ts`: provides `weighSpecs` and `balanceShards`.
- `scripts/e2e/spec-durations.ts`: provides `resolveSpecSeconds`.
- `scripts/e2e/live-shard.ts`: provides `liveShardFiles` and `parseSliceRequest`.
- `scripts/e2e/shard-process.ts`: provides `runWatched`.
- `scripts/e2e/shard-verdict.ts`: provides `countFinishedSpecs` and `judgeShard`.
- `scripts/e2e/flaky-report.ts`: provides `printFlakyReport` and `resetFlakyReport`.
- `scripts/fail-script.ts`: provides `failScript`.
- `src/infrastructure/utils/logger.ts`: a graph neighbor, but its use is not visible in the shown portion.

## Notes
- Wall-clock cannot drop below the longest single spec, whatever the shard count.
- Each shard's Cypress carries `CYPRESS_apiUrl`, which `cy.visit` injects as the page's runtime `__E2E_API_URL` override. The built bundle is shared and the backends are per shard.
- Under `E2E_SLICE`, `E2E_SHARDS` does not control the split. The slice's `total` does.
- The script loads `.env` via `process.loadEnvFile()` and ignores a missing file, which is the normal case in CI.
- Every guard failure (live profile, no specs, empty slice) exits with code 2.
- The header comment says `cypress.config.ts`'s `after:spec` hook appends measured durations to the report that `spec-durations.ts` reads, so the weights improve on their own each run.
