---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/contracts/
files: 15
updated: 2026-12-14T09:35:21.111784+00:00
---

# scripts/contracts/

## Purpose

`scripts/contracts/` holds the code generators that turn the repo's contract documents (`openapi.yaml`, `asyncapi.yaml`, `authorization-keys.generated.yaml`, and the frontend-owned `shared/rules/` YAML files) into committed or gitignored TypeScript. The point is to keep the frontend and backend working from one written source. Each generator can run with `--check` or an equivalent mode, so CI can fail on stale generated files.

## Key parts

- **OpenAPI-derived generators**
  - `generate-error-codes.ts` emits the `ERROR_CODES` constants and the `ErrorCode` union from `x-error-codes`.
  - `generate-route-table.ts` emits a route table with one row per operation that has an `operationId`. Schema names stay plain strings so the table can be used before the zod chunk loads.
  - `generate-operation-modules.ts` emits `OPERATION_MODULES`, which maps each `@api` function to its owning module, from the `x-module` stamps.
  - `generate-upload-types.ts` emits the list of accepted upload media types.
- **AsyncAPI**
  - `generate-asyncapi-types.ts` emits the realtime types: payload interfaces, channel constants, and SSE event maps. It also emits a map of JSON Schemas with every `$ref` inlined, which the SSE client passes to Zod's `fromJSONSchema` to validate frames at runtime.
- **Permission vocabulary**
  - `generate-permission-vocabulary.ts` is the CLI that does the file I/O.
  - `permission-vocabulary-render.ts` is the pure half. It parses and validates the YAML and renders the TypeScript for actions, subjects, rule ids, set names, scopes, step-up tiers and subject-to-action pairs.
- **Shared rules** (`generate-shared-rules.ts` and `shared-rules/`)
  - `rules.ts` is the registry. Each rule gets a Zod schema and a `SHARED_RULES` row.
  - `render.ts` and `generate-spec.ts` render the generated `as const` TypeScript. `render.ts` is pure, and `generate-spec.ts` is types only.
  - `browser-storage.ts` builds the privacy page's browser-storage inventory from backend cookies, shell rows and module rows.
  - `generate-shared-rules.ts` runs all of it and also writes a JSON Schema per rule into `shared/rules/schemas/`, so other frontends can validate the YAML without Zod.
- **Module registry**
  - `generate-module-registry.ts` generates `src/modules.ts` from the folders under `src/modules`. It runs behind `npm run gen:module-registry`.
- **Shared plumbing**
  - `generated-file.ts` is the write-or-verify step that every generator ends with.
- **Post-processing**
  - `strip-schema-descriptions.ts` removes `.describe(...)` calls from the orval-generated Zod schemas. It runs as the last step of `gen:api`, so the roughly 1,700 description strings don't ship in the runtime bundle.

Several scripts are kept identical in a paired backend repo (`generated-file.ts`, `generate-error-codes.ts` and `permission-vocabulary-render.ts`, among others). `generate-asyncapi-types.ts` started as one of these but has since diverged.

## How it connects

- **Repository root:** the generators read the root-level `openapi.yaml`, `asyncapi.yaml` and `authorization-keys.generated.yaml`. They write generated files into `src/` and `shared/rules/schemas/`. `generate-module-registry.ts` reads the folders under `src/modules` and writes `src/modules.ts`.
- **Consumers of the output:**
  - `src/infrastructure/http/response-schema-map.ts` and each module's `response-schemas.ts` use the route table.
  - The module-coupling cross-cutting spec uses `OPERATION_MODULES`.
  - The SSE client uses the AsyncAPI schema map.
- **`scripts/`:** this directory is a subfolder of the wider scripts area, and it is invoked through npm scripts such as `gen:module-registry` and `gen:api`.
- **`scripts/lighthouse/`:** a sibling under `scripts/`. The evidence doesn't show any direct code dependency between the two.

## Where to start

- `generated-file.ts`: a short file that shows the write-or-`--check` pattern every generator follows.
- `generate-route-table.ts` or `generate-error-codes.ts`: a typical single-purpose generator that reads `openapi.yaml` and emits TypeScript. After those, look at `shared-rules/rules.ts` if you need to add a shared rule.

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
- `scripts/contracts/permission-vocabulary-render.ts` — The pure half of the permission-vocabulary generator. It parses the shared authorization YAML document, validates it, extracts the closed lists (actions, subjects, rule ids, set names, scopes, step-up tiers, subject-to-action pairs), and renders them as TypeScript source. It does no filesystem access, so tests can exercise it directly. It is a hand-synchronised shared script, kept identical in both repos of the pair and deliberately not in `SHARED_FILES`.
- `scripts/contracts/shared-rules/browser-storage.ts` — Builds the browser-storage inventory (the rows behind the privacy page's table) by merging three sources: the backend's cookies (synced in as `contracts/cookies.yaml`), the shell's own rows, and each module's rows. Rows name a group rather than a position, so modules can't collide on ordering. The file is pure (no filesystem access), so tests can exercise every error path directly.
- `scripts/contracts/shared-rules/generate-spec.ts` — Defines the type shapes of the "spec" that a rules file declares to say how it becomes a committed `as const` TypeScript file. It is read only at generation time, never at runtime. The shapes match the backend's generator, so a rules file written for one side reads the same on the other. Types only; no runtime code.
- `scripts/contracts/shared-rules/render.ts` — The pure half of the shared-rules code generator. It turns a parsed rules document plus a `GenerateSpec` into the text of a generated TypeScript module. It does no filesystem access, so tests can call it directly. Formatting with Prettier happens elsewhere (the output is "before Prettier").
- `scripts/contracts/shared-rules/rules.ts` — Central registry of every frontend-owned rules file under `shared/rules/`. For each file it defines the Zod schema that validates the YAML and a `SHARED_RULES` row saying what generated TypeScript it produces. Adding a rule means adding one schema and one row. The schemas are also exported as JSON Schema (by `generate-shared-rules.ts`) so other frontends can validate the same files without Zod.
- `scripts/contracts/strip-schema-descriptions.ts` — A CLI script that removes every `.describe(...)` call from the orval-generated Zod schemas, editing the target file in place. orval can't suppress OpenAPI descriptions in its Zod output, so about 1,700 description strings would otherwise ship in the runtime bundle. The schemas are only `.safeParse()`d and never read for `.description`. It runs as the last step of `gen:api`, right after orval, so the generated Zod schemas file is always written already stripped.

---
[[target-repo_INDEX|← target-repo index]]
