---
source: shared/rules/copy-terms.yaml
source_sha256: 9f828352c522a3a0f7f1f0e41b9c07cbf5832f2d2f709a960ec3e8871ea17f37
context_sha256: 50c68193882fdf7a99722017c6f4a2c9eddb23d1c6d7cf60634b6f0f04f9adbb
generated_at: 2026-12-24T23:17:33.846027+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/copy-terms.yaml

## Purpose
A per-locale list of words the interface copy must not use, each mapped to the preferred replacement. It keeps UI wording consistent, for example device-agnostic verbs and a single verb for one action. Each entry has a comment giving its reason, so an editor can tell a house term from a matter of taste.

## Key elements
- `terms` is the top-level map, keyed by locale (`en`, `it`).
- Each locale maps a banned word or phrase to its replacement.
  - `en`: `click` → `select`, `tap` → `select`, `log in` → `sign in`.
  - `it`: `clicca` → `seleziona`, `cliccare` → `selezionare`, `tocca` → `seleziona`.
- The comments above the entries record the rationale:
  - The verb names the action, not the device.
  - "sign in" is used in 18 of 20 strings, so it is the standard.

## Relationships
- `scripts/audit/ui-guidelines/SKILL.md` and `scripts/audit/unused-locale-keys/SKILL.md` are graph neighbors. Both are audit skills that deal with UI copy or locale files, but this file's content shows no direct interaction with either.
- The file's header says a test reads every locale file against this list. Matching is whole-word and case-insensitive.

## Notes
- Only whole words match, so a banned word inside a longer word does not trigger the rule.
- Add a comment with the reason for each new entry. The file's header asks for this convention.
