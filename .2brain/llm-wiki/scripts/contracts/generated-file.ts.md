---
source: scripts/contracts/generated-file.ts
source_sha256: 52be0c5e45c0ced5bd3296a1093b429dd8190ef06ec6ee7f2de5072922124b81
context_sha256: 6cd0273cbb437752c74e30093c04edefa7b852df85b9e813c5fa2c6bcdbb9368
generated_at: 2026-12-14T09:31:04.897305+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generated-file.ts

## Purpose
Provides the shared "write-or-verify" tail that every contract generator ends with. A generator hands it the expected file text. Normally it writes that text to disk. Under `--check` it only compares the text with what is on disk and fails if they differ. The file is marked as a shared script, byte-identical in both repos of the pair.

## Key elements
- `writeOrCheck(output, text, label, fixCommand = 'npm run gen:api')`: the only export.
  - `output`: absolute path of the generated file.
  - `text`: the file's full expected text.
  - `label`: what the file is generated from (for example `openapi.yaml`), used in messages.
  - `fixCommand`: the command named in the failure message.
  - **Write mode** (no `--check`): creates the parent directory recursively, writes the file as UTF-8, and logs `✓ Generated <output>`.
  - **Check mode** (`--check`): writes nothing. If the file exists and matches `text` exactly, it logs `✓ <output> is current with <label>`. Otherwise it prints an error with the fix command and a reminder to commit the result, then sets `process.exitCode = 1`.

## Relationships
- Imports `hasFlag` from `scripts/cli.ts` and uses `hasFlag('check')` to choose between write and check mode.
- Its neighbors `scripts/contracts/generate-module-registry.ts` and `scripts/contracts/generate-shared-rules.ts` are contract generators, so they are the callers this file's header describes. Their import lines are not shown here.

## Notes
- Failure sets `process.exitCode = 1` rather than calling `process.exit`, so the error message flushes before the process ends.
- The `mkdirSync` call is needed because `regenerate` writes some of these files before orval creates the `api/` folder.
- The comparison is an exact string match, so any byte-level difference, including whitespace, fails the check.
- Because the file is byte-identical across both repos, edits must be mirrored in the other repo.
