---
source: tests/cross-cutting/pinned-browser-image.spec.ts
generated_at: 2026-12-19T04:35:00.983327+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/pinned-browser-image.spec.ts

## Purpose
A Vitest guard test that keeps every GitHub Actions workflow using the same pinned `cypress/included` container image. Nightly jobs that measure a browser should all run on one tag and digest, so a timing or pixel change can't come from an unnoticed Chrome upgrade. If one workflow is bumped and another isn't, this test fails.

## Key elements
- `WORKFLOWS`: the workflows folder, resolved from `__dirname` as `../../.github/workflows`.
- `pinnedImages(workflow)`: returns every value matched by `image:\s*(cypress\/included:\S+)` in a workflow's text.
- Test suite `the pinned browser image`: reads all `.yml` files in `WORKFLOWS` and collects their pinned images. It has three tests:
  - There are at least 3 image references, so the check isn't vacuous.
  - Every image matches `:<major>.<minor>.<patch>@sha256:<64 hex chars>`, so it has both a version tag and a digest.
  - The set of distinct image strings has size 1, so all workflows use the identical image.

## Relationships
It has no dependency-graph neighbors. It reads the workflow YAML files in the workflows folder directly from disk, using `node:fs` and `node:path`, and does not import any project code.

## Notes
- Only files ending in `.yml` are scanned. A workflow named `.yaml` would be ignored.
- Only `image: cypress/included:…` lines are matched, using a regex rather than a YAML parser. Other browser images, or a different line format, are not checked.
- The "at least 3" threshold means the test also fails if the number of workflow references drops below 3, for example after a workflow is removed or renamed.
