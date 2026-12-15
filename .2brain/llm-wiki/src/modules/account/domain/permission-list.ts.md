---
source: src/modules/account/domain/permission-list.ts
source_sha256: 0c661e37c87eb86573d3b1b381f3ea1b0a4ef697fcce68b2575fb541380fd45f
context_sha256: 09a2a5f687fb50d6ff285dca3e9a44f0b72b86d2f6054a6af15f659dcbe8cf3c
generated_at: 2026-12-14T10:12:17.259632+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/domain/permission-list.ts

## Purpose
Pure helper that turns the session's CASL-style ability rules into a grouped, sorted, read-only list: one line per subject, with its allowed actions. It exists so the profile card can simply loop over the result. The list is informational only. The server re-checks every write.

## Key elements
- `PermissionRule` (interface): a rule reduced to what the list reads: `action` and `subject` (each a string or readonly string array), optional `conditions`, and optional `inverted`.
- `PermissionLine` (interface): `{ subject, actions: { action, ownOnly }[] }`, where the subject name is spelled as in the contract (e.g. `Note`) and the actions are sorted.
- `permissionsOf(rules)`: the main export. It groups rules by subject, then by action, and sorts both with `localeCompare`. It returns `[]` for no rules.
- `isOwnOnly` (private): true when a rule's `conditions` exist and contain a `userId` key.

## Relationships
- `src/modules/account/components/ProfilePermissions.vue`: the profile card. The module doc says it is just a loop over what `permissionsOf` returns.
- `src/modules/account/tests/permission-list.spec.ts`: the spec for this module's pure logic.

## Notes
- Inverted rules (`inverted === true`) are skipped. The doc says the server emits none, so they are never treated as denials.
- `ownOnly` for an action is true only if every rule granting it for that subject is own-only. A broader rule next to an own-only rule makes the action read as the wider one.
- Only a `userId` condition counts as "own". Other conditions such as `tenantId` or `active` narrow the rows but leave `ownOnly` false.
- Array-valued `action` and `subject` are expanded via `[x].flat()`, so one rule can contribute to several subject/action pairs.
- It uses `toSorted`, which needs a runtime that supports ES2023 array methods.
