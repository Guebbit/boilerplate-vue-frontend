---
source: scripts/testing/github-artifacts.ts
source_sha256: f938cc63d8c248922e4c34cb014f22c62468e7a7aff847d71456bf3a17e5d70b
context_sha256: cb72faeca59d52b3cf96b814d13fef0071db072a0e28471f9d1b36c267e93637
generated_at: 2026-12-14T07:59:20.617073+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/github-artifacts.ts

## Purpose
Pure selection logic for deciding which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name, produced by a run on `main`. It is shared by the mutation report and the Lighthouse baseline. All GitHub calls and file writes live elsewhere (`pull-artifact.ts`).

## Key elements
- `ARTIFACT_BRANCH` — constant `'main'`; only runs on this branch count, because they measure the code this checkout is compared against.
- `GitHubArtifact` — interface with only the fields read from GitHub's "list artifacts for a repository" response: `name`, `expired`, `created_at` (ISO-8601), and `workflow_run` (`id`, `head_branch`). The run `id` is what `gh run download` takes.
- `newestArtifact(artifacts, name)` — filters to artifacts with the matching name, `expired === false`, and `workflow_run.head_branch === ARTIFACT_BRANCH`. It then sorts by `created_at` descending and returns the first, or `undefined` if none match. Input order doesn't matter, and the input array is not mutated (`toSorted`).

## Relationships
- `scripts/testing/pull-artifact.ts` — the consumer. It makes the GitHub API calls and writes files, and uses this module to choose the artifact.
- `tests/unit/scripts/testing/github-artifacts.spec.ts` — unit tests for this module. Because the module is pure, they need no GitHub access.

## Notes
- Expired artifacts are still listed by GitHub but can't be downloaded, so they must be filtered out explicitly.
- Recency is compared with `localeCompare` on the ISO-8601 `created_at` strings, not parsed dates.
