---
source: scripts/testing/github-artifacts.ts
source_sha256: 07bf0f0806fdb6c4b392d2a8db505d36193aa769550a50a6afa418861859e801
context_sha256: cb72faeca59d52b3cf96b814d13fef0071db072a0e28471f9d1b36c267e93637
generated_at: 2026-12-29T05:48:50.908755+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/github-artifacts.ts

## Purpose
Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest unexpired artifact of a given name, produced by a run on this repository's own `main`. It is shared by the mutation report and the Lighthouse baseline. The module is pure. It only selects from a list, and it makes no GitHub calls and writes no files.

## Key elements
- `ARTIFACT_BRANCH` is the constant `'main'`. It names the branch whose runs measure the code this checkout is compared against.
- `GitHubArtifact` is an interface for one entry from GitHub's "list artifacts for a repository" endpoint. It declares only the fields this file reads:
  - `name`
  - `expired`
  - `created_at` (an ISO-8601 string)
  - `workflow_run`, with `id`, `head_branch`, and the optional `repository_id` and `head_repository_id`
- `newestArtifact(artifacts, name)` returns the newest matching `GitHubArtifact`, or `undefined` if none qualifies. The input can be in any order. An artifact qualifies only if all of these hold:
  - Its name equals `name`.
  - It is not expired.
  - Its run's `head_branch` is `ARTIFACT_BRANCH`.
  - `head_repository_id` is a number and equals `repository_id`.

  Candidates are sorted by `created_at` descending, and the first one is returned.

## Relationships
- `scripts/testing/pull-artifact.ts` does the GitHub API calls and file writes. It uses this module to choose which artifact to download. The artifact's `workflow_run.id` is what `gh run download` takes.
- `tests/unit/scripts/testing/github-artifacts.spec.ts` is the unit test for this selection logic.

## Notes
- A matching branch name is not enough. A fork can also have a `main`, so the head repository must be the same as the run's own repository. This excludes runs that measured fork code.
- Both repository ids are optional in GitHub's schema. Two missing ids would compare equal, so an artifact without a numeric `head_repository_id` is refused.
- Expired artifacts still appear in GitHub's listing but can't be downloaded, so they are filtered out.
- `created_at` is compared with `localeCompare`, which works because the timestamps are ISO-8601 strings.
- The code points to `docs/build/mutation-testing.md#the-sweep-holds-no-write-access` for background.
