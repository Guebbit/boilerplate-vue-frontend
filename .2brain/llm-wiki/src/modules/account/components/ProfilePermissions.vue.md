---
source: src/modules/account/components/ProfilePermissions.vue
generated_at: 2026-12-19T06:11:40.256372+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfilePermissions.vue

## Purpose
A read-only card on the profile page that lists what the current account may do, one line per subject. It reads the rules the server published into the session store. It grants nothing, and the server re-checks every write.

## Key elements
- **Named script block**: a plain `<script>` exports `name: 'ProfilePermissions'`. This gives the component a stable name for devtools and `<KeepAlive>`, because `<script setup>` cannot declare one.
- **`i18n`**: the `useI18n()` instance. `t` translates, and `te` tells whether a subject has a translation.
- **`session`**: the `useSessionStore()` store. It supplies `tenantAbility.rules`, `platformAbility.rules` and `secondFactorRequired`.
- **`groups`** (computed): builds two groups, `tenant` and `platform`, each from `permissionsOf(<ability>.rules)`. Groups with no lines are dropped.
- **`subjectLabel(subject)`**: returns `permission-subject.<Subject>` if that key exists. Otherwise it returns the raw subject name, so a subject unknown to this build still shows.
- **`actionsText(line)`**: joins the line's actions, translated via `permission-action.<action>`, with `", "`. Actions marked `ownOnly` are wrapped with `profile-permissions.action-own-only`.
- **Template**: a `v-card` (`data-test="profile-permissions"`) with a title and intro. It shows an optional second-factor warning (`data-test="permissions-second-factor"`). Below that is one `<section>` per group (`permissions-<id>`) containing `DefinitionRow`s (`data-test="permission-row"`, `data-subject`).

## Relationships
- `src/modules/account/domain/permission-list.ts`: supplies `permissionsOf` and the `PermissionLine` type. It turns raw ability rules into per-subject lines with `actions` (each `{ action, ownOnly }`).
- `src/modules/account/views/Profile.vue`: the neighbor listed in the graph. This file's content doesn't show how it uses the component.
- `src/modules/account/tests/profile-permissions.spec.ts`: the spec neighbor. The `data-test` hooks on the card, groups and rows are presumably the selectors it uses, but the file doesn't confirm this.

## Notes
- The component also imports the session store from `@/infrastructure/session.ts` and `DefinitionRow` from `@/ui/molecules/DefinitionRow.vue`. These are outside the listed neighbors. The store is the source of both rule sets and the `secondFactorRequired` flag. `DefinitionRow` renders each subject and actions pair.
- The whole card is hidden unless at least one group is non-empty or `session.secondFactorRequired` is true. So an account with no rules but a pending authenticator setup still sees the card, with only the warning.
- Subject names follow the same scheme as `figure.<key>` on the admin overview: the owning module words the subject, and the raw name is the fallback.
- Action labels have no fallback. `permission-action.<action>` is always passed to `t` directly.
