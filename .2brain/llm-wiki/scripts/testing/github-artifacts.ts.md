---
source: scripts/testing/github-artifacts.ts
source_sha256: c90bf02fd87d9e46143b0275e6dc3daa4cc191e4f6c4633686d2a684b75b0194
context_sha256: cb72faeca59d52b3cf96b814d13fef0071db072a0e28471f9d1b36c267e93637
generated_at: 2026-12-19T04:29:35.448984+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/github-artifacts.ts

## Purpose
Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name that came from a run on `main`. It is shared by the mutation report and the Lighthouse baseline. The module is pure. It does no GitHub calls and no file writes, and `pull-artifact.ts` does both.

## Key elements
- `ARTIFACT_BRANCH`: constant `'main'`. Only runs on this branch count, because they measure the code this checkout is compared against.
- `GitHubArtifact`: interface for the fields read from GitHub's "list artifacts for a repository" response. These are `name`, `expired`, `created_at` (ISO-8601) and `workflow_run` (`id`, `head_branch`).
- `newestArtifact(artifacts, name)`: filters to artifacts with a matching `name` that are not `expired` and whose `workflow_run.head_branch` is `ARTIFACT_BRANCH`. It sorts them newest first by `created_at` and returns the first one. It returns `undefined` if none match. Input order doesn't matter, and the input array is not mutated, because it uses `toSorted`.

## Relationships
- `scripts/testing/pull-artifact.ts` is the consumer. It does the GitHub calls and file writes that this module leaves out, and it relies on this module to choose which artifact to download.
- `tests/unit/scripts/testing/github-artifacts.spec.ts` is the unit test for this module.

## Notes
- Expired artifacts are still listed by GitHub but can't be downloaded, so they are filtered out.
- Recency is decided by `localeCompare` on the ISO-8601 `created_at` strings, not by parsing dates.
- `workflow_run.id` is documented in the source as the run id that `gh run download` takes.
