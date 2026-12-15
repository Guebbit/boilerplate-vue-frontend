---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/contracts/
files: 15
updated: 2026-12-15T05:44:48.841902+00:00
---

# scripts/contracts/

## Purpose

`scripts/contracts/` holds the code generators that turn the repo's contract documents (the bundled `openapi.yaml`, `asyncapi.yaml`, `authorization-keys.generated.yaml`, and the frontend-owned `shared/rules/` YAML files) into committed or gitignored TypeScript. Generated output is typed constants, unions, route tables and JSON Schemas. Each generator supports a `--check` mode so CI can detect stale generated files. Several scripts are shared with a paired backend repo, which reads the same contract documents.

## Key parts

- **OpenAPI-derived generators**
  - `generate-error-codes.ts` emits `ERROR_CODES` and the `ErrorCode` union from `x-error-codes`.
  - `generate-operation-modules.ts` emits `OPERATION_MODULES`, mapping each `@api` function to its owning module via `x-module` stamps.
  - `generate-route-table.ts` writes one route row per operation with an `operationId`. It keeps schema names as plain strings so the table doesn't pull in the large zod chunk.
  - `generate-upload-types.ts` lists the accepted upload media types.
- **`generate-asyncapi-types.ts`**: builds realtime contract types from `asyncapi.yaml`. It emits payload interfaces, channel constants, SSE event maps, and per-payload JSON Schemas with `$ref`s inlined. The SSE client validates frames against these schemas at runtime with Zod's `fromJSONSchema`.
- **Permission vocabulary**
  - `generate-permission-vocabulary.ts` is the CLI.
  - `permission-vocabulary-render.ts` is the pure renderer. It validates the closed lists and has no filesystem access, so tests can call it directly.
- **Shared rules** (`generate-shared-rules.ts` plus `shared-rules/`)
  - `rules.ts` declares a Zod schema and generation spec for each rules file, as one row each in `SHARED_RULES`.
  - `generate-spec.ts` defines the spec types, which match the backend's generator.
  - `render.ts` is the pure renderer that turns a parsed document plus a spec into TypeScript, before Prettier.
  - `browser-storage.ts` merges cookie, shell and module rows into the privacy-page storage inventory.
  - `generate-shared-rules.ts` also writes JSON Schemas into `shared/rules/schemas/`, so other frontends can validate the YAML without Zod.
- **`generate-module-registry.ts`**: generates `src/modules.ts` from the folders under `src/modules` (`npm run gen:module-registry`).
- **`strip-schema-descriptions.ts`**: removes `.describe(...)` calls from the orval-generated Zod schemas. It runs as the last step of `gen:api`, keeping about 1,700 description strings out of the runtime bundle.
- **`generated-file.ts`**: the shared write-or-verify step that every generator ends with. It writes the file normally and compares it with the file on disk under `--check`.

## How it connects

- Scripts read contract files at the repository root (`openapi.yaml`, `asyncapi.yaml`, `authorization-keys.generated.yaml`) and the `shared/rules/` YAML. They write into `src/` and `shared/rules/schemas/`. Examples are `src/modules.ts` and the inputs to `src/infrastructure/http/response-schema-map.ts`.
- It sits under `scripts/` alongside sibling tooling such as `scripts/lighthouse/`. The evidence shows no direct code dependency between them.
- Several files are shared with, or mirror, the paired backend repo. These are `generated-file.ts`, `generate-error-codes.ts`, `permission-vocabulary-render.ts`, `generate-spec.ts` and a copy of `generate-upload-types.ts`. `generate-asyncapi-types.ts` started as a shared script but has since diverged.

## Where to start

- `generated-file.ts`: the small shared write-or-verify step used by every generator, which shows the `--check` convention.
- `generate-error-codes.ts`: a representative contract-to-TypeScript generator. After that, read `shared-rules/rules.ts` for the more structured shared-rules pipeline.

## Connected modules
```mermaid
flowchart LR
    m_scripts_contracts["scripts/contracts/"]
    m_scripts["scripts/<br/>14 files"]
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
- `scripts/contracts/shared-rules/rules.ts` — Declares the Zod schema for every frontend-owned rules file under `shared/rules/`, plus what each one generates. Adding a rule means one schema and one row in `SHARED_RULES`. `generate-shared-rules.ts` also exports each schema as JSON Schema, so other frontends can validate the same files without Zod.
- `scripts/contracts/strip-schema-descriptions.ts` — A CLI script that removes every `.describe(...)` call from the orval-generated Zod schemas, editing the target file in place. orval can't suppress OpenAPI descriptions in its Zod output, so about 1,700 description strings would otherwise ship in the runtime bundle. The schemas are only `.safeParse()`d and never read for `.description`. It runs as the last step of `gen:api`, right after orval, so the generated Zod schemas file is always written already stripped.

---
[[target-repo_INDEX|← target-repo index]]
