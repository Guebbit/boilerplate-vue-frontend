---
source: release-please-config.json
source_sha256: 2ad415da63ebedfcd4eede36a5576e0c0bc9803af4649c12905cb3e75419cd4e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:24:04.285198+00:00
model: claude-code:claude-sonnet-5-5
---

# release-please-config.json

## Purpose
Configuration for [release-please](https://github.com/googleapis/release-please), the tool that automates release PRs, version bumps, and changelog generation. This file tells it how to treat the repository as a Node project.

## Key elements
- `$schema`: points to release-please's published JSON schema, which gives editors validation and autocomplete.
- `release-type: "node"`: uses release-please's Node strategy for versioning and releases.
- `packages`: a map of packages to release. It has one entry, `"."`, which is the repository root.
- `packages["."].changelog-path`: sets the changelog location to `CHANGELOG.md`, relative to the package root. The file is not part of the repository itself.

## Relationships
The dependency graph shows no neighbors. The file is read directly by release-please, not imported by other source files.

## Notes
- The single root package `"."` means this is a single-package setup, not a monorepo with several independently versioned packages.
- Only the changelog path is customized. Everything else uses release-please's defaults for the `node` release type.
