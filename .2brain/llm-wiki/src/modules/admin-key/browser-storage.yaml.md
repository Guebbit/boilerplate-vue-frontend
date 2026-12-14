---
source: src/modules/admin-key/browser-storage.yaml
source_sha256: 49347c0b3db1472a9e07b6e82a86406062e8123b61eea1a38d33afb0ceb869a6
context_sha256: d497b6f1149fa037c4274aa2fe578107a8ca27b355ad01489452548c89775db3
generated_at: 2026-12-14T08:18:09.480126+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/browser-storage.yaml

## Purpose
Declares what the admin-key module stores in a visitor's browser. Its entries are merged with the shell's rows by `npm run regenerate`. The format is defined in `shared/rules/browser-storage.yaml`.

## Key elements
- `items.adminKey` is the only entry, with these fields:
  - `name: 'app:admin-key'` is the storage key.
  - `setter: frontend` means the frontend sets it.
  - `kind: sessionStorage` means it lives in session storage.
  - `necessity: necessary` marks it as required.
  - `group: sign-in` is the category it is listed under.

## Relationships
- `shared/rules/browser-storage.yaml` describes the format this file follows. The file's own header comment says so.
- `npm run regenerate` joins this file with the shell's rows.

## Notes
- The file declares the storage item but doesn't implement it. Any code that actually writes `app:admin-key` lives elsewhere.
