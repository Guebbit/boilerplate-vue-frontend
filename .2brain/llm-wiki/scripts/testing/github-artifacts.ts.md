---
source: scripts/testing/github-artifacts.ts
source_sha256: c90bf02fd87d9e46143b0275e6dc3daa4cc191e4f6c4633686d2a684b75b0194
context_sha256: cb72faeca59d52b3cf96b814d13fef0071db072a0e28471f9d1b36c267e93637
generated_at: 2026-12-19T06:06:55.832138+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/github-artifacts.ts

## Purpose
Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest unexpired artifact of a given name, produced by a run on `main`. It is shared by the mutation report and the Lighthouse baseline. The module is pure. It does no GitHub calls and writes no files.

## Key elements
- `ARTIFACT_BRANCH` is the constant `'main'`. Only runs on this branch count, because they measured the code this checkout compares against.
- `GitHubArtifact` is an interface for the fields used from GitHub's "list artifacts for a repository" response:
  - `name`
  - `expired`
  - `created_at` (ISO-8601)
  - `workflow_run.id` (the id that `gh run download` takes)
  - `workflow_run.head_branch`
- `newestArtifact(artifacts, name)` filters to artifacts that match the name, are not expired, and come from a run whose `head_branch` is `ARTIFACT_BRANCH`. It sorts them newest first by `created_at` and returns the first one, or `undefined` if none match. The input order doesn't matter.

## Relationships
- `scripts/testing/pull-artifact.ts` makes the GitHub calls and writes the files. It supplies the artifact list to `newestArtifact` and uses the result.
- `tests/unit/scripts/testing/github-artifacts.spec.ts` is the unit test for this module.

## Notes
- Expired artifacts still appear in GitHub's listing but can't be downloaded, so they are filtered out.
- Artifacts from runs on other branches are skipped. They measured that branch's code, not `main`'s.
- The sort uses `localeCompare` on the ISO-8601 `created_at` strings, and `toSorted` leaves the input array unchanged.
