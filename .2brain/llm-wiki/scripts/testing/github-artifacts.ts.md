---
source: scripts/testing/github-artifacts.ts
source_sha256: f938cc63d8c248922e4c34cb014f22c62468e7a7aff847d71456bf3a17e5d70b
context_sha256: cb72faeca59d52b3cf96b814d13fef0071db072a0e28471f9d1b36c267e93637
generated_at: 2026-12-14T09:47:13.393111+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/github-artifacts.ts

## Purpose
Pure selection logic for deciding which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name produced by a run on `main`. It is shared by the mutation report and the Lighthouse baseline. It makes no GitHub calls and writes no files.

## Key elements
- `ARTIFACT_BRANCH` — constant `'main'`; the branch whose runs measure the code this checkout is compared against.
- `GitHubArtifact` — interface for the subset of fields read from GitHub's "list artifacts for a repository" response: `name`, `expired`, `created_at` (ISO-8601), and `workflow_run` (`id`, `head_branch`).
- `newestArtifact(artifacts, name)` — filters to artifacts with a matching `name`, `expired === false`, and `workflow_run.head_branch === ARTIFACT_BRANCH`. It sorts them newest-first by `created_at` and returns the first, or `undefined` if none qualify. Input order doesn't matter.

## Relationships
- `scripts/testing/pull-artifact.ts` does the GitHub API calls and file writes. It uses this module to choose which artifact to download.
- `tests/unit/scripts/testing/github-artifacts.spec.ts` is the unit test for this module.

## Notes
- Expired artifacts still appear in GitHub's listing but can't be downloaded, so they are filtered out explicitly.
- Artifacts from runs on other branches are skipped because they measured that branch's code, not `main`'s.
- "Newest" is decided by `localeCompare` on the ISO-8601 `created_at` strings, with no date parsing.
- The input array is not mutated, since `toSorted` is used.
- `workflow_run.id` is documented in the source as the value `gh run download` takes.
