---
source: src/modules/locales/domain/enums.ts
source_sha256: b07c4dab469160c9c0406bbd198356b9c33aa4de8a642dcfb8c92927794dbb62
context_sha256: 2121526fbfebd1526b63713e33c59ae96151fda3f596a3a3a4a7630136de04a5
generated_at: 2026-12-14T10:43:45.324624+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/domain/enums.ts

## Purpose
Exposes the runtime enum constants that the locales module's templates branch on. It re-exports them one at a time from the generated API, because a `.vue` file cannot import `@api` directly. The enum describes translation provenance: it is stamped onto a save, not read back from one.

## Key elements
- `TranslationOrigin`: re-exported from `@api`. It is the runtime enum that marks where a translation came from.

## Relationships
- `src/modules/locales/index.ts`: the module barrel publishes these enums. Sibling modules should read them from `@/modules/locales`, not from this file.
- `src/modules/locales/domain/translation-drafts.ts`: a domain neighbor in the dependency graph. The file content doesn't show how the two interact.

## Notes
- The file contains only a re-export, with no logic of its own. Add new enums here with the same one-at-a-time re-export.
- Import from the barrel (`@/modules/locales`) outside this module, not from this file.
