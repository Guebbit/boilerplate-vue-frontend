---
source: scripts/ci/check-workflows.mts
source_sha256: cf7cf4578ca3f2878dfcd35a7ef73bdb4ea281d8a0fe9e2f289c3f520f02ebd3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:24:34.064671+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/check-workflows.mts

## Purpose
A CI check, run with `npm run check:workflows`, that parses every GitHub workflow and composite action with GitHub's own parser (`@actions/workflow-parser`). It also enforces one Dependabot rule that no parser or schema covers. YAML can be valid but still not a valid workflow, for example an expression that names a context the place doesn't have, or a misspelt key. GitHub only reports that after the push, so this script fails it in the commit check instead.

## Key elements
- `GITHUB_DIR`: the `.github` folder to scan. It is the first CLI argument if given (the test passes its own), otherwise the repository's `.github` folder, located relative to the script.
- `trace`: a `NoOperationTraceWriter`, because the parser requires a trace writer and this script doesn't want its output.
- `load(relative)`: reads a file under `.github` and returns `{ name, content }`, where `name` is the repo-relative path (`.github/...`).
- `actions`: the `actions/<folder>/action.yml` file of every folder in `.github/actions`.
- `workflows`: every `.yml` file in `.github/workflows`.
- `dependabot`: `dependabot.yml`, parsed with `yaml` and validated with `zod` down to its `updates` array.
- `misplaced`: messages for `updates` entries that have both `multi-ecosystem-group` and `commit-message`. GitHub rejects the whole file in that case, and only the group itself may set `commit-message`.
- `problems`: the combined list of messages from `parseAction` and `parseWorkflow` (`context.errors.getErrors()`) plus `misplaced`.

## Relationships
It has no graph neighbors. It depends only on external packages (`@actions/workflow-parser`, `yaml`, `zod`) and Node built-ins, and it reads the `.github` directory at run time.

## Notes
- It is `.mts` rather than `.ts` because the parser is ES-module only and the repo's `.ts` files run as CommonJS. The shebang is `tsx`.
- It prints `Parsed N workflows and M actions.`, then sets `process.exitCode = 1` rather than throwing. It does this if no workflows or no actions are found, so an empty sweep can't pass silently. It does the same if there are any problems, which it prints to stderr one per line.
- Every file under `.github/actions` is assumed to be a folder containing an `action.yml`. A stray file or a folder without one would make `readFileSync` throw.
- Only `.yml` workflow files are scanned. `.yaml` files are ignored.
