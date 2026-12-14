---
source: src/modules/notes/domain/index.ts
source_sha256: e69cdaaf74ff341b35166aaa552c18e8238a6e94458a5ca66db201f9778236b0
context_sha256: 31d2bbd4ae06ee366d8efc299074dd37a252ab13414613cc8f3cdccc7f142344
generated_at: 2026-12-14T08:20:14.972808+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/domain/index.ts

## Purpose
The domain barrel for the `notes` module. It re-exports the module's pure rules so screens import from one place (`domain/`). The file's doc comment says a module gets a `domain/` folder once a rule has 2+ callers or a trap. Here the only rule is the reading rule `publicationOf`. It points to `docs/understand/domain-layer.md` for background.

## Key elements
- `publicationOf` — re-exported from `./publication`. It is the module's single domain rule.
- `Publication` (type) — re-exported from `./publication`.
- `PublicationState` (type) — re-exported from `./publication`.

## Relationships
- `src/modules/notes/domain/publication.ts` — the implementation. This barrel only re-exports `publicationOf`, `Publication`, and `PublicationState` from it.
- `src/modules/notes/views/NoteTarget.vue` and `src/modules/notes/views/NotesList.vue` — screens in the module that sit alongside this barrel in the dependency graph, which suggests they consume the rule through it. The file content doesn't show their imports.
- `src/modules/notes/tests/publication.spec.ts` — a test of the publication rule, related in the graph.
- `src/modules/notes/index.ts` — the module's own entry point, related in the graph. The content shown doesn't say what it imports from here.

## Notes
- The file contains no logic, only re-exports. Add new domain rules in their own file and export them here.
- Types are exported with `export type`, which keeps them erased at runtime.
