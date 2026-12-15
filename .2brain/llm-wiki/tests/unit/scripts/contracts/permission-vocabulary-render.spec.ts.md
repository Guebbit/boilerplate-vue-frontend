---
source: tests/unit/scripts/contracts/permission-vocabulary-render.spec.ts
source_sha256: 54027daa3b979492c4b0b136186c837c7840c7090b74806164c2bf326528a1d4
context_sha256: b951fd4f3523fac0b15681fbd96a36a1c2384f0ea5853a277d2913184ff65f3b
generated_at: 2026-12-14T12:31:15.670948+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/contracts/permission-vocabulary-render.spec.ts

## Purpose
Vitest unit spec for the permission-vocabulary script. It covers parsing a YAML permission document into a vocabulary object (`readPermissionVocabulary`) and rendering that vocabulary into TypeScript source text (`renderPermissionVocabulary`). It checks the happy path, each refusal case, and deterministic output.

## Key elements
- **`DOCUMENT`**: a small valid fixture with actions `read`/`sweep`, scopes `tenant`/`platform`, stepUp `critical`, three rules across subjects `Order` and `Cart`, and sets `OrderOwn`/`CartShopping`. Each refusal test breaks one part of it.
- **`mapping` / `yamlOf(overrides)`**: helpers that serialize `DOCUMENT` (merged with overrides) into the YAML the reader accepts. `actions` and `rules` are written as lists. `scopes` and `stepUp` are written as key mappings. `sets` is written as a list of `- name:` entries.
- **`describe('readPermissionVocabulary')`**:
  - Checks that the result lists everything in declared order, with subjects in first-seen order. Rule ids look like `action:Subject`. `pairs` maps each subject to its actions.
  - Checks that a declared action no rule uses is dropped, so `actions` and `pairs` follow the rules.
  - A table-driven `it.each` checks that the reader throws on: empty or missing `actions`, `scopes`, `stepUp`, `sets` or `rules`; a repeated action, set or rule; and a rule using an undeclared action, scope or stepUp tier.
  - Also checks refusal of an empty string, a non-string action (`list of strings`), and a rule missing `subject` (`lacks a \`subject\``).
- **`describe('renderPermissionVocabulary')`**:
  - Checks that the output contains these `export const X = [...] as const;` arrays, each with its derived `(typeof X)[number]` union type:
    - `PERMISSION_ACTIONS` / `PermissionAction`
    - `PERMISSION_SUBJECTS` / `PermissionSubject`
    - `PERMISSION_RULE_IDS` / `PermissionRuleId`
    - `PERMISSION_SET_NAMES` / `PermissionSetName`
    - `AUTHORIZATION_SCOPES` / `AuthorizationScope`
    - `STEP_UP_TIERS` / `StepUpTier`
  - Checks the emitted pair map and the `ActionOn<S extends PermissionSubject>` type.
  - Checks that rendering twice gives identical output.

## Relationships
Imports `readPermissionVocabulary` and `renderPermissionVocabulary` from `scripts/contracts/permission-vocabulary-render.ts` and tests only those two functions. The spec depends on that module's YAML format, error message wording, and output layout.

## Notes
- Error checks are regex matches on messages, for example `/repeats \`read:Order\`/` and ``/undeclared stepUp `"lunar"`/``. The stepUp message includes the quoted value, which the others don't.
- Render assertions match exact whitespace: 4-space indent and `",\n    "` separators. Formatting changes in the renderer will break them.
- Two refusal tests edit the generated YAML by string replacement (`'  - sweep\nscopes'` and `'subject: Cart'`). They depend on `yamlOf`'s exact layout.
