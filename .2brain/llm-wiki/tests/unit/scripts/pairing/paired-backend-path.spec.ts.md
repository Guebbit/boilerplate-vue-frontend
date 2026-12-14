---
source: tests/unit/scripts/pairing/paired-backend-path.spec.ts
source_sha256: cfbda30ad3d295ca6c5153b12a5f61957d5b457bd52d93da39e4e7269b4e69d3
context_sha256: 962377654c46b7bb2afa713c2a391c2c9a83b094ae9a423fed2f34326ca729b5
generated_at: 2026-12-14T09:24:32.685077+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/pairing/paired-backend-path.spec.ts

## Purpose
Vitest unit spec for `scripts/pairing/paired-backend-path.ts`, the resolver that tells both halves of the frontend/backend pairing where the other repo lives. The resolver is used by `cypress.config.ts` (`npm --prefix` for `cy.restore()`) and by `check-spec-identity.ts` (hashing files under the backend path). A wrong answer produces a confusing npm error or a false fork report, so the tests focus on how missing, empty, and malformed values are handled. Its header comment says it mirrors a `paired-frontend-path` test in the backend repo.

## Key elements
- **Test setup**: each case runs in a throwaway `mkdtempSync` directory. `process.cwd()` is mocked to point at it, and `BACKEND_PATH` is stubbed to `undefined`. This keeps the checkout's own `.env` from leaking in. `afterEach` removes the directory.
- **`sibling()`**: returns `path.resolve(workingDirectory, DEFAULT_BACKEND_PATH)`, the expected fallback.
- **`writeEnvironmentFile(contents)`**: writes the case's `.env`.
- **`resolveBackendPath` tests**:
  - Falls back to the sibling default when the value is unset, empty, or whitespace-only. Empty is not treated as "this repo".
  - Resolves relative overrides against cwd and returns absolute ones unchanged. The result is always absolute.
  - Reads `BACKEND_PATH` from `.env`, including the `KEY = value` spelling with spaces.
  - A shell value wins over `.env`.
  - `.env-example`'s empty `BACKEND_PATH =` counts as unset.
  - Reading `.env` does not merge anything into `process.env`.
- **`resolveLiveResetCommand` tests**:
  - Returns `undefined` when `LIVE_RESET_COMMAND` is unset or blank, so no reset runs.
  - Substitutes `{backend}` for both the Node (`npm --prefix`) and PHP (`composer --working-dir`) pairings.
  - Substitutes `{describeTo}` with `LIVE_SCENARIO_FILE`.
- **`resolveBackendDemoCommand` tests**:
  - Returns `undefined` when unset or blank.
  - Returns an argv array with `{backend}` substituted, for both pairings.
  - Never contains empty arguments, even when the input has extra whitespace.
- **`resolveBackendDemoShardLimit` tests**: returns a positive integer. Unset, blank, non-numeric, zero, negative, and fractional values all give `undefined`, so a typo cannot forbid every shard.

## Relationships
- Imports `DEFAULT_BACKEND_PATH`, `LIVE_SCENARIO_FILE`, `resolveBackendPath`, `resolveLiveResetCommand`, `resolveBackendDemoCommand` and `resolveBackendDemoShardLimit` from `scripts/pairing/paired-backend-path.ts`. That module is the only code under test.
- `tests/cross-cutting/route-name-coupling.spec.ts` is a graph neighbor. This file does not reference it.

## Notes
- The reset and demo commands have no fallback. Unset means the step is skipped rather than run against an unchosen backend.
- The demo command returns argv, not a string, because the backend is spawned without a shell. A shell would swallow the stop signal.
- Several tests stub env vars with `vi.stubEnv`. Only `BACKEND_PATH` is reset in `beforeEach`; other variables are stubbed inside the individual tests that need them.
