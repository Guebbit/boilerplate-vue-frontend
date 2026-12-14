---
source: scripts/contracts/generate-operation-modules.ts
source_sha256: 7604006276243acc43a2ac9f8cb03a89a48e5892f743426fd2c641009ccb6801
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-14T07:42:27.111053+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-operation-modules.ts

## Purpose
A `tsx` script that reads the bundled `openapi.yaml` at the repo root and emits a generated TypeScript file exporting `OPERATION_MODULES`. This is a map from each generated `@api` function name to the backend module that owns the operation, derived from the `x-module` stamps in the contract. It exists because the contract does not otherwise say which module owns an operation. The module-coupling cross-cutting spec reads the map to compare an import against `dependsOn`.

## Key elements
- `ROOT`, `INPUT`: the repo root, resolved from `import.meta.url` because the script runs as ESM, and the path to `openapi.yaml`.
- `OUTPUT`: the absolute output path, taken from the `--out` flag via `requiredPath('out', ROOT)`.
- `OPERATION_METHODS`: the HTTP methods checked on each path item (get, put, post, patch, delete, head, options, trace).
- `isOperation`: a type guard that accepts any non-null object.
- `functionNames(operationId, operation)`: returns the generated function names for one operation. An operation whose `requestBody.content` has more than one content type yields `[operationId, `${operationId}WithMultipart`]`. Otherwise it yields `[operationId]`.
- Top-level script body:
  1. Parse the YAML with `yaml`'s `parse`.
  2. Walk every operation of every path.
  3. Skip operations lacking `operationId` or `x-module`.
  4. Collect `[name, module]` pairs.
  5. Sort them with `localeCompare`.
  6. Write the file with `writeFileSync`.
  7. Log `✓ Generated <path>`.

## Relationships
- `scripts/cli.ts`: supplies `requiredPath`, which resolves the required `--out` argument to an absolute path.
- Its output is consumed by the module-coupling cross-cutting spec.
- The generated header names `npm run gen:api` as the regeneration command.

## Notes
- Paths or operations with no `x-module` (the system endpoints declared directly in the root document) contribute no entry.
- The multipart-split rule is duplicated by hand from `contentTypeOperationNames` in `orval.config.ts`, so generated names match orval's `mode: 'single'` output. If that rule changes, this file must be updated by hand. The module-coupling spec fails loudly on any mismatch in either direction.
- Executing the script performs the work immediately, including reading `--out`, because everything runs at module top level with no exported functions.
- The output is a single `export const OPERATION_MODULES: Record<string, string>` with JSON-quoted keys and values, under a "DO NOT EDIT" header.
