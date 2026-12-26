---
source: src/modules/account/components/ProfilePermissions.vue
source_sha256: 14d33f7c1bc67a876813fa93a447f9dc70d8588c7a36fbe2fe9f46a27ff10fc3
context_sha256: 4e8a7aa43c80df74cd60850d56ab972e95eca1f77b47bde8f5face1b0a59a261
generated_at: 2026-12-24T23:31:52.522870+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfilePermissions.vue

## Purpose
A read-only profile card that lists what the signed-in account may do, one line per subject, based on the ability rules the server published to the session. It grants nothing; the server re-checks every write. It renders nothing when there are no permissions and no pending second-factor requirement.

## Key elements
- **Named script block**: a plain `<script>` that sets `name: 'ProfilePermissions'`. `<script setup>` can't declare a name, so this gives devtools and `<KeepAlive>` a stable one.
- **`i18n`** (`useI18n()`): provides `t`, and `te` to check whether a translation key exists.
- **`session`** (`useSessionStore()`): supplies `tenantAbility.rules`, `platformAbility.rules` and `secondFactorRequired`.
- **`groups`** (computed): builds two groups, `tenant` and `platform`, by running each rule set through `permissionsOf`. Groups with no lines are dropped.
- **`subjectLabel(subject)`**: returns `permission-subject.<Subject>` when that key exists. Otherwise it returns the raw subject name, so a subject this build doesn't know still shows.
- **`actionsText(line)`**: joins a line's actions into a comma-separated string. Each action is translated via `permission-action.<action>`. Own-only actions are wrapped with `profile-permissions.action-own-only`.
- **Template**: a `v-card` (`data-test="profile-permissions"`) with a title, an intro, and an optional warning (`profile-permissions.second-factor`, `data-test="permissions-second-factor"`) shown while `session.secondFactorRequired` is true. Below these is one `<section>` per group (`data-test="permissions-<id>"`). Each section holds a `<dl>` of `DefinitionRow` components (`data-test="permission-row"`, with a `data-subject` attribute).

## Relationships
- **`src/modules/account/domain/permission-list.ts`**: supplies `permissionsOf` and the `PermissionLine` type. They turn raw rules into per-subject lines of `{ subject, actions: [{ action, ownOnly }] }`.
- **`src/modules/account/views/Profile.vue`**: the neighbouring profile view, which is the likely host of this card.
- **`src/modules/account/tests/profile-permissions.spec.ts`**: the spec for this component. It presumably targets the `data-test` hooks above.

## Notes
- Subject names use the same lookup-with-fallback approach as `figure.<key>` on the admin overview. Each owning module words its own subjects under `permission-subject.*`.
- Action labels have no fallback: `permission-action.<action>` is passed straight to `t`, so an action without a translation will show its missing-key behaviour.
- The card still shows when there are no groups but `secondFactorRequired` is true, so it can display only the warning.
