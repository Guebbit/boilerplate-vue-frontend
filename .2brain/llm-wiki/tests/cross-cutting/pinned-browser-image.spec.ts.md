---
source: tests/cross-cutting/pinned-browser-image.spec.ts
generated_at: 2026-12-15T05:24:19.500694+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/pinned-browser-image.spec.ts

## Purpose
A Vitest guard test that keeps every GitHub Actions workflow measuring a browser on the same pinned `cypress/included` container image (tag and digest). This ensures a timing or pixel change can't come from a silent Chrome upgrade, and it fails if one workflow is bumped while another is left behind.

## Key elements
- `WORKFLOWS`: absolute path to the repository's workflows folder, resolved from `__dirname` with `../../.github/workflows`.
- `pinnedImages(workflow)`: returns every value from `image: cypress/included:…` lines in a workflow's text, found with a regex.
- `images`: the pinned images gathered from every `.yml` file in the workflows folder.
- Three tests in `describe('the pinned browser image')`:
  - The images list has at least 3 entries, so the check isn't vacuous.
  - Every image matches `:<major>.<minor>.<patch>@sha256:<64 hex chars>`, so it pins both a version tag and a digest.
  - The set of images has exactly one distinct value, so all workflows use the same image.

## Relationships
No dependency-graph neighbors. It reads the workflow YAML files from disk at test time and imports only `vitest`, `node:fs` and `node:path`.

## Notes
- Only `.yml` files are scanned. A workflow named `.yaml` would be ignored.
- Only lines of the form `image: cypress/included:…` are detected. Other image names or reference styles aren't checked.
- The "at least 3" threshold means the test fails if fewer than three references exist, for example after workflows are consolidated, so it needs updating then.
