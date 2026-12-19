---
source: scripts/e2e/touched-specs.ts
source_sha256: 52839d216c324ecff7d3b0b99b91c1993578ec16a53ec5ca545908ade7e920b1
context_sha256: 7e7ec8960188a5c94b5151812c01c1232e877aa114010a38c9dee5bc3aec6eb8
generated_at: 2026-12-19T04:24:55.160552+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/touched-specs.ts

## Purpose
A CLI script that prints, as a comma-separated `--spec` value, the live Cypress specs a pull request has reason to run. It prints nothing when no spec applies. `e2e-live.yml` passes the output to `npm run test:e2e:live` when ci.yml supplies `touched-base`. The full run stays on the `e2e-live.yml` cron, and a push keeps the `@smoke` tier.

## Key elements
- `touchedSpecs(changed, specs)` is the exported pure function. It takes repo-relative posix paths of changed files and of all functional specs, and returns a sorted list with each spec once. A spec is selected when:
  - the spec file itself changed;
  - any file under `src/modules/<m>/` changed, which selects every spec in that module;
  - any file under `tests/support/e2e/` changed, which selects all specs.
- CLI block runs only when `process.argv[1]` has the basename `touched-specs.ts`. It does the following:
  - It requires `--base=<ref>`. Otherwise it prints a usage message and exits with code 2.
  - It runs `git diff --name-only --diff-filter=ACMR <base>...HEAD` to get the changed files.
  - It globs the specs with `FUNCTIONAL_SPEC_GLOBS` and normalizes path separators to `/`.
  - It prints the joined result.

## Relationships
- `scripts/e2e/cypress-spec-globs.ts` supplies `FUNCTIONAL_SPEC_GLOBS`, which defines the set of candidate specs.
- `tests/unit/scripts/e2e/touched-specs.spec.ts` is the unit test for `touchedSpecs`.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. Nothing in this file shows a direct interaction with it.

## Notes
- `diff-filter=ACMR` excludes deleted files, so a removed spec is never selected.
- The three-dot diff (`base...HEAD`) compares against the merge base. It covers only this branch's changes, not what `base` gained since the branch left it.
- The `argv[1]` basename guard lets tests import `touchedSpecs` without running the CLI.
- The module match uses the regex `^src/modules/([^/]+)/`. Only top-level module directories are considered.
