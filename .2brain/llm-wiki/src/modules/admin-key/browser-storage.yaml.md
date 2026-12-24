---
source: src/modules/admin-key/browser-storage.yaml
source_sha256: 49347c0b3db1472a9e07b6e82a86406062e8123b61eea1a38d33afb0ceb869a6
context_sha256: 7702787cd1ca2a5b9b82e07a5a9b09c137573afd5dea1fe6de0799de3392f8cf
generated_at: 2026-12-24T23:19:50.425914+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/browser-storage.yaml

## Purpose
Declares what the `admin-key` module stores in a visitor's browser. Its entries are joined with the shell's rows by `npm run regenerate`. The format is described in `shared/rules/browser-storage.yaml`.

## Key elements
- `items.adminKey`: the only entry. Its fields are:
  - `name: 'app:admin-key'`: the storage key.
  - `setter: frontend`: the frontend sets it.
  - `kind: sessionStorage`: it is kept in session storage.
  - `necessity: necessary`: it is classed as necessary.
  - `group: sign-in`: it is grouped under sign-in.

## Relationships
- `shared/rules/browser-storage.yaml` defines the format this file follows.
- `src/modules/admin-key/module.ts` is a graph neighbor in the same module. The file content doesn't show how the two interact.

## Notes
- The header comment says this file is combined with the shell's rows by `npm run regenerate`. Edit this file as the source for the module's entries. Don't edit the combined output.
