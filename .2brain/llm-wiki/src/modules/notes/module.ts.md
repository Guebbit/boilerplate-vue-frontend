---
source: src/modules/notes/module.ts
source_sha256: 59159b23b611cc92219b16aa7d1b2b37b4e8c5469cbae35db65f3ba2ad10394c
context_sha256: fd8307a5de21e2b27419e7817e569996a895c117e6dd0f378d3f04361a735b5d
generated_at: 2026-12-14T10:52:13.024430+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/module.ts

## Purpose
The manifest for the `notes` domain, the file the application loads directly for this module. It registers the domain's routes, navigation entry, response schemas and locale loaders with the registry, and declares the loading keys its stores use. It is the "copy-me" template module and the anchor of the core tests, so its shape should not change lightly.

## Key elements
- **Default export** (`satisfies AppModule`): the module manifest, with these fields:
  - `name: 'notes'`.
  - `routes`: imported from `./routes`.
  - `loadingKeys: ['note']`: the keys its stores report loading under.
  - `eventTargets` / `auditTargets`: both map `note` to the `NoteTarget` route, so the bell and the audit log can link to a note record.
  - `navigation`: one entry, `NotesList`, with label `navigation.label-notes`, `plural: 2`, `order: 20`, `section: 'admin'` and the `NotebookPen` icon.
  - `responseSchemas`: lazy import of `./response-schemas`, returning `noteResponseSchemas`.
  - `locales`: lazy loaders for `en` and `it` JSON dictionaries, wrapped with `dictionary` from `@/kernel/registry`.
  - `devBlocks`: development-only documentation block, "The module to copy". It links to `docs/modules/notes.md` and lists lines that point at routes (`NotesList`, `NoteCreate`, and `WebhookDeliveries` from the `webhooks` module) plus one `serverOnly` line. It is `undefined` outside dev.
- **`declare module '@/infrastructure/utils/logger.ts'`**: augments `LogScopes` with `note: true`, so `logger.debug('note', …)` type-checks.

## Relationships
- `src/modules/notes/routes.ts`: supplies the route records the manifest registers. The navigation entry and the `devBlocks` lines refer to route names such as `NotesList` and `NoteCreate`, and the event/audit targets refer to `NoteTarget`.
- `src/modules/notes/tests/record-targets.spec.ts`: a test in the notes module's tests folder. The header says the module anchors the core tests, and the `eventTargets` / `auditTargets` mappings are what a record-targets test would exercise. The file content does not show what the spec asserts.
- `@/kernel/registry`: provides the `AppModule` type and the `dictionary` helper.
- `webhooks`: referenced only by name in a `devBlocks` line (`routeOf: 'webhooks'`), not imported. The module declares no dependency on any sibling.

## Notes
- It should stay standalone: it depends on no sibling module and no module depends on it.
- The header comment states it is `tier:core` (per the module's own manifest metadata), so every tier carries it.
- The routes sit behind `meta.access` and `meta.can`, so the navigation entry and screens disappear for users the server's rules do not let in. The one public route needs neither.
- The `LogScopes` augmentation lives here, so deleting the folder removes the scope. The interface name must match the one declared in the logger file, because declaration merging only works against that exact interface.
- `devBlocks` is gated on `import.meta.env.DEV`, which Vite folds to false in a build, so none of that text reaches production.
- For a barrel and a slot contribution, the header points to the `site` module. See also `docs/understand/modules.md#the-module-template`.
