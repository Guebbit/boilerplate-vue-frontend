---
source: src/modules/notes/module.ts
source_sha256: 9e7938dca8de0107c1716ada1a636706012ea276d2cf42e0cbc982741f999d7c
context_sha256: f38fc3e05708b6bf944b971448301c78b92b810ea3ff5c4341729d260f04e8ab
generated_at: 2026-12-14T08:20:47.861222+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/module.ts

## Purpose
The manifest for the `notes` module, which is the copy-me template domain. It is the one file the application loads directly. It registers the module's routes, navigation entry, response schemas and locale loaders with the registry, and declares the loading keys its stores use. The module has no backend rules of its own to guard, and it anchors the core tests, so its shape should not change lightly.

## Key elements
- **Default export** is an object that `satisfies AppModule`, with these fields:
  - `name: 'notes'` and `loadingKeys: ['note']`.
  - `routes`, imported from `./routes`.
  - `eventTargets` and `auditTargets`, both `{ note: 'NoteTarget' }`. They map note records to their page, for the bell and the audit log.
  - `navigation` has one entry, `NotesList`. It uses the label `navigation.label-notes`, `plural: 2`, `order: 20`, the `admin` section and the `NotebookPen` icon from `lucide-vue-next`.
  - `responseSchemas` lazily imports `./response-schemas` and returns `noteResponseSchemas`.
  - `locales` has lazy `en` and `it` loaders. They import `./locales/{en,it}.json` and pass them through `dictionary`.
  - `devBlocks` holds a "The module to copy" block pointing to `docs/modules/notes.md`. Its lines link to the `NotesList` and `NoteCreate` routes, and one line is `serverOnly`.
- **`declare module '@/infrastructure/utils/logger.ts'`** augments `LogScopes` with `note: true`. This is what makes `logger.debug('note', …)` type-check.

## Relationships
- `src/modules/notes/routes.ts` supplies the `routes` array. The route names `NotesList` and `NoteCreate` are referenced by the navigation entry and the dev block.
- `src/modules/notes/tests/record-targets.spec.ts` is a neighbor test. The `eventTargets` and `auditTargets` declarations are the record-target mapping it relates to.
- `scripts/audit/tier-parity/tier-parity.yaml` is a related audit config. The file's docs say the module is `tier:core`, so every tier carries it.
- It imports `dictionary` and the `AppModule` type from `@/kernel/registry`.

## Notes
- **Standalone:** it depends on no sibling module and no module depends on it. The `site` module is the reference for a barrel and a slot contribution.
- **Access control:** the routes sit behind `meta.access` and `meta.can`, so the navigation entry and screens disappear for users the server's rules do not admit. The one public route needs neither.
- **Dev-only blocks:** `devBlocks` is gated on `import.meta.env.DEV`. Vite folds this to `false` in a build, so none of its text reaches production.
- **Logger scope:** the augmented interface must be named `LogScopes`, because declaration merging only works against the exact interface name declared in the logger file. Deleting the module folder removes the scope with it.
- **Docs:** see `docs/understand/modules.md#the-module-template`.
