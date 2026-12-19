---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/contracts/
files: 15
updated: 2026-12-14T12:51:44.854858+00:00
---

# scripts/contracts/

## Purpose

`scripts/contracts/` holds the code generators that turn the repo's contract documents into committed or generated TypeScript. The sources are the bundled `openapi.yaml`, the bundled `asyncapi.yaml`, the authorization YAML and the frontend-owned shared rules. The goal is that error codes, routes, permissions, upload types and module ownership are written once in a contract and checked by the compiler, not retyped by hand. Several of these scripts are shared, byte-identical or hand-synced, with the backend repo.

## Key parts

- **OpenAPI-derived generators**
  - `generate-error-codes.ts` reads `x-error-codes` and emits an `ERROR_CODES` object and an `ErrorCode` union.
  - `generate-route-table.ts` emits the response-schema route table: one row per `operationId` with method, URL regex, schema export names, `x-module` owner and a `noRefresh` flag. It also emits `REDIRECT_QUERY_ENUMS`. It never imports `@api/schemas`.
  - `generate-operation-modules.ts` maps each `@api` function name to its owning backend module, using `x-module` stamps.
  - `generate-upload-types.ts` lists the accepted upload media types, taken from the multipart `imageUpload` encoding.
- **AsyncAPI**
  - `generate-asyncapi-types.ts` emits the realtime contract types into the path given by `--out`. This frontend copy also emits an inlined-JSON-Schema map of SSE payloads, which the SSE client uses for runtime frame validation.
- **Permission vocabulary**
  - `generate-permission-vocabulary.ts` is the CLI. `permission-vocabulary-render.ts` is the pure parse-and-render half, with no filesystem access. It builds arrays and union types for actions, subjects, rule ids, set names, scopes and step-up tiers from `authorization-keys.generated.yaml`.
- **Shared rules** (`generate-shared-rules.ts` and `shared-rules/`)
  - `shared-rules/rules.ts` defines the Zod schema for each rules file and the `SHARED_RULES` registry.
  - `shared-rules/generate-spec.ts` holds the spec types and `shared-rules/render.ts` renders the TypeScript text. Both are pure.
  - `shared-rules/browser-storage.ts` merges backend cookies, shell rows and module rows into the browser-storage inventory.
  - `generate-shared-rules.ts` writes a committed JSON Schema and a gitignored `as const` TypeScript file for each rule.
- **Module registry**
  - `generate-module-registry.ts` generates `src/modules.ts` from the folders under `src/modules`. It runs through `npm run gen:module-registry`.
- **Shared plumbing and post-processing**
  - `generated-file.ts` is the write-or-verify tail that every generator ends with. Under `--check` it fails if the file on disk differs from the expected text.
  - `strip-schema-descriptions.ts` rewrites orval's Zod output in place to remove the `.describe(...)` calls, which keeps about 1,700 description strings out of the runtime bundle.

## How it connects

- **Repository root:** the generators read the root contracts `openapi.yaml` and `asyncapi.yaml`, and the YAML under `contracts/` and `shared/rules/`. They write into `src/`. `generate-module-registry.ts` reads `src/modules`.
- **`scripts/`:** this directory sits under the wider scripts area, and its scripts run with `tsx` or through `npm run` commands such as `gen:module-registry`.
- **`scripts/lighthouse/`:** the graph lists it as a neighbour. The page's source material shows no direct code relationship, so treat the two as siblings.
- **Backend repo:** `generate-error-codes.ts`, `generated-file.ts`, `generate-permission-vocabulary.ts` and `permission-vocabulary-render.ts` are shared with the backend, and `generate-asyncapi-types.ts` is the frontend variant of a shared generator. Both repos read the same `openapi.yaml`.
- **Consumers:** the SSE client uses the generated SSE schema map. `src/infrastructure/http/response-schema-map.ts` and each module's `response-schemas.ts` use the route table. The module-coupling spec reads the operation-to-module map.

## Where to start

- `generated-file.ts`: every generator ends with it, and it defines the write versus `--check` behavior.
- `generate-error-codes.ts` or `generate-route-table.ts`: a typical OpenAPI-to-TypeScript generator. For the shared-rules pipeline, read `shared-rules/rules.ts` first.

## Connected modules
```mermaid
flowchart LR
    m_scripts_contracts["scripts/contracts/"]
    m_scripts["scripts/<br/>25 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_contracts --- m_scripts
    m_scripts_contracts --- m_scripts_lighthouse
    style m_scripts_contracts stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]]

## Files
- `scripts/contracts/generate-asyncapi-types.ts` — A CLI script that reads the bundled root contract `asyncapi.yaml` and generates the TypeScript realtime contract types into the path given by the required `--out` argument. It is the frontend copy of a generator shared with the backend repo. This copy also emits an inlined-JSON-Schema map of SSE payloads, which the SSE client uses for runtime frame validation. The backend copy emits queue-payload Zod validators instead.
- `scripts/contracts/generate-error-codes.ts` — A `tsx` script that reads the `x-error-codes` extension from the bundled `openapi.yaml` and generates a TypeScript file (written to the path given by `--out`). The generated file holds an `ERROR_CODES` constants object and an `ErrorCode` union type. Call sites can write `ERROR_CODES.CART_EMPTY` instead of retyping the string, and the compiler catches typos and removed codes. The script is shared, byte-identical, between a pair of repos (backend and frontend). Both read the same `openapi.yaml`.
- `scripts/contracts/generate-module-registry.ts` — A small `tsx` CLI script behind `npm run gen:module-registry`. It generates `src/modules.ts` from the folders under `src/modules`. With `--check`, it reports drift between the committed file and what would be generated, instead of writing.
- `scripts/contracts/generate-operation-modules.ts` — A tsx script that reads the bundled `openapi.yaml` at the repo root and writes a generated TypeScript file mapping each `@api` function name to the backend module that owns its operation. The owner comes from the contract's `x-module` stamps. The map is kept in sync with the contract, not hand-written. The module-coupling cross-cutting spec reads it to compare an import against `dependsOn`.
- `scripts/contracts/generate-permission-vocabulary.ts` — A small CLI script (run with `tsx`) that generates the permission vocabulary module from `authorization-keys.generated.yaml`. The output covers actions, subjects, rule ids, set names, scopes, step-up tiers and the subject-to-actions pair map. Each is emitted as a runtime array plus its union type. The same script text is used in both the backend and frontend repos, so both produce a `permission-vocabulary` module from the same YAML document.
- `scripts/contracts/generate-route-table.ts` — A `tsx` script that reads `openapi.yaml` and emits a TypeScript file containing the response-schema route table: one row per operation with an `operationId`. Each row gives the HTTP method, an anchored URL regex, the `@api/schemas` export names for the response and JSON-request bodies, the `x-module` owner, and a `noRefresh` flag. It also emits a `REDIRECT_QUERY_ENUMS` map. According to the file's header, the table is used by `src/infrastructure/http/response-schema-map.ts` and by each module's own `response-schemas.ts`. It never imports `@api/schemas`. `schemaName` stays a bare string so the table can load before the large zod chunk does.
- `scripts/contracts/generate-shared-rules.ts` — A `tsx` script that regenerates everything derived from the frontend-owned shared rules (YAML) files in one step. For each rule in the `SHARED_RULES` registry it writes a committed JSON Schema (converted from the rule's Zod schema) and a gitignored `as const` TypeScript file that the code imports. With `--check` it writes nothing and exits 1 if a file is stale. The JSON Schemas let another frontend validate the same YAML without Zod.
- `scripts/contracts/generate-upload-types.ts` — A `tsx` script that reads the bundled `openapi.yaml` at the repo root and generates a TypeScript file listing the accepted upload media types. The types come from `encoding.imageUpload.contentType` on multipart `imageUpload` parts, which the bundler stamps from the root's `x-image-upload-types`. The backend's `fileFilter` and the frontend's file picker both consume the output, so the contract is the single place the list is written.
- `scripts/contracts/generated-file.ts` — Provides the shared "write-or-verify" tail that every contract generator ends with. A generator hands it the expected file text. Normally it writes that text to disk. Under `--check` it only compares the text with what is on disk and fails if they differ. The file is marked as a shared script, byte-identical in both repos of the pair.
- `scripts/contracts/permission-vocabulary-render.ts` — The pure half of the permission-vocabulary generator. It parses the shared authorization YAML document (`contracts/authorization-keys.generated.yaml`) into closed lists of actions, subjects, rule ids, set names, scopes and step-up tiers. It then renders those lists as a generated TypeScript module. It does no filesystem access, so tests can exercise it directly. It is a hand-synced shared script, identical in both repos of the pair, and deliberately not in `SHARED_FILES`.
- `scripts/contracts/shared-rules/browser-storage.ts` — Builds the browser-storage inventory, the list behind the privacy page's table, by merging three sources: the backend's cookies (synced in as `contracts/cookies.yaml`), the shell's own rows and each module's own rows. It is pure, with no filesystem access, so tests can exercise every error case directly. Its output is what the generated file is written from.
- `scripts/contracts/shared-rules/generate-spec.ts` — Defines the type shapes of the "spec" a rules file declares to describe how it becomes a committed `as const` TypeScript file. It is read at generation time only, never at runtime. The shapes match the backend's generator, so a rules file written for one side reads the same on the other. Types only; no runtime code.
- `scripts/contracts/shared-rules/render.ts` — The pure half of the shared-rules code generator. It turns a parsed rules document plus a `GenerateSpec` into the text of a generated TypeScript module. It does no filesystem access, so tests can call it directly. The output is raw text, before Prettier.
- `scripts/contracts/shared-rules/rules.ts` — Defines the Zod schema for every frontend-owned rules file under `shared/rules/`, plus a registry (`SHARED_RULES`) saying what each file generates. Adding a rule means adding one schema and one row to that registry. The schemas are also exported as JSON Schema by `generate-shared-rules.ts`, so other frontends can validate the same files without Zod.
- `scripts/contracts/strip-schema-descriptions.ts` — A standalone `tsx` script that removes every generated `.describe(...)` call from the Zod schemas that orval emits, rewriting the target file in place. orval offers no option to suppress OpenAPI descriptions in its Zod output, and `override.zod.params` can only append validators, not filter ones already emitted. The ~1,700 description strings would otherwise end up in the runtime bundle, even though the schemas are only `.safeParse()`d and never read for `.description`.

---
[[target-repo_INDEX|← target-repo index]]
