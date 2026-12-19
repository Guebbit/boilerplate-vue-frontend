---
source: scripts/ci/check-workflows.mts
source_sha256: 6f9fd0a2f254c042ed9b56159559e1874032f4d6ed9a179e4df760d409f92de1
context_sha256: 872fa5e80f9cfa9871c7039b093ee09c44c59452890c7bc0ed00a6584aff1878
generated_at: 2026-12-19T04:22:15.866204+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/check-workflows.mts

## Purpose
A CI check script (run via `npm run check:workflows`) that parses every GitHub workflow and composite action in the repo's `.github` folder with GitHub's own `@actions/workflow-parser`. It catches YAML that is valid but not a valid workflow, such as an expression using a context that isn't available or a misspelt key. Without it, these errors would only show up on GitHub after the push.

## Key elements
- `GITHUB_DIR`: absolute path to the repo's `.github` folder, resolved relative to the script.
- `trace`: a `NoOperationTraceWriter`, since the parser requires a trace writer and nothing needs to be logged.
- `load(relative)`: reads a file under `.github` and returns `{ name, content }`. The name is the repo-relative path, prefixed with `.github/`.
- `actions`: the `action.yml` of every folder in `.github/actions`.
- `workflows`: every `.yml` file in `.github/workflows`.
- `problems`: the error messages from `parseAction` on each action and `parseWorkflow` on each workflow, collected via `context.errors.getErrors()`.
- The top-level code prints a count of parsed workflows and actions. It sets `process.exitCode = 1` if no workflows or no actions were found, or if any parse error was reported. Errors go to stderr, one per line.

## Relationships
`src/kernel/registry.ts` is listed as a graph neighbor, but this file doesn't import it or reference it. The script only reads `.github` YAML and uses the parser packages.

## Notes
- The file is `.mts`, not `.ts`, because the parser is ES-module only and this repo's `.ts` files run as CommonJS.
- It runs with `tsx` (shebang `#!/usr/bin/env tsx`).
- It assumes each folder in `.github/actions` contains an `action.yml`. A folder without one makes `readFileSync` throw.
- It does not filter the `actions` directory listing. Any non-directory entry there would also make the read fail.
- The empty-input guard fails the check when either list is empty, so a wrong path can't pass silently.
