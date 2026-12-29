---
source: src/modules/admin-key/browser-storage.yaml
source_sha256: 49347c0b3db1472a9e07b6e82a86406062e8123b61eea1a38d33afb0ceb869a6
context_sha256: 7702787cd1ca2a5b9b82e07a5a9b09c137573afd5dea1fe6de0799de3392f8cf
generated_at: 2026-12-29T05:36:35.671066+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/browser-storage.yaml

## Purpose
Declares what the `admin-key` module stores in a visitor's browser. The shell combines it with its own rows when `npm run regenerate` runs. The format is described in `shared/rules/browser-storage.yaml`.

## Key elements
- `items.adminKey`: the only declared entry. Its fields are:
  - `name: 'app:admin-key'`: the storage key.
  - `setter: frontend`: the frontend writes it.
  - `kind: sessionStorage`: it lives in session storage.
  - `necessity: necessary`: it is classed as necessary.
  - `group: sign-in`: it is grouped under sign-in.

## Relationships
- `shared/rules/browser-storage.yaml` defines the format this file follows, according to the header comment.
- `src/modules/admin-key/module.ts` is a graph neighbor. This file doesn't show how the two interact. The `app:admin-key` entry presumably describes storage that the module uses.

## Notes
- This file is an input to `npm run regenerate`. The merged output is not produced here.
- Adding or renaming a stored browser item in this module means updating this file so the declaration stays accurate.
