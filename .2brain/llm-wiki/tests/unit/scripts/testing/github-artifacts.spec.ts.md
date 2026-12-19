---
source: tests/unit/scripts/testing/github-artifacts.spec.ts
source_sha256: 20c1936e7a0d7c0a8525b7431fbd4321798c39934268f07a2ece5be6952356d7
context_sha256: 90b2f6fbaf5a6a2bfc7651c015d5903c4486e7fcccc6dae55dee874b4346d2eb
generated_at: 2026-12-19T04:48:05.512646+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/testing/github-artifacts.spec.ts

## Purpose
Unit tests for `newestArtifact` from `scripts/testing/github-artifacts.ts`, which decides which uploaded GitHub artifact a `pull-*` script should download. The tests run against synthetic artifact lists and never touch GitHub. The download half (`scripts/testing/pull-artifact.ts`) is a thin GitHub CLI wrapper and is not covered here.

## Key elements
- `REPORT_ARTIFACT` — the artifact name (`'mutation-report'`) that most cases ask for.
- `newestReport(artifacts)` — helper that calls `newestArtifact(artifacts, REPORT_ARTIFACT)`.
- `artifact(runId, createdAt, overrides?)` — factory that builds a `GitHubArtifact`. Defaults are `name: 'mutation-report'`, `expired: false` and `head_branch: 'main'`. `overrides` can set `name`, `expired` or `branch`. `runId` becomes `workflow_run.id`, which is how the tests tell artifacts apart.
- `describe('newestReport')` cases:
  - Picks the newest upload regardless of list order.
  - Skips expired artifacts.
  - Skips runs from a branch other than `main`.
  - Skips artifacts with a different name.
  - Expects no result (`toBeUndefined`) for an empty list.
- `describe('newestArtifact for core')` — asking for `'mutation-report-core'` returns the core artifact even when a newer default-named artifact exists.

## Relationships
- Imports `newestArtifact` and the `GitHubArtifact` type from `scripts/testing/github-artifacts.ts`, the only module under test.
- The `workflow_run` shape (`id`, `head_branch`) and the fields `name`, `expired` and `created_at` are the parts of `GitHubArtifact` the tests rely on.

## Notes
- Selection rules these tests encode: the artifact name must match exactly, it must not be expired, its run must be on `main`, and the newest `created_at` wins.
- The branch filter exists because scores from another branch describe that branch's code.
- Timestamps are ISO-8601 strings.
