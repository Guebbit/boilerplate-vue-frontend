---
source: shared/rules/copy-terms.yaml
source_sha256: 9f828352c522a3a0f7f1f0e41b9c07cbf5832f2d2f709a960ec3e8871ea17f37
context_sha256: 7a45a4f4e56dee3930b7ee14c9ba6403d16347c2be670146f060c789c7a45004
generated_at: 2026-12-14T08:00:00.866897+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/copy-terms.yaml

## Purpose
A per-locale list of words the interface copy must not use, each paired with the word to use instead. It keeps UI wording consistent (device-agnostic verbs, one verb per action). Each entry has a comment giving the reason, so an editor can tell a house term from a matter of taste.

## Key elements
- `terms`: top-level map, keyed by locale code.
- `terms.en`: bans `click` and `tap` (use `select`) and `log in` (use `sign in`).
- `terms.it`: bans `clicca` and `cliccare` (use `seleziona` and `selezionare`) and `tocca` (use `seleziona`).
- Each key is the forbidden word and each value is the replacement. The comments above each group explain the rationale:
  - English: a phone has no click and a keyboard has no tap, so the verb should name the action, not the device.
  - English: "sign in" is already used in 18 of 20 strings.
  - Italian: device-agnostic verbs, as in English.

## Relationships
- `scripts/audit/ui-guidelines/SKILL.md` is a graph neighbor. Nothing in this file shows how the two interact.

## Notes
- The header comment says a copy-style test reads every locale file against this list, matching whole words only and case-insensitively. One lowercase entry therefore covers its capitalized forms, but inflected forms are not covered unless listed separately, which is why the Italian entries list `clicca` and `cliccare` individually.
- Add a comment with the reason for every new entry, following the existing convention.
