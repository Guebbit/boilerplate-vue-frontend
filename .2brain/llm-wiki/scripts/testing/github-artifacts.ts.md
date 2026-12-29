---
source: scripts/testing/github-artifacts.ts
source_sha256: 07bf0f0806fdb6c4b392d2a8db505d36193aa769550a50a6afa418861859e801
context_sha256: cb72faeca59d52b3cf96b814d13fef0071db072a0e28471f9d1b36c267e93637
generated_at: 2026-12-29T05:04:28.528262+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/github-artifacts.ts

## Purpose
Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name that was uploaded by a run on this repository's own `main` branch. It is shared by the mutation report and the Lighthouse baseline. The file is pure (no network or file I/O); the GitHub calls and file writes happen elsewhere.

## Key elements
- `ARTIFACT_BRANCH` — constant `'main'`, the branch whose runs count as the baseline.
- `GitHubArtifact` — interface covering only the fields read from GitHub's "list artifacts for a repository" response: `name`, `expired`, `created_at`, and `workflow_run` (`id`, `head_branch`, optional `repository_id`, optional `head_repository_id`).
- `newestArtifact(artifacts, name)` — filters the list, sorts the matches newest first by `created_at`, and returns the first match, or `undefined` if none qualifies.

## Relationships
- `scripts/testing/pull-artifact.ts` — does the GitHub API calls and file writes. It supplies the artifact list and uses `newestArtifact` to pick which run to download. The `GitHubArtifact.workflow_run.id` field is what `gh run download` takes.
- `tests/unit/scripts/testing/github-artifacts.spec.ts` — the unit spec for this module.

## Notes
- An artifact is accepted only if all of these hold:
  - its name matches;
  - it is not `expired`;
  - `workflow_run.head_branch === 'main'`;
  - `head_repository_id` is a number equal to `repository_id`.
- The repository-id check exists because a fork can also have a branch called `main`, so the branch name alone does not show whose code was measured. Both ids are optional in GitHub's schema. Requiring `head_repository_id` to be a number means two missing ids are never treated as equal, so an artifact with no repository id is refused.
- Expired artifacts are still listed by GitHub but cannot be downloaded, so they are excluded.
- Sorting compares `created_at` as strings with `localeCompare`. This relies on the ISO-8601 format, and the input order does not matter.
- Background: `docs/build/mutation-testing.md#the-sweep-holds-no-write-access`.
