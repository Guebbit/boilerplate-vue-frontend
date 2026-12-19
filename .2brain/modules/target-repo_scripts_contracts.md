---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/contracts/
files: 15
updated: 2026-12-19T04:52:22.385556+00:00
---

# scripts/contracts/

## Purpose

`scripts/contracts/` holds the code generators that turn the repo's contract documents (the bundled `openapi.yaml`, `asyncapi.yaml`, the authorization YAML, and the frontend-owned `shared/rules/` YAML) into committed or gitignored TypeScript. It also post-processes orval's Zod output. Several scripts are shared with, or mirror, the paired backend repo, so both sides work from one source of truth. Most generators support `--check`, so CI can detect stale generated files.

## Key parts

- **OpenAPI-derived generators**
  - `generate-error-codes.ts` emits the `ERROR_CODES` constants and `ErrorCode` union from `x-error-codes`.
  - `generate-operation-modules.ts` emits `OPERATION_MODULES`, mapping each `@api` function to its owning module via `x-module`.
  - `generate-route-table.ts` emits a route table with one row per operation that has an `operationId`. Schema names stay plain strings, so the table doesn't import `@api/schemas`.
  - `generate-upload-types.ts` emits the accepted upload media types.
- **Realtime contract:** `generate-asyncapi-types.ts` produces payload interfaces, channel constants, SSE event maps, and a map of each SSE payload's JSON Schema with `$ref`s inlined. The SSE client validates frames against it with Zod's `fromJSONSchema`. Its copy has diverged from the backend's.
- **Permission vocabulary:** `generate-permission-vocabulary.ts` is the CLI. It does the file I/O, and `permission-vocabulary-render.ts` is the pure renderer that tests can call directly.
- **Shared rules:** `generate-shared-rules.ts` is the driver. For each rule it writes a JSON Schema into `shared/rules/schemas/` and a gitignored `as const` TypeScript file. Its helpers are in `shared-rules/`:
  - `rules.ts` holds the Zod schemas and the `SHARED_RULES` registry.
  - `generate-spec.ts` holds the types for a rule's generation spec.
  - `render.ts` is the pure renderer.
  - `browser-storage.ts` merges the backend's cookies, the shell's rows and each module's rows into the privacy-page inventory.
- **Module registry:** `generate-module-registry.ts` writes `src/modules.ts` from the folders under `src/modules`. `--check` reports drift instead of writing.
- **Shared plumbing:** `generated-file.ts` is the write-or-verify step that every generator ends with.
- **Post-processing:** `strip-schema-descriptions.ts` removes `.describe(...)` calls from orval's Zod output, in place. It runs as the last step of `gen:api` and keeps roughly 1,700 description strings out of the runtime bundle.

## How it connects

- The scripts read contract files at the repository root (`openapi.yaml`, `asyncapi.yaml`, the authorization YAML) and `shared/rules/`. They write generated files into `src/`, `shared/rules/schemas/`, and the generated API output.
- They run through npm scripts such as `gen:module-registry` and `gen:api`, and sit alongside the other tooling in `scripts/`.
- The dependency graph also links this module to `scripts/lighthouse/`. The documented purposes don't describe any specific interaction with it.
- Several scripts are shared with the paired backend repo. `generate-error-codes.ts` and `generated-file.ts` are byte-identical, and `permission-vocabulary-render.ts` is kept identical by hand. `generate-upload-types.ts` has a backend copy that writes to the backend's own path. `shared-rules/generate-spec.ts` matches the backend generator's shapes.

## Where to start

- `generated-file.ts`: it is small, and every generator ends in its write-or-verify step, so it explains `--check`.
- `generate-error-codes.ts`: a compact, representative example of a contract-to-TypeScript generator.
- For the shared-rules pipeline, read `shared-rules/rules.ts` next.

## Connected modules
```mermaid
flowchart LR
    m_scripts_contracts["scripts/contracts/"]
    m_scripts["scripts/<br/>17 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_contracts --- m_scripts
    m_scripts_contracts --- m_scripts_lighthouse
    style m_scripts_contracts stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]]

## Files
- `scripts/contracts/generate-asyncapi-types.ts` — A `tsx` script that generates the TypeScript realtime contract types from the bundled `asyncapi.yaml` (the public subset of the contract in this repo). It emits payload interfaces, message aliases, per-namespace channel constants and unions, SSE event name/payload maps, and a map of each SSE payload's JSON Schema with every `$ref` inlined. The SSE client passes that map to Zod's `fromJSONSchema` to validate frames at runtime. It started as a byte-identical shared script with the backend repo's copy, but the two have diverged (see Notes).
- `scripts/contracts/generate-error-codes.ts` — A CLI script that generates a TypeScript file from the `x-error-codes` section of the bundled `openapi.yaml`. The output is a typed constants object (`ERROR_CODES`) plus a derived `ErrorCode` union type. It lets call sites write `ERROR_CODES.CART_EMPTY` instead of retyping strings, so the compiler catches typos and removed codes. The script is shared and byte-identical across a pair of repos, and both read the same `openapi.yaml`.
- `scripts/contracts/generate-module-registry.ts` — A small executable script (`#!/usr/bin/env tsx`) behind `npm run gen:module-registry`. It generates `src/modules.ts` from the folders under `src/modules`, so the registry file doesn't have to be maintained by hand. With `--check`, it reports drift instead of writing.
- `scripts/contracts/generate-operation-modules.ts` — A `tsx` script that reads the bundled `openapi.yaml` at the repo root and emits a generated TypeScript file exporting `OPERATION_MODULES`. This is a map from each generated `@api` function name to the backend module that owns the operation, derived from the `x-module` stamps in the contract. It exists because the contract does not otherwise say which module owns an operation. The module-coupling cross-cutting spec reads the map to compare an import against `dependsOn`.
- `scripts/contracts/generate-permission-vocabulary.ts` — A small `tsx` CLI script that generates the permission vocabulary module from `authorization-keys.generated.yaml`. The output covers actions, subjects, rule ids, set names, scopes, step-up tiers and the subject-to-actions pair map. Each is emitted as a runtime array plus its union type. It exists so the backend and frontend share one generated vocabulary derived from the same YAML document.
- `scripts/contracts/generate-route-table.ts` — A `tsx` script that reads `openapi.yaml` and writes a generated TypeScript file, at the path given by `--out`. The file holds a route table with one row per operation that has an `operationId`. The table feeds `src/infrastructure/http/response-schema-map.ts` and each module's `<module>/response-schemas.ts`. It deliberately does not import `@api/schemas`. Schema names stay plain strings so the table can be used before the large zod chunk loads, and are resolved against the schemas namespace later.
- `scripts/contracts/generate-shared-rules.ts` — A `tsx` script that regenerates everything derived from the frontend-owned shared rules YAML files in one step. For each rule in the registry it writes a JSON Schema (from the rule's Zod schema) into `shared/rules/schemas/`, so another frontend can validate the same YAML without Zod. It also writes a gitignored `as const` TypeScript file that the code imports. With `--check`, it writes nothing and fails on stale files.
- `scripts/contracts/generate-upload-types.ts` — A standalone `tsx` script that reads the bundled `openapi.yaml` at the repo root and generates a TypeScript file listing the accepted upload media types. The contract is the single place the list is written. The backend's `fileFilter` and the frontend's file picker both consume the generated output. The backend keeps its own copy of this script, which writes to `<paired-backend>/api.generated/upload-types.ts` from the same `openapi.yaml`.
- `scripts/contracts/generated-file.ts` — Provides the shared "write-or-verify" step that every contract generator ends with. A generator hands it the expected file text. Normally the file is written to disk. Under `--check` the text is compared with what is on disk, so CI can detect stale generated files. The header marks it as a shared script, byte-identical in both repos of the pair.
- `scripts/contracts/permission-vocabulary-render.ts` — This is the pure half of the permission-vocabulary generator. It reads the closed lists (actions, subjects, rule ids, sets, scopes, step-up tiers) out of the shared authorization YAML document, validates them, and renders the TypeScript module that carries them. It does no filesystem access, so a test can exercise it directly. It is a shared script that is kept identical by hand in both repos of the pair. It is deliberately not listed in `SHARED_FILES`.
- `scripts/contracts/shared-rules/browser-storage.ts` — Builds the browser-storage inventory (the rows behind the privacy page's table) by merging three sources: the backend's cookies (synced in as `contracts/cookies.yaml`), the shell's own rows, and each module's rows. Rows name a group rather than a position, so modules can't collide on ordering. The file is pure (no filesystem access), so tests can exercise every error path directly.
- `scripts/contracts/shared-rules/generate-spec.ts` — Defines the type shapes of the "spec" that a rules file declares to say how it becomes a committed `as const` TypeScript file. It is read only at generation time, never at runtime. The shapes match the backend's generator, so a rules file written for one side reads the same on the other. Types only; no runtime code.
- `scripts/contracts/shared-rules/render.ts` — The pure half of the shared-rules code generator. It turns a parsed rules document plus a `GenerateSpec` into the text of a generated TypeScript module. It does no filesystem access, so tests can call it directly. Formatting with Prettier happens elsewhere (the output is "before Prettier").
- `scripts/contracts/shared-rules/rules.ts` — Defines the Zod schema for every frontend-owned rules YAML under `shared/rules/`, and declares what each one generates. Adding a rule takes one schema and one row in `SHARED_RULES`. `generate-shared-rules.ts` also exports each schema as JSON Schema, so other frontends can validate the same files without Zod.
- `scripts/contracts/strip-schema-descriptions.ts` — A CLI script that removes every `.describe(...)` call from the orval-generated Zod schemas, editing the target file in place. orval can't suppress OpenAPI descriptions in its Zod output, so about 1,700 description strings would otherwise ship in the runtime bundle. The schemas are only `.safeParse()`d and never read for `.description`. It runs as the last step of `gen:api`, right after orval, so the generated Zod schemas file is always written already stripped.

---
[[target-repo_INDEX|← target-repo index]]
