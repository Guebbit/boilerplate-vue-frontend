---
source: scripts/contracts/permission-vocabulary-render.ts
source_sha256: e6a1e258de9897feb10169ccf91385a6baad3b95e3019de83c7107f8a9ccdf48
context_sha256: d7d4bfe89c4397cbb09c560ba4e479bc670fb0fea53844995a69cfb0415436de
generated_at: 2026-12-15T05:13:56.229788+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/permission-vocabulary-render.ts

## Purpose
This is the pure half of the permission-vocabulary generator. It reads the closed lists (actions, subjects, rule ids, sets, scopes, step-up tiers) out of the shared authorization YAML document, validates them, and renders the TypeScript module that carries them. It does no filesystem access, so a test can exercise it directly. It is a shared script that is kept identical by hand in both repos of the pair. It is deliberately not listed in `SHARED_FILES`.

## Key elements
- `PermissionVocabulary` is the interface for the parsed result. Its fields are `actions`, `subjects`, `ruleIds`, `setNames`, `scopes`, `stepUpTiers` and `pairs` (subject → actions). All lists keep declared order, and subjects keep first-seen order.
- `readPermissionVocabulary(yamlText)` parses the YAML and validates it, then returns a `PermissionVocabulary`. It throws an `Error` when:
  - a list is missing or empty;
  - `actions:`, `sets:` or `rules:` repeats an entry;
  - a rule uses an undeclared action, scope or `stepUp` tier.
- `renderPermissionVocabulary(vocabulary)` returns the full text of the generated module. The module has:
  - a "DO NOT EDIT" header;
  - six `as const` arrays, each with a union type: `PERMISSION_ACTIONS`, `PERMISSION_SUBJECTS`, `PERMISSION_RULE_IDS`, `PERMISSION_SET_NAMES`, `AUTHORIZATION_SCOPES` and `STEP_UP_TIERS`;
  - the `PERMISSION_PAIRS` map;
  - the `ActionOn<S>` helper type.
- Internal helpers:
  - `stringList` reads a non-empty list of strings.
  - `mappingKeys` reads the keys of a non-empty mapping.
  - `fieldOfEach` reads one string field from every entry of a list of mappings.
  - `assertUnique` rejects repeated entries.
  - `renderList` emits one const array plus its union type.

## Relationships
- `scripts/contracts/generate-permission-vocabulary.ts` is the filesystem-facing half. By this file's own description, it supplies the I/O around these pure functions. The generated header names `npm run gen:permission-vocabulary`.
- `tests/unit/scripts/contracts/permission-vocabulary-render.spec.ts` is the unit test for this file. The pure design is what makes that possible.
- The only external dependency is `parse` from the `yaml` package.

## Notes
- `actions` in the result holds only the declared actions that at least one rule carries. A declared action that no rule uses any more is dropped from the actions union, the subject union and the pair map together.
- Every error message is prefixed with `authorization-keys`, the name of the shared authorization document. The generated header names it as `<backend>/shared/authorization-keys.generated.yaml`, and the repository copy is `contracts/authorization-keys.generated.yaml`.
- `stepUp` is optional on a rule. `scope` is required and must be a declared scope key.
- The generated header says the regenerate command is `npm run regenerate`. The first line of the output names `npm run gen:permission-vocabulary`. The two names differ in the emitted text.
