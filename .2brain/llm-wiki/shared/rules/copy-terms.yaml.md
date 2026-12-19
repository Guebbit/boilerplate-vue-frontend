---
source: shared/rules/copy-terms.yaml
generated_at: 2026-12-19T04:30:18.740471+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/copy-terms.yaml

## Purpose
A per-locale list of words the interface copy must not use, each paired with the word to use instead. It keeps UI wording consistent, for example by using device-agnostic verbs. A style test enforces the list.

## Key elements
- `terms`: top-level map keyed by locale. Each locale maps a banned word or phrase to its replacement.
- `terms.en`:
  - `click` → `select`
  - `tap` → `select`
  - `log in` → `sign in`
- `terms.it`:
  - `clicca` → `seleziona`
  - `cliccare` → `selezionare`
  - `tocca` → `seleziona`
- Comments above entries give the reason for each rule.

## Relationships
- The graph shows no neighbors for this file. The file's own header comment says `tests/cross-cutting/copy-style.spec.ts` reads every locale file against this list, whole words only and case-insensitive.

## Notes
- Each entry or group should have a comment saying why it exists. This lets an editor tell a house term from a matter of taste.
- The English comments give the reasoning. A phone has no click and a keyboard has no tap, so the verb should name the action, not the device. The app also uses "sign in" in 18 of 20 strings, so it keeps one verb for one action.
- Matching is whole-word and case-insensitive. A multi-word entry like `log in` is a phrase key.
- The Italian entries list several verb forms separately (`clicca`, `cliccare`, `tocca`). Add each form you want banned as its own key.
