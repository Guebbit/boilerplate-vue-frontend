---
source: src/modules/account/browser-storage.yaml
source_sha256: 93917e10febae281d39be8760d1b7ba14ab705b2e73ef97f53b2b5aab846e15a
context_sha256: d497b6f1149fa037c4274aa2fe578107a8ca27b355ad01489452548c89775db3
generated_at: 2026-12-14T10:06:13.253687+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/browser-storage.yaml

## Purpose
Declares what the account module stores in a visitor's browser (cookies and similar). Its rows are joined with the shell's rows by `npm run regenerate`. The format is described in `shared/rules/browser-storage.yaml`.

## Key elements
- `items`: a map of storage entries keyed by identifier. It currently has one entry:
  - `rememberMe`
    - `name: rememberMe`
    - `setter: frontend`, so it is set by frontend code
    - `kind: cookie`
    - `necessity: necessary`
    - `group: sign-in`

## Relationships
- `shared/rules/browser-storage.yaml`: the file's header comment says this file defines the format that the entries here follow.
- The shell's rows: `npm run regenerate` joins this file's entries with them.

## Notes
- The entry key and its `name` field are identical (`rememberMe`).
- Add new storage items here under `items` and follow the format in the shared rules file.
