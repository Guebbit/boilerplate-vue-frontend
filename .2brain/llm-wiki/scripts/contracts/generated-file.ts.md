---
source: scripts/contracts/generated-file.ts
source_sha256: 52be0c5e45c0ced5bd3296a1093b429dd8190ef06ec6ee7f2de5072922124b81
context_sha256: 6cd0273cbb437752c74e30093c04edefa7b852df85b9e813c5fa2c6bcdbb9368
generated_at: 2026-12-14T07:43:20.070368+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generated-file.ts

## Purpose
Provides the shared "write-or-verify" step that every contract generator ends with. A generator hands it the expected file text. Normally the file is written to disk. Under `--check` the text is compared with what is on disk, so CI can detect stale generated files. The header marks it as a shared script, byte-identical in both repos of the pair.

## Key elements
- `writeOrCheck(output, text, label, fixCommand = 'npm run gen:api')`: the only export.
  - `output`: absolute path of the generated file.
  - `text`: the file's full expected text.
  - `label`: what the file is generated from (for example `openapi.yaml`), used in messages.
  - `fixCommand`: the command named in the failure message.
  - **Write mode (no `--check`)**: creates the parent directory recursively, writes the file as UTF-8, and logs `✓ Generated <output>`.
  - **Check mode (`--check`)**: writes nothing.
    - If the file exists and matches `text` exactly, it logs `✓ <output> is current with <label>`.
    - Otherwise it logs an error that names the `fixCommand` and tells the user to commit the result, then sets `process.exitCode = 1`.

## Relationships
- Imports `hasFlag` from `scripts/cli.ts` to detect the `--check` flag.
- Neighbors `scripts/contracts/generate-module-registry.ts` and `scripts/contracts/generate-shared-rules.ts` are contract generators. Per the header, every generator ends with this write-or-verify tail, so they are the expected callers.

## Notes
- Failure sets `process.exitCode` rather than calling `process.exit`, so the error message flushes before the process ends.
- The `mkdirSync` call is needed because `regenerate` writes some of these files before orval creates the `api/` folder.
- Comparison is an exact string match against the on-disk UTF-8 content, so any byte difference, including whitespace, counts as stale.
- The default `fixCommand` is `npm run gen:api`. Generators that regenerate differently should pass their own.
