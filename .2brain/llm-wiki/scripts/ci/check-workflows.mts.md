---
source: scripts/ci/check-workflows.mts
source_sha256: cf7cf4578ca3f2878dfcd35a7ef73bdb4ea281d8a0fe9e2f289c3f520f02ebd3
context_sha256: 872fa5e80f9cfa9871c7039b093ee09c44c59452890c7bc0ed00a6584aff1878
generated_at: 2026-12-24T04:12:52.792599+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/check-workflows.mts

## Purpose
A CI check, run with `npm run check:workflows`, that parses every GitHub workflow and composite action with GitHub's own parser (`@actions/workflow-parser`). It also enforces one Dependabot rule that no parser or schema covers. Valid YAML can still be an invalid workflow, for example an expression that names an unavailable context or a misspelt key. Normally that only fails on GitHub after the push, and this script surfaces it in the commit check instead.

## Key elements
- `GITHUB_DIR`: the `.github` folder. It defaults to the repo's own and can be overridden by the first CLI argument, which the test uses.
- `trace`: a `NoOperationTraceWriter`, because the parser requires a trace writer and this one writes nothing.
- `load(relative)`: reads a `.github`-relative file and returns `{ name, content }`, with `name` as `.github/<relative>`.
- `actions`: every `actions/<folder>/action.yml`.
- `workflows`: every `workflows/*.yml`.
- `dependabot`: `dependabot.yml`, parsed with `yaml` and validated with `zod` down to the `updates` array.
- `misplaced`: messages for `updates` entries that have both `multi-ecosystem-group` and `commit-message`. GitHub rejects the whole file in that case, and only the group itself may set `commit-message`.
- `problems`: the combined error messages from `parseAction` and `parseWorkflow` (`context.errors.getErrors()`), plus `misplaced`.
- The script runs at top level. It prints a count of parsed workflows and actions, then sets `process.exitCode = 1` and prints to stderr if there are problems or if no workflows or no actions were found.

## Relationships
`src/kernel/registry.ts` is listed as a graph neighbor, but this file does not import it or refer to it. It only reads `.github` files and uses the npm packages `@actions/workflow-parser`, `yaml` and `zod`.

## Notes
- The file is `.mts`, not `.ts`, because the parser is ES-module only and the repo's `.ts` files run as CommonJS. The shebang is `#!/usr/bin/env tsx`.
- An empty sweep fails on purpose, so a wrong directory can't pass silently.
- `actions` assumes every entry under `.github/actions` is a folder containing `action.yml`, and `readFileSync` throws if one is missing. Only `workflows` is filtered to `.yml` files.
- All problems are collected and printed together, and the script sets `process.exitCode` instead of exiting early.
