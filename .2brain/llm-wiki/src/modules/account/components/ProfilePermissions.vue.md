---
source: src/modules/account/components/ProfilePermissions.vue
generated_at: 2026-12-14T10:09:35.425324+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfilePermissions.vue

## Purpose
A read-only card for the profile page that lists what the current account may do, one line per subject, based on the rule sets the server published. It grants nothing; the server re-checks every write. It also shows a warning when a staff role still waits for an authenticator app.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'ProfilePermissions'`, so devtools and `<KeepAlive>` get a stable name alongside `<script setup>`.
- **`session`** (`useSessionStore`): the source of `tenantAbility.rules`, `platformAbility.rules` and `secondFactorRequired`.
- **`groups`** (computed): two groups, `tenant` and `platform`, each with `lines` from `permissionsOf(...rules)`. Groups with no lines are dropped.
- **`subjectLabel(subject)`**: returns `permission-subject.<Subject>` if `te` finds that key, otherwise the raw subject name. Subjects this build doesn't know still show.
- **`actionsText(line)`**: joins the line's actions as comma-separated `permission-action.<action>` translations. Own-only actions are wrapped in `profile-permissions.action-own-only`.
- **Template**:
  - A `v-card` (`data-test="profile-permissions"`) renders only if there are groups or `secondFactorRequired`.
  - It shows a title and an intro.
  - A second-factor warning (`data-test="permissions-second-factor"`) appears when `secondFactorRequired` is set.
  - Each group is a `<section>` (`data-test="permissions-<id>"`) containing a `<dl>` of `DefinitionRow`s.
  - Each row has `data-test="permission-row"` and `data-subject`.

## Relationships
- **`src/modules/account/domain/permission-list.ts`**: provides `permissionsOf` and the `PermissionLine` type. These turn raw rules into per-subject lines with `actions` of `{ action, ownOnly }`.
- **`src/modules/account/views/Profile.vue`**: the neighbor view that presumably hosts this component.
- **`src/modules/account/tests/profile-permissions.spec.ts`**: the spec for this component. The `data-test` attributes above are the likely hooks.

## Notes
- Subject names come from the module that owns the subject, as `permission-subject.<Subject>`. This is the same pattern as `figure.<key>` on the admin overview.
- Group headings use `profile-permissions.group-<id>`, so a new group id needs a matching i18n key.
- The card can render with only the second-factor warning and no groups.
- It also depends on the session store (`@/infrastructure/session.ts`) and the `DefinitionRow` molecule (`@/ui/molecules/DefinitionRow.vue`), which are outside the neighbor list.
