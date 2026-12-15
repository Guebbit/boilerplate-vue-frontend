---
source: src/modules/notes/module.ts
source_sha256: 9e7938dca8de0107c1716ada1a636706012ea276d2cf42e0cbc982741f999d7c
context_sha256: fd8307a5de21e2b27419e7817e569996a895c117e6dd0f378d3f04361a735b5d
generated_at: 2026-12-15T05:21:35.066893+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/module.ts

## Purpose
The manifest for the `notes` module, the one file the application loads directly. It registers the domain's routes, navigation entry, response schemas and locale loaders with the registry, and declares the loading keys its stores report under. It is intended as the copy-me template for new domains and as the anchor of the core tests.

## Key elements
- **Default export** (`satisfies AppModule`): the module definition object.
  - `name: 'notes'` and `loadingKeys: ['note']`.
  - `routes`: imported from `./routes`.
  - `eventTargets` and `auditTargets`: both map `note` to `'NoteTarget'`. These define the page of a note record for the bell and the audit log.
  - `devBlocks`: a development-only "The module to copy" block, gated by `import.meta.env.DEV` and `undefined` otherwise. It points to `docs/modules/notes.md` and lists feature lines linked to the `NotesList` and `NoteCreate` routes. One line is marked `serverOnly`.
  - `navigation`: one entry for `NotesList`. It has label `navigation.label-notes`, `plural: 2`, `order: 20`, section `admin` and the `NotebookPen` icon from `lucide-vue-next`.
  - `responseSchemas`: lazy import of `noteResponseSchemas` from `./response-schemas`.
  - `locales`: lazy `en` and `it` JSON dictionaries from `./locales/`, wrapped with `dictionary` from `@/kernel/registry`.
- **`declare module '@/infrastructure/utils/logger.ts'`**: augments `LogScopes` with `note: true`, so `logger.debug('note', …)` type-checks.

## Relationships
- `src/modules/notes/routes.ts`: supplies the route records assigned to `routes`. Per the file's comments, the routes sit behind access and permission metadata, and one public route needs neither.
- `src/modules/notes/tests/record-targets.spec.ts`: a test in the same module. The file calls itself the anchor of the core tests, and `eventTargets`/`auditTargets` are the record-target mappings it declares. The test's contents are not visible here.
- `@/kernel/registry`: provides the `AppModule` type and the `dictionary` helper.

## Notes
- It is meant to stay standalone: it depends on no sibling module, and no module depends on it. The file says its shape should not change lightly.
- It is `tier:core`, so every tier carries it.
- Deleting the module folder also removes the `note` log scope.
- The logger augmentation names the logger module, not this one, because declaration merging only works against the exact interface it declares.
- For a barrel and a slot contribution, the file points to the `site` module.
