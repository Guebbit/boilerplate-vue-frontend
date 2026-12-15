---
source: scripts/contracts/generate-shared-rules.ts
source_sha256: 556045fe4d765573e2ecffcfa61495a61a3d8ac78fb1e19a6868b19db120edfe
context_sha256: 21fad2724fa043a5da18aea09a17b84ffef1c567ff540bef343f9e441a69b0de
generated_at: 2026-12-14T09:30:48.740250+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-shared-rules.ts

## Purpose
A `tsx` script that regenerates everything derived from the frontend-owned shared rules (YAML) files in one step. For each rule in the `SHARED_RULES` registry it writes a committed JSON Schema (converted from the rule's Zod schema) and a gitignored `as const` TypeScript file that the code imports. With `--check` it writes nothing and exits 1 if a file is stale. The JSON Schemas let another frontend validate the same YAML without Zod.

## Key elements
- `ROOT`: the repo root, computed from `import.meta.url` because the script runs as ESM.
- `FIX_COMMAND`: `npm run gen:shared-rules`, the command named in a `--check` failure.
- `readRules` (a `LoadRules`): reads a repo-relative YAML file, parses it with `yaml`, and validates it with the given Zod schema. Syntax errors throw.
- `modulesWith` (a `ModulesWith`): lists the folders under `src/modules` that contain a given file, sorted alphabetically.
- `documentOf(rule)`: returns the validated data for a rule. It uses `rule.derive(readRules, modulesWith)` if the rule defines one, and otherwise reads `rule.source` with `rule.schema`.
- `formatted(file, content)`: formats text with Prettier, using the config resolved for that path (including `.editorconfig`), so `prettier:check` accepts the output unchanged.
- `writeRule(name, rule)`:
  - Builds `shared/rules/schemas/<name>.generated.schema.json` from `z.toJSONSchema(rule.schema)`.
  - Builds the generated TypeScript file at the rule's configured output path via `renderGenerated`.
  - Formats both and passes them to `writeOrCheck`.
- The module's last statement runs `writeRule` for every `SHARED_RULES` entry in parallel and routes failures to `failScript`.

## Relationships
- `./generated-file`: provides `writeOrCheck(file, content, source, FIX_COMMAND)`, which does the write-or-compare for both outputs.
- `./shared-rules/render`: `renderGenerated` produces the TypeScript text from the rule's sources, its generate settings and the document.
- `./shared-rules/rules`: supplies the `SHARED_RULES` registry and the `LoadRules`, `ModulesWith` and `SharedRule` types.
- `../fail-script`: `failScript` is the `.catch` handler for the whole run.

## Notes
- Only the committed JSON Schemas can go stale. The generated TypeScript files are rebuilt on install, so they are never stale in practice.
- The backend runs the same renderer over its own `shared/rules/`. The two sides never read each other's files except the synced ones.
- Additional docs: `docs/understand/shared-rules.md`.
