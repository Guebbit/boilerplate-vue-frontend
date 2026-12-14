---
source: scripts/contracts/permission-vocabulary-render.ts
generated_at: 2026-12-14T07:43:33.040762+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/permission-vocabulary-render.ts

## Purpose
The pure half of the permission-vocabulary generator. It parses the shared authorization YAML document, validates it, extracts the closed lists (actions, subjects, rule ids, set names, scopes, step-up tiers, subject-to-action pairs), and renders them as TypeScript source. It does no filesystem access, so tests can exercise it directly. It is a hand-synchronised shared script, kept identical in both repos of the pair and deliberately not in `SHARED_FILES`.

## Key elements
- `PermissionVocabulary` — interface holding `actions`, `subjects`, `ruleIds`, `setNames`, `scopes`, `stepUpTiers` and `pairs` (`Record<subject, actions[]>`), all in declared or first-seen order.
- `readPermissionVocabulary(yamlText)` — parses the YAML (via `yaml`'s `parse`) and validates it. It throws an `Error` when:
  - a required list or map is missing or empty;
  - `actions:`, `sets:` or the derived rule ids repeat an entry;
  - a rule uses an undeclared action, scope or `stepUp` tier.
  
  It then builds the vocabulary.
- `renderPermissionVocabulary(vocabulary)` — returns the full text of the generated module. It contains the `PERMISSION_ACTIONS`, `PERMISSION_SUBJECTS`, `PERMISSION_RULE_IDS`, `PERMISSION_SET_NAMES`, `AUTHORIZATION_SCOPES` and `STEP_UP_TIERS` arrays, each with a union type. It also contains `PERMISSION_PAIRS` and the `ActionOn<S>` type.
- Internal helpers:
  - `stringList` — reads a non-empty list of strings.
  - `mappingKeys` — reads the keys of a non-empty map.
  - `fieldOfEach` — reads one field from every entry of a list of mappings.
  - `assertUnique` — rejects the first repeated entry.
  - `renderList` — emits one `as const` array plus its union type.

## Relationships
- `scripts/contracts/generate-permission-vocabulary.ts` is the I/O half. It supplies the YAML text, calls these two functions and writes the result. The header text names `npm run gen:permission-vocabulary` as the generator command.
- `tests/unit/scripts/contracts/permission-vocabulary-render.spec.ts` tests this module directly. That is possible because the module is pure.

## Notes
- The `actions` list in the output only includes declared actions that at least one rule carries. An action no rule uses is dropped from the actions union, the subject union and the pair map together.
- Error messages are prefixed with `authorization-keys.yaml` (the shared authorization document, `contracts/authorization-keys.generated.yaml` in this repository) and name the offending key or value.
- The generated file's header says "DO NOT EDIT" and names the source as `<backend>/shared/authorization-keys.generated.yaml`.
- `scope` is required on every rule. `stepUp` is optional.
- Rules are matched to their `action` and `subject` fields by index.
