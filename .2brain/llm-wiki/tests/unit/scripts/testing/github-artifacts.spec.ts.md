---
source: tests/unit/scripts/testing/github-artifacts.spec.ts
source_sha256: aa8ed33c430da013f7a3f88867ad63c1eff8ec1e01eef2332e9fe7bcd3d5a310
context_sha256: 90b2f6fbaf5a6a2bfc7651c015d5903c4486e7fcccc6dae55dee874b4346d2eb
generated_at: 2026-12-14T09:25:24.397374+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/testing/github-artifacts.spec.ts

## Purpose
Unit tests for `newestArtifact` from `scripts/testing/github-artifacts.ts`, which decides which uploaded GitHub artifact a `pull-*` script should download. The tests run against synthetic artifact lists and never contact GitHub.

## Key elements
- `REPORT_ARTIFACT` — the artifact name (`'mutation-report'`) that every case requests.
- `newestReport(artifacts)` — helper that calls `newestArtifact(artifacts, REPORT_ARTIFACT)`.
- `artifact(runId, createdAt, overrides)` — factory for a `GitHubArtifact`. It defaults to name `mutation-report`, `expired: false` and branch `main`. `overrides` can set `name`, `expired` and `branch`; `branch` maps to `workflow_run.head_branch`. The `runId` becomes `workflow_run.id`, which is how the cases tell artifacts apart.
- Test cases in `describe('newestReport')`:
  - Picks the newest `created_at` regardless of list order.
  - Skips expired artifacts, which can no longer be downloaded.
  - Skips runs from a branch other than `main`, because their scores belong to that branch's code.
  - Skips artifacts with a different name (e.g. `lighthouse-baseline`).
  - Expects an empty list to give an undefined result (`toBeUndefined`), i.e. when no sweep has uploaded one yet.

## Relationships
- Imports `newestArtifact` and the `GitHubArtifact` type from `scripts/testing/github-artifacts.ts`, the only module under test.

## Notes
- Each skip case pairs one valid `main` artifact (run 1) with one disqualified, newer artifact (run 2). The test would fail if the filter were missing, because the newer one would otherwise win.
- The branch filter is exercised only against `main`. The spec does not show whether the branch is configurable.
- The header comment says the download half is a thin wrapper over the GitHub CLI; that code is not imported or tested here.
