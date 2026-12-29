---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/contracts/
files: 15
updated: 2026-12-29T05:17:13.644968+00:00
---

# scripts/contracts/

## Purpose

`scripts/contracts/` holds the code generators that turn the repo's contract documents (the bundled `openapi.yaml`, `asyncapi.yaml`, `authorization-keys.generated.yaml`, and the frontend-owned `shared/rules/` YAML files) into typed TypeScript or JSON Schema. Generated output is committed or produced at build time, so the frontend and backend share one source of truth. Most generators support a `--check` mode so CI can detect stale generated files.

## Key parts

- **Shared write-or-verify helper**
  - `generated-file.ts`: the last step of each contract generator. It writes the expected text to disk, or under `--check` compares it with what is on disk.
- **OpenAPI-derived generators** (all read `openapi.yaml`)
  - `generate-error-codes.ts`: emits the `ERROR_CODES` object and `ErrorCode` union from `x-error-codes`.
  - `generate-operation-modules.ts`: emits `OPERATION_MODULES`, which maps each `@api` function to its owning backend module, using `x-module` stamps.
  - `generate-route-table.ts`: emits the response-schema route table (method, URL regex, schema export names, owner) plus a smaller runtime-hints file. It deliberately does not import `@api/schemas`.
  - `generate-upload-types.ts`: emits the accepted upload media types.
  - `strip-schema-descriptions.ts`: removes `.describe(...)` calls from the orval-generated Zod schemas in place, as the last step of `gen:api`. This keeps about 1,700 description strings out of the runtime bundle.
- **Realtime contract**
  - `generate-asyncapi-types.ts`: reads `asyncapi.yaml` and emits payload interfaces, channel constants and unions, SSE event maps, and a map of SSE payload JSON Schemas with `$ref`s inlined. The SSE client passes that map to Zod's `fromJSONSchema` to validate frames at runtime.
- **Permission vocabulary**
  - `generate-permission-vocabulary.ts`: the CLI that reads `authorization-keys.generated.yaml` and writes the module.
  - `permission-vocabulary-render.ts`: the pure half. It validates the closed lists and renders the module, with no filesystem access.
- **Shared rules** (`shared-rules/` plus `generate-shared-rules.ts`)
  - `shared-rules/rules.ts`: the `SHARED_RULES` registry. Each row holds a Zod schema for one YAML file, an optional merge step, and a spec for its generated constants.
  - `shared-rules/generate-spec.ts`: types only. It defines the `GenerateSpec` shapes and matches the backend's generator.
  - `shared-rules/render.ts`: the pure renderer from a parsed document plus a spec to TypeScript text (before Prettier).
  - `shared-rules/browser-storage.ts`: a pure merge of backend cookies, shell rows and per-module rows into the browser-storage inventory.
  - `generate-shared-rules.ts`: the driver. It writes a JSON Schema per rule into `shared/rules/schemas/` and a gitignored `as const` TypeScript file. It supports `--check`.
- **Module registry**
  - `generate-module-registry.ts`: behind `npm run gen:module-registry`. It generates `src/modules.ts` from the folders under `src/modules`, and `--check` reports drift.

## How it connects

The generators read contract files at the repo root and write generated TypeScript that the app, specs and other scripts import. The module-coupling spec, for example, reads `OPERATION_MODULES`, and the SSE client uses the AsyncAPI schema map. Several scripts (`generated-file.ts`, `generate-error-codes.ts`, `permission-vocabulary-render.ts`, and parts of the AsyncAPI and shared-rules generators) are kept identical or in step with copies in the paired backend repo. The backend also keeps its own upload-types script. The module sits under the broader `scripts/` tooling directory. The provided dependency graph also links it to `scripts/lighthouse/`, but the evidence does not describe any concrete relationship.

## Where to start

- `generated-file.ts`: it is short, and every generator ends by calling it, so it explains the write versus `--check` behavior.
- `generate-route-table.ts` or `shared-rules/rules.ts`: the first shows a typical OpenAPI-to-TypeScript generator. The second is the registry you edit when adding a shared rule.

## Connected modules
```mermaid
flowchart LR
    m_scripts_contracts["scripts/contracts/"]
    m_scripts["scripts/<br/>9 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_contracts --- m_scripts
    m_scripts_contracts --- m_scripts_lighthouse
    style m_scripts_contracts stroke-width:3px
```

[[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]]

## Files
- `scripts/contracts/generate-asyncapi-types.ts` — A `tsx` script that generates the TypeScript realtime contract types from the bundled `asyncapi.yaml` (the public subset of the contract in this repo). It emits payload interfaces, message aliases, per-namespace channel constants and unions, SSE event name/payload maps, and a map of each SSE payload's JSON Schema with every `$ref` inlined. The SSE client passes that map to Zod's `fromJSONSchema` to validate frames at runtime. It started as a byte-identical shared script with the backend repo's copy, but the two have diverged (see Notes).
- `scripts/contracts/generate-error-codes.ts` — A CLI script that generates a TypeScript file from the `x-error-codes` section of the bundled `openapi.yaml`. The output is a typed constants object (`ERROR_CODES`) plus a derived `ErrorCode` union type. It lets call sites write `ERROR_CODES.CART_EMPTY` instead of retyping strings, so the compiler catches typos and removed codes. The script is shared and byte-identical across a pair of repos, and both read the same `openapi.yaml`.
- `scripts/contracts/generate-module-registry.ts` — A small executable script (`#!/usr/bin/env tsx`) behind `npm run gen:module-registry`. It generates `src/modules.ts` from the folders under `src/modules`, so the registry file doesn't have to be maintained by hand. With `--check`, it reports drift instead of writing.
- `scripts/contracts/generate-operation-modules.ts` — A `tsx` script that reads the bundled `openapi.yaml` at the repo root and emits a generated TypeScript file exporting `OPERATION_MODULES`. This is a map from each generated `@api` function name to the backend module that owns the operation, derived from the `x-module` stamps in the contract. It exists because the contract does not otherwise say which module owns an operation. The module-coupling cross-cutting spec reads the map to compare an import against `dependsOn`.
- `scripts/contracts/generate-permission-vocabulary.ts` — A small `tsx` CLI script that generates the permission vocabulary module from `authorization-keys.generated.yaml`. The output covers actions, subjects, rule ids, set names, scopes, step-up tiers and the subject-to-actions pair map. Each is emitted as a runtime array plus its union type. It exists so the backend and frontend share one generated vocabulary derived from the same YAML document.
- `scripts/contracts/generate-route-table.ts` — A `tsx` script that reads the bundled `openapi.yaml` and generates the response-schema route table. It writes one row per operation with an `operationId`. Each row holds the HTTP method, an anchored URL regex, the `@api/schemas` export names for the response and JSON-body schemas, and the `x-module` owner. It also writes a smaller companion file of runtime hints. The table deliberately does not import `@api/schemas`, so specs and scripts can read it without loading the large zod file. `schemaName` stays a plain string, and `response-schema-map.ts` resolves it later.
- `scripts/contracts/generate-shared-rules.ts` — A `tsx` script that regenerates everything derived from the frontend-owned shared rules YAML files in one step. For each rule in the registry it writes a JSON Schema (from the rule's Zod schema) into `shared/rules/schemas/`, so another frontend can validate the same YAML without Zod. It also writes a gitignored `as const` TypeScript file that the code imports. With `--check`, it writes nothing and fails on stale files.
- `scripts/contracts/generate-upload-types.ts` — A standalone `tsx` script that reads the bundled `openapi.yaml` at the repo root and generates a TypeScript file listing the accepted upload media types. The contract is the single place the list is written. The backend's `fileFilter` and the frontend's file picker both consume the generated output. The backend keeps its own copy of this script, which writes to `<paired-backend>/api.generated/upload-types.ts` from the same `openapi.yaml`.
- `scripts/contracts/generated-file.ts` — Provides the shared "write-or-verify" step that every contract generator ends with. A generator hands it the expected file text. Normally the file is written to disk. Under `--check` the text is compared with what is on disk, so CI can detect stale generated files. The header marks it as a shared script, byte-identical in both repos of the pair.
- `scripts/contracts/permission-vocabulary-render.ts` — This is the pure half of the permission-vocabulary generator. It reads the closed lists (actions, subjects, rule ids, sets, scopes, step-up tiers) out of the shared authorization YAML document, validates them, and renders the TypeScript module that carries them. It does no filesystem access, so a test can exercise it directly. It is a shared script that is kept identical by hand in both repos of the pair. It is deliberately not listed in `SHARED_FILES`.
- `scripts/contracts/shared-rules/browser-storage.ts` — Builds the browser-storage inventory (the rows behind the privacy page's table) by merging three sources: the backend's cookies (synced in as `contracts/cookies.yaml`), the shell's own rows, and each module's rows. Rows name a group rather than a position, so modules can't collide on ordering. The file is pure (no filesystem access), so tests can exercise every error path directly.
- `scripts/contracts/shared-rules/generate-spec.ts` — Defines the type shapes of the "spec" that a rules file declares to say how it becomes a committed `as const` TypeScript file. It is read only at generation time, never at runtime. The shapes match the backend's generator, so a rules file written for one side reads the same on the other. Types only; no runtime code.
- `scripts/contracts/shared-rules/render.ts` — The pure half of the shared-rules code generator. It turns a parsed rules document plus a `GenerateSpec` into the text of a generated TypeScript module. It does no filesystem access, so tests can call it directly. Formatting with Prettier happens elsewhere (the output is "before Prettier").
- `scripts/contracts/shared-rules/rules.ts` — Single registry of every frontend-owned rules file under `shared/rules/`. For each file it defines the Zod schema that validates the YAML, an optional step that merges in other sources, and a spec for the TypeScript constants generated from it. Adding a rule means adding one schema and one row in `SHARED_RULES`. `generate-shared-rules.ts` also exports each schema as JSON Schema so other frontends can validate the same files without Zod.
- `scripts/contracts/strip-schema-descriptions.ts` — A CLI script that removes every `.describe(...)` call from the orval-generated Zod schemas, editing the target file in place. orval can't suppress OpenAPI descriptions in its Zod output, so about 1,700 description strings would otherwise ship in the runtime bundle. The schemas are only `.safeParse()`d and never read for `.description`. It runs as the last step of `gen:api`, right after orval, so the generated Zod schemas file is always written already stripped.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
