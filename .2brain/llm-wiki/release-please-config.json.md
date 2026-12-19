---
source: release-please-config.json
generated_at: 2026-12-19T05:58:14.559131+00:00
model: claude-code:claude-sonnet-5-5
---

# release-please-config.json

## Purpose
Configuration for [release-please](https://github.com/googleapis/release-please), Google's automated release tool. It tells release-please how to manage versioning and changelog generation for this repository.

## Key elements
- `$schema`: points to release-please's JSON schema, enabling editor validation and autocomplete.
- `release-type`: `"node"`. Release-please treats the project as a Node.js package.
- `packages`: defines the managed packages. There is a single entry, `"."` (the repository root).
  - `changelog-path`: `CHANGELOG.md`. Names the changelog file release-please uses for the root package's release notes.

## Relationships
No neighbors in the dependency graph. The file is read by the release-please tooling, not imported by other code.

## Notes
- The single `"."` package means this is a single-package setup, not a monorepo with multiple independently released packages.
- Only the changelog path is customized. All other settings use release-please defaults.
