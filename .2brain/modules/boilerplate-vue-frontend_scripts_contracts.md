---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/contracts/
files: 15
updated: 2026-12-29T06:21:58.703251+00:00
---

# scripts/contracts/

## Purpose

`scripts/contracts/` holds the code generators that turn the API and realtime contracts (`openapi.yaml`, `asyncapi.yaml`, authorization and shared-rules YAML) into committed or gitignored TypeScript the frontend imports. The contract is the single place each list or map is written, so generated code can't drift from it. Several scripts are shared byte-for-byte with the backend repo, and `generate-asyncapi-types.ts` is a frontend variant of a shared generator.

## Key parts

- **OpenAPI-derived generators**
  - `generate-route-table.ts` writes one row per operation, with method, anchored URL regex, response and request schema names, and `x-module` owner. It also writes `route-hints.ts`. It deliberately avoids importing the large `@api/schemas`.
  - `generate-operation-modules.ts` maps each `@api` function name to its owning backend module, using `x-module` stamps.
  - `generate-error-codes.ts` reads `x-error-codes` and emits the `ERROR_CODES` object and `ErrorCode` union.
  - `generate-upload-types.ts` emits the accepted upload media types.
  - `strip-schema-descriptions.ts` rewrites orval's Zod output in place to remove `.describe(...)` calls, which keeps about 1,700 strings out of the runtime bundle.
- **Realtime contract:** `generate-asyncapi-types.ts` reads `asyncapi.yaml` and writes realtime types to `--out`. This copy also emits an inlined JSON Schema map of SSE payloads for runtime frame validation.
- **Permission vocabulary:** `generate-permission-vocabulary.ts` is the CLI. `permission-vocabulary-render.ts` is the pure parse-and-render half, with no filesystem access, so tests can call it directly.
- **Shared rules** (`generate-shared-rules.ts` and `shared-rules/`)
  - `rules.ts` defines a Zod schema per frontend-owned rules file, plus the `SHARED_RULES` registry.
  - `render.ts` is the pure renderer that turns a parsed document and a spec into `.generated.ts` text.
  - `generate-spec.ts` holds the spec types only.
  - `browser-storage.ts` merges backend cookies, shell rows and module rows into the privacy-page inventory.
  - The CLI writes a committed JSON Schema and a gitignored `as const` TypeScript file per rule.
- **Module registry:** `generate-module-registry.ts` backs `npm run gen:module-registry` and generates `src/modules.ts` from the folders under `src/modules`.
- **Shared plumbing:** `generated-file.ts` is the write-or-verify tail every generator ends with. Under `--check` it compares against what is on disk and fails on a difference instead of writing.

## How it connects

- The scripts run as `tsx` CLIs from the parent `scripts/` tooling area. Most take `--out` or write to fixed paths, and several support `--check` for drift detection.
- Nothing in the provided evidence ties this module to `scripts/lighthouse/`. It is a sibling script area, and the evidence shows no relationship.
- Outputs are consumed elsewhere in the repo. The SSE client uses the SSE schema map. The module-coupling spec reads the operation-to-module map. The file picker and backend `fileFilter` use the upload types. `response-schema-map.ts` resolves the route table's `schemaName` strings.

## Where to start

- `generated-file.ts`: the small shared write-or-check mechanism every generator uses.
- `generate-route-table.ts`: a representative OpenAPI-driven generator.
- For the shared-rules pipeline, read `shared-rules/rules.ts`, where a new rule means one schema and one registry row.

## Connected modules
```mermaid
flowchart LR
    m_scripts_contracts["scripts/contracts/"]
    m_scripts["scripts/<br/>26 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_contracts --- m_scripts
    m_scripts_contracts --- m_scripts_lighthouse
    style m_scripts_contracts stroke-width:3px
```

[[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]]

## Files
- `scripts/contracts/generate-asyncapi-types.ts` — A CLI script that reads the bundled root contract `asyncapi.yaml` and generates the TypeScript realtime contract types into the path given by the required `--out` argument. It is the frontend copy of a generator shared with the backend repo. This copy also emits an inlined-JSON-Schema map of SSE payloads, which the SSE client uses for runtime frame validation. The backend copy emits queue-payload Zod validators instead.
- `scripts/contracts/generate-error-codes.ts` — A `tsx` script that reads the `x-error-codes` extension from the bundled `openapi.yaml` and generates a TypeScript file (written to the path given by `--out`). The generated file holds an `ERROR_CODES` constants object and an `ErrorCode` union type. Call sites can write `ERROR_CODES.CART_EMPTY` instead of retyping the string, and the compiler catches typos and removed codes. The script is shared, byte-identical, between a pair of repos (backend and frontend). Both read the same `openapi.yaml`.
- `scripts/contracts/generate-module-registry.ts` — A small `tsx` CLI script behind `npm run gen:module-registry`. It generates `src/modules.ts` from the folders under `src/modules`. With `--check`, it reports drift between the committed file and what would be generated, instead of writing.
- `scripts/contracts/generate-operation-modules.ts` — A tsx script that reads the bundled `openapi.yaml` at the repo root and writes a generated TypeScript file mapping each `@api` function name to the backend module that owns its operation. The owner comes from the contract's `x-module` stamps. The map is kept in sync with the contract, not hand-written. The module-coupling cross-cutting spec reads it to compare an import against `dependsOn`.
- `scripts/contracts/generate-permission-vocabulary.ts` — A small CLI script (run with `tsx`) that generates the permission vocabulary module from `authorization-keys.generated.yaml`. The output covers actions, subjects, rule ids, set names, scopes, step-up tiers and the subject-to-actions pair map. Each is emitted as a runtime array plus its union type. The same script text is used in both the backend and frontend repos, so both produce a `permission-vocabulary` module from the same YAML document.
- `scripts/contracts/generate-route-table.ts` — A `tsx` script that reads the bundled `openapi.yaml` at the repo root and generates a route table of one row per operation that has an `operationId`. Each row holds the HTTP method, an anchored URL regex, the response-schema export name, the JSON request-body schema name, and the `x-module` owner. A second file, `route-hints.ts`, is generated beside the table. The table deliberately does not import `@api/schemas` (about 350 KB of zod), so specs and scripts can read it cheaply. `schemaName` stays a plain string, and `response-schema-map.ts` resolves it later.
- `scripts/contracts/generate-shared-rules.ts` — A `tsx` script that regenerates everything derived from the frontend-owned shared rules (YAML) files in one step. For each rule in the `SHARED_RULES` registry it writes a committed JSON Schema (converted from the rule's Zod schema) and a gitignored `as const` TypeScript file that the code imports. With `--check` it writes nothing and exits 1 if a file is stale. The JSON Schemas let another frontend validate the same YAML without Zod.
- `scripts/contracts/generate-upload-types.ts` — A `tsx` script that reads the bundled `openapi.yaml` at the repo root and generates a TypeScript file listing the accepted upload media types. The types come from `encoding.imageUpload.contentType` on multipart `imageUpload` parts, which the bundler stamps from the root's `x-image-upload-types`. The backend's `fileFilter` and the frontend's file picker both consume the output, so the contract is the single place the list is written.
- `scripts/contracts/generated-file.ts` — Provides the shared "write-or-verify" tail that every contract generator ends with. A generator hands it the expected file text. Normally it writes that text to disk. Under `--check` it only compares the text with what is on disk and fails if they differ. The file is marked as a shared script, byte-identical in both repos of the pair.
- `scripts/contracts/permission-vocabulary-render.ts` — The pure half of the permission-vocabulary generator. It parses the shared authorization YAML document (`contracts/authorization-keys.generated.yaml`) into closed lists of actions, subjects, rule ids, set names, scopes and step-up tiers. It then renders those lists as a generated TypeScript module. It does no filesystem access, so tests can exercise it directly. It is a hand-synced shared script, identical in both repos of the pair, and deliberately not in `SHARED_FILES`.
- `scripts/contracts/shared-rules/browser-storage.ts` — Builds the browser-storage inventory, the list behind the privacy page's table, by merging three sources: the backend's cookies (synced in as `contracts/cookies.yaml`), the shell's own rows and each module's own rows. It is pure, with no filesystem access, so tests can exercise every error case directly. Its output is what the generated file is written from.
- `scripts/contracts/shared-rules/generate-spec.ts` — Defines the type shapes of the "spec" a rules file declares to describe how it becomes a committed `as const` TypeScript file. It is read at generation time only, never at runtime. The shapes match the backend's generator, so a rules file written for one side reads the same on the other. Types only; no runtime code.
- `scripts/contracts/shared-rules/render.ts` — The pure half of the shared-rules code generator. It turns a parsed rules document (from YAML) and a `GenerateSpec` into the text of a `.generated.ts` module. It does no filesystem work, so tests can call it directly. The output is the text before Prettier runs.
- `scripts/contracts/shared-rules/rules.ts` — Defines the Zod schema for every frontend-owned rules file under `shared/rules/`, plus a registry (`SHARED_RULES`) saying what each file generates. Adding a rule means adding one schema and one row to that registry. The schemas are also exported as JSON Schema by `generate-shared-rules.ts`, so other frontends can validate the same files without Zod.
- `scripts/contracts/strip-schema-descriptions.ts` — A standalone `tsx` script that removes every generated `.describe(...)` call from the Zod schemas that orval emits, rewriting the target file in place. orval offers no option to suppress OpenAPI descriptions in its Zod output, and `override.zod.params` can only append validators, not filter ones already emitted. The ~1,700 description strings would otherwise end up in the runtime bundle, even though the schemas are only `.safeParse()`d and never read for `.description`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
