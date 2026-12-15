---
source: src/modules/notes/domain/index.ts
source_sha256: e69cdaaf74ff341b35166aaa552c18e8238a6e94458a5ca66db201f9778236b0
context_sha256: 31d2bbd4ae06ee366d8efc299074dd37a252ab13414613cc8f3cdccc7f142344
generated_at: 2026-12-14T10:51:40.832575+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/domain/index.ts

## Purpose
The domain barrel for the notes module. It re-exports the module's pure rules so screens can import them from a single `domain/` entry point. Per its doc comment, a module gets a `domain/` folder once a rule has 2+ callers or a trap. Here the only rule is the reading rule `publicationOf`. See `docs/understand/domain-layer.md`.

## Key elements
- `publicationOf`: re-exported from `./publication`. It is the module's one reading rule.
- `Publication` (type): re-exported from `./publication`.
- `PublicationState` (type): re-exported from `./publication`.

## Relationships
- `src/modules/notes/domain/publication.ts`: the implementation. This barrel only re-exports its `publicationOf`, `Publication` and `PublicationState`.
- `src/modules/notes/views/NoteTarget.vue` and `src/modules/notes/views/NotesList.vue`: the screens that consume the domain rules, per the barrel's purpose.
- `src/modules/notes/index.ts`: the module's own entry point, which is a graph neighbor of this barrel.
- `src/modules/notes/tests/publication.spec.ts`: the spec for the publication rule.

## Notes
- The barrel contains no logic. Add new domain rules by exporting them here.
- Types use `export type`, so they are erased at compile time.
