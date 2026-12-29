---
source: src/modules/personal-tokens/domain/permission-groups.ts
source_sha256: 654cfbe1306c4f8ee282f6fa20c226957b704063a69398a699a12c285785ad9b
context_sha256: 89daeaf3643e7901449ab0b97f2e63685cb8b37b2ef84bdf5239287dcf98ef7a
generated_at: 2026-12-29T06:08:17.505152+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/domain/permission-groups.ts

## Purpose
Pure grouping logic for the personal-token create form. It takes the permission list the server offered and the ability rules the server published, and organizes the permissions by subject. It also marks which permissions the viewer holds only over their own records. It never adds or drops a permission id.

## Key elements
- `PermissionRule` — the slice of a published ability rule that is read: `action` and optional `subject` (each a string or readonly string array), plus optional `conditions`.
- `PermissionItem` — one offered permission: `id` (`<action>:<Subject>`), `action`, and `own` (viewer holds it over their own records only).
- `PermissionGroup` — a `subject` with its `items`.
- `isOwnRule` (module-private) — true when a rule names the action and the subject and has an object `conditions` containing a `userId` key.
- `permissionGroupsOf(permissions, rules)` — the exported entry point. For each id it splits on `:` into action and subject, with `''` as the fallback for either part. It buckets the ids by subject in a `Map`, in input order. An item is `own` if any rule satisfies `isOwnRule`. It returns the groups sorted so that groups with at least one `own` item come first, then alphabetically by subject (`localeCompare`).

## Relationships
- `src/modules/personal-tokens/views/PersonalTokenCreate.vue` — the form view that consumes this grouping to display permissions.
- `src/modules/personal-tokens/tests/permission-groups.spec.ts` — the spec covering this module.
- `src/modules/personal-tokens/index.ts` — the module's entry point, linked to this file in the dependency graph.

## Notes
- Within a group, items keep the server's order. Only the groups are sorted.
- `own` is determined only by the presence of a `userId` key in `conditions`, not by its value.
- `rules` is checked with `some`, so a matching unconditioned rule does not cancel a matching `userId`-conditioned rule. Either way, any one matching own-rule makes the item `own`.
- An id with no `:` yields an empty subject and falls into a group keyed `''`.
- `toSorted` requires a runtime that supports ES2023.
