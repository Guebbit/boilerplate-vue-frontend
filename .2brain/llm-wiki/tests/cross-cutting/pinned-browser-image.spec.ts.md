---
source: tests/cross-cutting/pinned-browser-image.spec.ts
generated_at: 2026-12-14T08:41:31.073730+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/pinned-browser-image.spec.ts

## Purpose
A Vitest guard that keeps every GitHub Actions workflow measuring a browser on the same pinned `cypress/included` container image (tag and digest). This way a timing or pixel change can't come from a silent Chrome upgrade, and bumping the image in one workflow without the others fails the test.

## Key elements
- `WORKFLOWS`: absolute path to the repository's GitHub workflows folder, resolved from `__dirname` (`../../.github/workflows`).
- `pinnedImages(workflow)`: returns every `image: cypress/included:…` value found in a workflow's text, using a regex over the raw text. It does not parse the YAML.
- `describe('the pinned browser image')`: reads every `.yml` file in the workflows folder and collects all pinned images into one list. Three tests run on that list:
  - The list has at least 3 entries, so the other checks can't pass vacuously.
  - Each image matches `:<major>.<minor>.<patch>@sha256:<64 hex chars>`, so it carries both a version tag and a digest.
  - The set of distinct image strings has size 1, so every workflow uses the identical image.

## Relationships
No graph neighbors. It reads the workflow files from disk at test time and imports only `vitest`, `node:fs` and `node:path`.

## Notes
- Only files ending in `.yml` are scanned. A workflow named `.yaml` would be ignored.
- Only the `cypress/included` image is matched. Pinning a different browser image would not be checked.
- The minimum count of 3 is hard-coded. If workflows are consolidated so fewer than 3 reference the image, the first test fails.
