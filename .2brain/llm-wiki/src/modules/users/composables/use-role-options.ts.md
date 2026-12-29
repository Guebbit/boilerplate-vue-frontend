---
source: src/modules/users/composables/use-role-options.ts
source_sha256: d9bf86add80ffde2c6c0d28fb20b8a69af68675d49a6a453b82f2165cf6cb5da
context_sha256: b969d31eaa766534f94ab29577b753b4f839d6c521e1618a29ea21f3a49bd57d
generated_at: 2026-12-29T06:10:07.575207+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/composables/use-role-options.ts

## Purpose
Composable that supplies the options for every role `v-select` in the users module. The list of roles comes from the server (the `abilities` returned by `GET /account`, held in the session store) rather than from a hardcoded list in the repo. The picker therefore offers only roles the caller may assign, so a write is not answered with `409`.

## Key elements
- **`RoleOption`** (interface): a `v-select` item, `{ value: string; title: string }`. For a role, value and title are the same raw role name, with no translation, because roles are data that a fork may change.
- **`useRoleOptions()`**: the composable. It returns:
  - **`grantableRoles()`**: a function that returns `session.grantableRoles`, the names the caller may assign. The list is empty if they may assign none.
  - **`roleOptions(currentRole?)`**: builds the select items. The first item is `{ value: '', title: t('user-access-dialog.role-none') }`, which means "no staff role" (a plain customer). The grantable roles follow. If `currentRole` is given, it is added to the set, so the select can still show a role the caller could not assign themselves. Duplicates are removed with a `Set`.

## Relationships
- Reads `grantableRoles` from `useSessionStore` (`@/infrastructure/session.ts`) and translates the empty option with `useI18n` (`vue-i18n`).
- Its neighbors are `UserAccessDialog.vue`, `UserCreate.vue` and `UserEdit.vue`, which are the role-select consumers in this module. `src/modules/users/index.ts` is also a graph neighbor. I can't tell from this file how any of them use the composable.

## Notes
- `grantableRoles` is exposed as a function, not a value, so it reads the session's current value each time it is called.
- `roleOptions` is a plain function, not a computed. Call it where it can re-evaluate, such as in a template or inside a `computed`.
- The "none" option's i18n key is `user-access-dialog.role-none`, even though the composable is shared by several views.
