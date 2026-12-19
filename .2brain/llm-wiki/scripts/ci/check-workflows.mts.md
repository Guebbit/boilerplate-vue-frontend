---
source: scripts/ci/check-workflows.mts
source_sha256: 6f9fd0a2f254c042ed9b56159559e1874032f4d6ed9a179e4df760d409f92de1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:00:31.862778+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/check-workflows.mts

## Purpose
A CI check, run via `npm run check:workflows`, that parses every GitHub workflow and composite action in the repo's `.github` folder with GitHub's own parser (`@actions/workflow-parser`). It catches YAML that is valid but not a valid workflow, such as an expression naming a context that isn't available or a misspelt key. GitHub would otherwise only reject these after the push. The check surfaces them in the commit check instead.

## Key elements
- `GITHUB_DIR`: absolute path to the repo's `.github` folder, resolved relative to the script's own location (two directories up).
- `trace`: a `NoOperationTraceWriter`. The parser requires a trace writer, and this one writes nothing.
- `load(relative)`: reads a file under `.github` and returns `{ name: '.github/<relative>', content }`.
- `actions`: one `actions/<folder>/action.yml` for each entry in `.github/actions`.
- `workflows`: every `.yml` file in `.github/workflows`.
- `problems`: the error messages from `parseAction` (actions) and `parseWorkflow` (workflows), collected via `context.errors.getErrors()`.
- Top-level reporting: logs `Parsed N workflows and M actions.` and sets `process.exitCode = 1` in two cases:
  - No workflows or no actions were found.
  - Any parse errors exist. These are printed to stderr, one per line.

## Relationships
It has no graph neighbors. It depends only on Node built-ins (`node:fs`, `node:path`) and the `@actions/workflow-parser` package, including its `actions/index` entry point. It reads the `.github/actions` and `.github/workflows` directories at runtime.

## Notes
- The file is `.mts`, not `.ts`, because the parser is ES-module only and this repo's `.ts` files run as CommonJS.
- It runs on import as a script (shebang `tsx`). It exports nothing, and the work happens at the top level.
- Every entry in `.github/actions` is assumed to be a folder containing `action.yml`, so a stray file or a folder without one would make `readFileSync` throw.
- Only `.yml` files are picked up in `workflows`. A `.yaml` file would be skipped.
- The empty-input guard means a missing or empty directory fails the check rather than passing silently.
