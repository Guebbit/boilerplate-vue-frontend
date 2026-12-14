---
source: release-please-config.json
generated_at: 2026-12-14T07:37:23.015134+00:00
model: claude-code:claude-sonnet-5-5
---

# release-please-config.json

## Purpose
Configuration for [release-please](https://github.com/googleapis/release-please), Google's tool that automates release PRs, version bumps, and changelogs. This file tells it how to release this repository: as a single Node package at the repo root.

## Key elements
- `$schema`: Points to release-please's published JSON schema, enabling editor validation and autocomplete.
- `release-type: "node"`: Uses the Node release strategy (version handling for a Node/npm-style package).
- `packages`: Maps package paths to per-package settings. Only one entry is defined:
  - `"."`: The repository root is the sole released package.
    - `changelog-path`: Set to `CHANGELOG.md`, the changelog file path release-please is configured to use for this package.

## Relationships
No graph neighbors. The file is read by release-please tooling (not imported by other files in the codebase).

## Notes
- The single `"."` package means this is a single-package setup, not a monorepo with multiple independently versioned packages.
- Only the changelog path is customized; all other behavior uses release-please defaults.
