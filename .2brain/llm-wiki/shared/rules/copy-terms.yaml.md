---
source: shared/rules/copy-terms.yaml
source_sha256: 9f828352c522a3a0f7f1f0e41b9c07cbf5832f2d2f709a960ec3e8871ea17f37
context_sha256: 6c9d6ce8e27d07779c80d86606bd1deba1b7205ad098551163d5e7dc67b88583
generated_at: 2026-12-14T09:47:48.232937+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/copy-terms.yaml

## Purpose
A per-locale list of words the interface copy must not use, each mapped to the preferred replacement. It keeps UI wording consistent (device-agnostic verbs, a single verb per action). Comments on each entry record why it is there, so editors can distinguish a house term from a matter of taste.

## Key elements
- `terms` — top-level map keyed by locale code (`en`, `it`). Each locale maps a banned word or phrase to its replacement.
- `en` entries:
  - `click` → `select`
  - `tap` → `select`
  - `log in` → `sign in`
- `it` entries:
  - `clicca` → `seleziona`
  - `cliccare` → `selezionare`
  - `tocca` → `seleziona`

## Relationships
- `tests/cross-cutting/copy-style.spec.ts` reads this file and checks every locale file against it. Matching is whole-word and case-insensitive.
- `scripts/audit/ui-guidelines/register.yaml` is a graph neighbor. The file content shows no direct reference to it.

## Notes
- Add a comment line explaining the reason with each new entry, following the existing convention.
- Matching is whole-word only, so a banned word appearing inside a longer word does not match.
- Entries are keyed by banned term, so multi-word phrases such as `log in` are valid keys.
