---
source: tests/unit/scripts/testing/github-artifacts.spec.ts
source_sha256: aa8ed33c430da013f7a3f88867ad63c1eff8ec1e01eef2332e9fe7bcd3d5a310
context_sha256: 90b2f6fbaf5a6a2bfc7651c015d5903c4486e7fcccc6dae55dee874b4346d2eb
generated_at: 2026-12-14T12:41:30.401834+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/testing/github-artifacts.spec.ts

## Purpose
Unit tests for `newestArtifact` from `scripts/testing/github-artifacts.ts`, which decides which uploaded artifact a `pull-*` script downloads. The tests run against synthetic artifact lists and never touch GitHub. The download half (`scripts/testing/pull-artifact.ts`) is a thin wrapper over the GitHub CLI, so it isn't covered here.

## Key elements
- `REPORT_ARTIFACT` is the artifact name every case asks for (`'mutation-report'`).
- `newestReport(artifacts)` calls `newestArtifact(artifacts, REPORT_ARTIFACT)`.
- `artifact(runId, createdAt, overrides)` builds a `GitHubArtifact`. It defaults to the report name, `expired: false`, and `workflow_run.head_branch: 'main'`. `overrides` can set `name`, `expired`, or `branch`. The `runId` is what the assertions use to tell artifacts apart.
- Test cases:
  - Picks the newest upload regardless of list order.
  - Skips expired artifacts, which can no longer be downloaded.
  - Skips artifacts from runs on another branch, because their scores belong to that branch's code.
  - Skips artifacts with a different name.
  - For an empty list, the result is expected to be undefined (`toBeUndefined`), meaning no sweep has uploaded one yet.

## Relationships
- Imports `newestArtifact` and the `GitHubArtifact` type from `scripts/testing/github-artifacts.ts`, the only module under test.
- Uses `vitest` for `describe`, `it` and `expect`.

## Notes
- Results are asserted through `chosen?.workflow_run.id`.
- The `main` branch filter is implied by the default `head_branch` and the "another branch" case. The spec doesn't show how the implementation handles it.
