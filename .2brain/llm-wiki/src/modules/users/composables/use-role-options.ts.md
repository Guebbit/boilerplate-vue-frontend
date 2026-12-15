---
source: src/modules/users/composables/use-role-options.ts
source_sha256: ae711a5b1ae8e8a8f2c6cbef464cf0d0d8b0bae8264856a87cb62ef5ee403c4b
context_sha256: b969d31eaa766534f94ab29577b753b4f839d6c521e1618a29ea21f3a49bd57d
generated_at: 2026-12-14T11:11:59.630142+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/composables/use-role-options.ts

## Purpose
A composable that supplies the options for every role `v-select` in the users module. The list of roles comes from the server, not from this repo. It is the roles the signed-in caller may assign, as published in the `abilities` of `GET /account`. The picker therefore offers only what the write would accept, and not a role the server would reject with `409`.

## Key elements
- **`RoleOption`**: interface `{ value: string; title: string }` for one `v-select` item. For a role, value and title are the same raw role name, with no translation, because roles are data a deployment may rename or add to.
- **`useRoleOptions()`**: the composable. It returns two things:
  - `grantableRoles()`: a getter that returns `session.grantableRoles`. It is empty when the caller may assign no roles.
  - `roleOptions(currentRole?)`: builds the select items. The first item is `{ value: '', title: t('user-access-dialog.role-none') }`, meaning "no staff role", a plain customer. After it come the grantable roles, de-duplicated. If `currentRole` is given, it is added to the set so the select can still show a role the caller could not assign.

## Relationships
- The graph neighbors are `UserAccessDialog.vue`, `UserCreate.vue`, `UserEdit.vue` and `index.ts`, all in the users module. The first three are the role selects this composable serves. `index.ts` is likewise linked to this file in the dependency graph.
- Role names come from the session store's `grantableRoles`, and the empty option is translated through `vue-i18n`. Neither is a graph neighbor.

## Notes
- Must be called inside a component `setup` context, since it uses `useI18n` and the session store.
- The empty-string value is reserved for "no staff role". A role is never given a translated title.
- `currentRole` is added to the options even when it is not grantable, so an edit form can show the target's existing role.
- `grantableRoles` is exposed as a function, not a value, so each call reads the session's latest value.
