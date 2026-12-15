---
source: release-please-config.json
generated_at: 2026-12-14T09:25:11.605829+00:00
model: claude-code:claude-sonnet-5-5
---

# release-please-config.json

## Purpose
Configuration for [release-please](https://github.com/googleapis/release-please), Google's tool for automating releases from commit history. It tells release-please how to treat this repository when it generates release PRs, version bumps, and changelogs.

## Key elements
- `$schema`: points to release-please's published JSON schema, enabling editor validation and autocomplete.
- `release-type: "node"`: treats the project as a Node.js package, so release-please manages version bumps in the Node package manifest.
- `packages`: defines the packages release-please manages. Its single entry, `"."`, is the repository root, so this is a single-package setup.
  - `changelog-path: "CHANGELOG.md"`: the changelog path release-please is configured to use at the repo root.

## Relationships
No graph neighbors. The file is read by release-please itself, not imported by other code in the repo.

## Notes
- The root package `"."` inherits the top-level `release-type`.
- No separate version-tracking manifest file is referenced in this config, so don't assume one exists.
