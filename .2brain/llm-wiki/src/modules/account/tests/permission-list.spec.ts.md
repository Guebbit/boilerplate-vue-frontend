---
source: src/modules/account/tests/permission-list.spec.ts
source_sha256: 91765dbfc90464059fe0125836daee4ad240595dfa40c52bd245a7a59e037dd5
context_sha256: fc729540caf41e910abeb2cded0895cab255b2a9ae85bedf6722ea196182b32c
generated_at: 2026-12-14T10:24:47.596953+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/permission-list.spec.ts

## Purpose
Vitest spec for `permissionsOf`, which turns a session's permission rules into one line per subject. Each line lists its actions, sorted, and flags an action as "own rows only" when every rule for that action carries exactly the `userId` condition and no other.

## Key elements
- `OWN` — the constant condition `{ userId: '$caller.id' }`, described as what the server writes for "the person's own rows".
- `describe('permissionsOf')` — the test suite. Its cases cover:
  - **Empty input:** no rules give `[]`.
  - **Grouping and sorting:** lines are grouped by subject and sorted by subject, then by action.
  - **Own-only:** a rule with the `userId` condition gives `ownOnly: true`.
  - **Non-ownership conditions:** a `tenantId` condition alone, or a visibility condition like `{ active: true }`, gives `ownOnly: false`.
  - **Own plus unconditional:** when both exist for the same action, the result is `ownOnly: false` in either order.
  - **Multiple actions or subjects:** a rule may name arrays of both. `['read','update']` × `['Note','Task']` gives 2 actions on each of the 2 subjects.
  - **Inverted rules:** a rule with `inverted: true` is skipped, so the result is `[]`.

## Relationships
- Imports `permissionsOf` and the `PermissionRule` type from `src/modules/account/domain/permission-list.ts`. That file is the only unit under test, and the spec fixes its expected output shape: `{ subject, actions: [{ action, ownOnly }] }`.

## Notes
- Ownership is read strictly. Only a condition set that is exactly `userId` counts, and any unconditional rule for the same action overrides it, regardless of rule order.
- The tests use optional chaining (`line?.actions`, `[0]?.ownOnly`) to index into results.
