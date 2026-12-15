---
source: release-please-config.json
source_sha256: 2ad415da63ebedfcd4eede36a5576e0c0bc9803af4649c12905cb3e75419cd4e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:13:11.722760+00:00
model: claude-code:claude-sonnet-5-5
---

# release-please-config.json

## Purpose
Configuration for [release-please](https://github.com/googleapis/release-please), the tool that automates release PRs, version bumps, and changelog generation. It declares how this repository's releases are managed.

## Key elements
- `$schema`: points to release-please's JSON schema for editor validation and autocomplete.
- `release-type: "node"`: treats the project as a Node.js package, so release-please applies its Node release strategy.
- `packages`: maps package paths to per-package settings.
  - `"."`: the repository root is the single released package.
  - `changelog-path`: set to the root-level changelog file name, which release-please uses as the changelog location for that package.

## Relationships
No graph neighbors. The file is read by release-please, not imported by other code.

## Notes
- The config has a single root package, so it is not set up as a monorepo.
- The file contains no other release-please options, so everything else uses the tool's defaults.
