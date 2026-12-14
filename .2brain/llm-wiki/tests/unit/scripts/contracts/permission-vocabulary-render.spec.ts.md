---
source: tests/unit/scripts/contracts/permission-vocabulary-render.spec.ts
source_sha256: 54027daa3b979492c4b0b136186c837c7840c7090b74806164c2bf326528a1d4
context_sha256: b951fd4f3523fac0b15681fbd96a36a1c2384f0ea5853a277d2913184ff65f3b
generated_at: 2026-12-14T09:15:32.397929+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/contracts/permission-vocabulary-render.spec.ts

## Purpose
Vitest unit tests for `readPermissionVocabulary` and `renderPermissionVocabulary`. The first parses a permission-vocabulary YAML document and validates it. The second turns the parsed result into TypeScript source (const arrays and union types). The tests pin the parsed shape, each refusal case, and the exact emitted text.

## Key elements
- `DOCUMENT`: a small valid fixture with actions `read`/`sweep`, scopes `tenant`/`platform`, stepUp `critical`, three rules, and sets `OrderOwn`/`CartShopping`. Each refusal test breaks one part of it.
- `mapping(key, value)`: helper that emits a YAML mapping whose keys are the given names. Each value is `x`.
- `yamlOf(overrides)`: serialises `DOCUMENT`, with overrides applied, into the YAML the reader takes. `actions` and `rules` are written as lists, `scopes` and `stepUp` as mappings, and `sets` as `- name:` entries.
- `describe('readPermissionVocabulary')`:
  - Checks the full result: `actions`, `subjects` (first-seen order), `ruleIds` (`action:Subject`), `setNames`, `scopes`, `stepUpTiers`, and `pairs` (subject mapped to its actions).
  - Checks that a declared action no rule uses is dropped from `actions`.
  - An `it.each` table checks refusal messages for these documents:
    - empty `actions`, `scopes`, `stepUp`, `sets` or `rules`;
    - a repeated action, set or rule;
    - an undeclared action, scope or stepUp tier.
  - Further tests check that it refuses an empty string, a non-string action entry ("list of strings"), and a rule missing `subject` ("lacks a `subject`").
- `describe('renderPermissionVocabulary')`:
  - An `it.each` table checks that each of the six constants is emitted as `export const X = [...] as const;` with its matching union type. The constants are `PERMISSION_ACTIONS`, `PERMISSION_SUBJECTS`, `PERMISSION_RULE_IDS`, `PERMISSION_SET_NAMES`, `AUTHORIZATION_SCOPES` and `STEP_UP_TIERS`.
  - Checks the `PERMISSION_PAIRS` map and the `ActionOn<S>` type.
  - Checks that output is deterministic.

## Relationships
Imports `readPermissionVocabulary` and `renderPermissionVocabulary` from `scripts/contracts/permission-vocabulary-render.ts`, which is the only module under test. Tests assert on the strings and error messages that module produces.

## Notes
- Several assertions match exact whitespace, such as `"read",\n    "sweep"` with four-space indentation. Formatting changes in the renderer will break them.
- The undeclared-stepUp error is matched as `` undeclared stepUp `"lunar"` ``, so the value appears quoted inside the backticks. The other undeclared-name messages have no inner quotes.
- Two refusal tests edit the generated YAML with string `replace` calls (`'  - sweep\nscopes'` and `'subject: Cart'`). They depend on the layout `yamlOf` produces.
