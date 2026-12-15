---
source: tests/unit/scripts/pairing/paired-backend-path.spec.ts
source_sha256: cfbda30ad3d295ca6c5153b12a5f61957d5b457bd52d93da39e4e7269b4e69d3
context_sha256: 962377654c46b7bb2afa713c2a391c2c9a83b094ae9a423fed2f34326ca729b5
generated_at: 2026-12-14T12:40:41.177924+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/pairing/paired-backend-path.spec.ts

## Purpose
Vitest unit tests for `scripts/pairing/paired-backend-path.ts`, which tells both halves of the frontend/backend pairing where the other repo lives and how to reset or boot it. The file guards the resolver's handling of *missing or empty* values, since a wrong answer produces a confusing npm error (in `cypress.config.ts`) or a false fork report (in `check-spec-identity.ts`). Per its header comment, it mirrors a corresponding test in the paired backend repo.

## Key elements
- **Test setup**: each case gets a throwaway `mkdtempSync` working directory. `process.cwd` is mocked to return it, `BACKEND_PATH` is stubbed to `undefined`, and the directory is removed afterwards. Helpers are `sibling()`, which resolves `DEFAULT_BACKEND_PATH` against the temp directory, and `writeEnvironmentFile()`, which writes that directory's `.env`.
- **`resolveBackendPath` tests**:
  - Precedence is shell, then `.env`, then the sibling default.
  - Unset, empty and whitespace-only values fall back to the sibling default. An empty value must not resolve to the repo itself.
  - Relative overrides resolve against the working directory. Absolute overrides are returned unchanged. The result is always absolute.
  - `.env` is read directly, including the `BACKEND_PATH = value` spelling with spaces. `.env-example`'s empty `BACKEND_PATH =` counts as unset.
  - Reading `.env` does not merge anything into `process.env`.
- **`resolveLiveResetCommand` tests**:
  - Unset or blank values give `undefined`, so no reset runs.
  - `{backend}` is substituted for both the npm and composer forms.
  - `{describeTo}` is substituted with `LIVE_SCENARIO_FILE`.
- **`resolveBackendDemoCommand` tests**:
  - Unset or blank values give `undefined`.
  - The command is returned as an argv array, with `{backend}` substituted.
  - Repeated whitespace never produces empty arguments.
- **`resolveBackendDemoShardLimit` tests**: a positive integer is parsed. Unset, blank, non-numeric, zero, negative and fractional values all give `undefined`.

## Relationships
- Imports `DEFAULT_BACKEND_PATH`, `LIVE_SCENARIO_FILE` and the four resolver functions from `scripts/pairing/paired-backend-path.ts`, the only module under test.
- `tests/cross-cutting/route-name-coupling.spec.ts` is a graph neighbor, but this file has no visible direct interaction with it.

## Notes
- The header comment says this checkout's real `.env` sets `BACKEND_PATH`. The temp working directory keeps it from leaking into tests that expect the sibling default.
- The reset and demo commands deliberately have no fallback. An unset value means the step is skipped.
- The demo command returns argv rather than a string because the backend is spawned without a shell, which would swallow the stop signal.
- `vi.stubEnv` is used throughout. No `unstubAllEnvs` call appears in this file, so cleanup relies on the suite's Vitest configuration, which isn't visible here.
