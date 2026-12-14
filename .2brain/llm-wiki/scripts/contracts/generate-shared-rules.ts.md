---
source: scripts/contracts/generate-shared-rules.ts
source_sha256: 556045fe4d765573e2ecffcfa61495a61a3d8ac78fb1e19a6868b19db120edfe
context_sha256: 21fad2724fa043a5da18aea09a17b84ffef1c567ff540bef343f9e441a69b0de
generated_at: 2026-12-14T07:43:03.830678+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-shared-rules.ts

## Purpose
A `tsx` script that regenerates everything derived from the frontend-owned shared rules YAML files in one step. For each rule in the registry it writes a JSON Schema (from the rule's Zod schema) into `shared/rules/schemas/`, so another frontend can validate the same YAML without Zod. It also writes a gitignored `as const` TypeScript file that the code imports. With `--check`, it writes nothing and fails on stale files.

## Key elements
- `ROOT`: the repo root, resolved from `import.meta.url` because the script runs as ESM.
- `FIX_COMMAND`: `npm run gen:shared-rules`, the command named in a `--check` failure.
- `readRules(relative, schema)`: reads a repo-relative YAML file, parses it with `yaml`, and validates it with the Zod schema. Syntax errors throw and name the line.
- `modulesWith(file)`: lists the `src/modules/*` folders that contain `file`, sorted alphabetically.
- `documentOf(rule)`: returns the rule's data. It uses `rule.derive(readRules, modulesWith)` if present, otherwise it reads `rule.source` with `rule.schema`.
- `formatted(file, content)`: formats text with Prettier, using the resolved `.prettierrc`/`.editorconfig` config and the file path to pick the parser, so `prettier:check` accepts the output.
- `writeRule(name, rule)`: builds the JSON Schema text with `z.toJSONSchema`, renders the TypeScript with `renderGenerated`, formats both, and passes each to `writeOrCheck`.
- Top-level call: runs `writeRule` for every entry in `SHARED_RULES` in parallel, and routes any rejection to `failScript`.

## Relationships
- `./generated-file`: provides `writeOrCheck(file, content, source, fixCommand)`, which does the write or the staleness check for both outputs.
- `./shared-rules/render`: provides `renderGenerated`, which produces the generated TypeScript text.
- `./shared-rules/rules`: provides the `SHARED_RULES` registry and the `SharedRule`, `LoadRules` and `ModulesWith` types. Each entry supplies `schema`, `source`, `inputs`, `derive` and the output path for the generated TypeScript.
- `../fail-script`: `failScript` handles any error from the run.

## Notes
- Only the committed JSON Schemas can go stale. The generated TypeScript files are rebuilt on install, so `--check` is effectively about the schemas.
- The backend runs the same renderer over its own `shared/rules/`. The two sides never read each other's files except the synced ones.
- The `sources` string passed to `writeOrCheck` for the TypeScript output is `rule.inputs` joined with ` + `. The schema output uses `rule.source` instead.
- The `--check` flag is not parsed in this file. It is presumably handled inside `writeOrCheck`.
- See `docs/understand/shared-rules.md` for background.
