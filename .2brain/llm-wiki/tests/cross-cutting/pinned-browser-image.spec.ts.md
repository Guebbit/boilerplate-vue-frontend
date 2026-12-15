---
source: tests/cross-cutting/pinned-browser-image.spec.ts
source_sha256: 63723d8d439d782a0cea23bbaf8dfab9b4d24f7b0033706553286f17c6fb73a0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:40:06.247576+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/pinned-browser-image.spec.ts

## Purpose
A Vitest guard that keeps every GitHub Actions workflow that runs a browser on the same pinned `cypress/included` container image (tag and digest). This way a timing or pixel change in a nightly run can't come from a silent Chrome upgrade, and bumping the image in one workflow without the others fails the test.

## Key elements
- `WORKFLOWS`: the path to the repository's `.github/workflows` folder, resolved relative to the test file.
- `pinnedImages(workflow)`: takes a workflow's text and returns every value from lines matching `image: cypress/included:…`.
- `describe('the pinned browser image')`: reads every `.yml` file in the workflows folder and collects all pinned images into `images`. It has three tests:
  - **Non-vacuous check:** at least 3 pinned images must be found, so the test can't pass by finding nothing.
  - **Digest pinning:** each image must match `:<major>.<minor>.<patch>@sha256:<64 hex chars>`, so it has a version tag and a digest.
  - **Consistency:** the set of distinct image strings must have size 1, so every workflow uses the identical image.

## Relationships
It has no dependency-graph neighbors. It reads the workflow `.yml` files from disk at runtime and uses only Vitest and Node built-ins (`fs`, `path`).

## Notes
- Only `.yml` files are scanned. A workflow named `.yaml` is ignored.
- Detection is a regex on raw text, not a YAML parse. Only `image: cypress/included:…` lines are counted, so other browser images are not checked.
- The `>= 3` threshold is hard-coded. If the number of workflows using the image drops below 3, the first test fails and the threshold must be changed deliberately.
- To bump the image, update every workflow in the same change.
