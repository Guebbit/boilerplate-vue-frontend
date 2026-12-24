---
source: tests/cross-cutting/pinned-browser-image.spec.ts
source_sha256: 63723d8d439d782a0cea23bbaf8dfab9b4d24f7b0033706553286f17c6fb73a0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T04:19:33.273121+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/pinned-browser-image.spec.ts

## Purpose
A Vitest guard test that keeps every GitHub Actions workflow using the same pinned `cypress/included` container image. Nightly jobs that measure a browser then always run the same Chrome. A timing or pixel change therefore can't come from a silent browser upgrade, and a version bump in one workflow that misses another fails this test.

## Key elements
- `WORKFLOWS`: the workflows folder, resolved relative to the test file's directory (two levels up, then `.github/workflows`).
- `pinnedImages(workflow)`: returns every `image: cypress/included:…` value found by regex in a workflow's text.
- `images`: built in the `describe` block by reading every `.yml` file in `WORKFLOWS` and collecting all pinned images.
- Three tests in `describe('the pinned browser image')`:
  - **Not vacuous:** at least 3 image references must be found in total.
  - **Tag and digest:** each image must match `:<major>.<minor>.<patch>@sha256:<64 hex chars>`, so it is pinned by digest as well as tag.
  - **Uniform:** the set of distinct image strings must have size 1, so every workflow uses the identical image.

## Relationships
Has no graph neighbors and imports no project modules. It depends only on Vitest and Node's `fs` and `path`. It reads the workflow `.yml` files on disk as text and doesn't import them.

## Notes
- Only files ending in `.yml` are scanned. A workflow named `.yaml` would be ignored.
- The regex only matches `image:` lines whose value starts with `cypress/included:`, so other images aren't checked.
- The `>= 3` threshold is a hardcoded sanity check. If the number of workflows that use the image drops below 3, the test fails and the threshold must be adjusted.
