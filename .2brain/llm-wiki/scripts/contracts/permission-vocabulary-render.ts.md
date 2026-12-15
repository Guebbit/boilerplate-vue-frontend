---
source: scripts/contracts/permission-vocabulary-render.ts
source_sha256: e6a1e258de9897feb10169ccf91385a6baad3b95e3019de83c7107f8a9ccdf48
context_sha256: d7d4bfe89c4397cbb09c560ba4e479bc670fb0fea53844995a69cfb0415436de
generated_at: 2026-12-14T09:31:18.203227+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/permission-vocabulary-render.ts

## Purpose
The pure half of the permission-vocabulary generator. It parses the shared authorization YAML document (`contracts/authorization-keys.generated.yaml`) into closed lists of actions, subjects, rule ids, set names, scopes and step-up tiers. It then renders those lists as a generated TypeScript module. It does no filesystem access, so tests can exercise it directly. It is a hand-synced shared script, identical in both repos of the pair, and deliberately not in `SHARED_FILES`.

## Key elements
- `PermissionVocabulary` (interface): the parsed result, with `actions`, `subjects`, `ruleIds`, `setNames`, `scopes`, `stepUpTiers`, and `pairs` (subject → actions carried by some rule).
- `readPermissionVocabulary(yamlText)`: parses the YAML and validates it. It throws an `Error` if a list is missing or empty, if `actions:`, `sets:` or rule ids repeat an entry, or if a rule uses an undeclared action, scope or `stepUp` tier. It returns lists in declared order. Subjects are in first-seen order, and rule ids are `<action>:<subject>`.
- `renderPermissionVocabulary(vocabulary)`: returns the full text of the generated module. It contains a "DO NOT EDIT" header and these exports:
  - `PERMISSION_ACTIONS`
  - `PERMISSION_SUBJECTS`
  - `PERMISSION_RULE_IDS`
  - `PERMISSION_SET_NAMES`
  - `AUTHORIZATION_SCOPES`
  - `STEP_UP_TIERS`
  - `PERMISSION_PAIRS`
  - The type `ActionOn<S>`
  
  Each list is an `as const` array with a matching union type.
- Internal helpers: `stringList`, `mappingKeys`, `fieldOfEach`, `assertUnique`, `renderList`. Each validates or renders one piece.

## Relationships
- `scripts/contracts/generate-permission-vocabulary.ts` is the I/O half. It presumably reads the YAML and writes the rendered output, using these two exports. Its code is not shown here.
- `tests/unit/scripts/contracts/permission-vocabulary-render.spec.ts` tests this file. The module is kept filesystem-free so the spec can run it directly.
- Depends on the `yaml` package for `parse`.

## Notes
- `actions` in the result holds only declared actions that at least one rule carries. An action that no rule uses is dropped from the actions union, the subject union and the pair map together. The validation step still requires every rule's action to be declared.
- A rule must have a string `scope` that is a key of `scopes:`. `stepUp` is optional, but if present it must be a declared tier.
- The rendered header says "Regenerate: npm run regenerate" and also references `npm run gen:permission-vocabulary`. The source path in the header is a literal `<backend>/shared/authorization-keys.generated.yaml` placeholder.
- Error messages are all prefixed with `contracts/authorization-keys.generated.yaml`.
