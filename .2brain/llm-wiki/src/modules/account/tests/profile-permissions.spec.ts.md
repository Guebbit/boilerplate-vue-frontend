---
source: src/modules/account/tests/profile-permissions.spec.ts
source_sha256: ea9aec19c2920b7ed15ec423c4fc8b351cb283005a51214ee61fdf5a4f3db634
context_sha256: 12a6452c6ecacccb219e3fae48e219365a3f0354734ba2a8a776696d3d3c3bd9
generated_at: 2026-12-24T23:35:35.581838+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-permissions.spec.ts

## Purpose
Vitest spec for the `ProfilePermissions` card. The card lists the rules the server published, one row per subject. A subject its owning module worded shows in words. A subject nobody worded shows as the contract spells it. The spec also covers when the installation group and the second-factor notice appear.

## Key elements
- `wireModulesIntoCore()`: called at module load so module-provided wording is registered before any mount.
- `mountCard()`: mounts `ProfilePermissions` with the `vuetify` and `i18n` plugins over whatever the session store holds at that moment.
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())` and awaits `loadLocale('en')`.
- Tests drive state through `useSessionStore().setAbilities(...)`, passing `tenant` rules, optional `platform` rules and `secondFactorRequired`. Rules are tuples of action, subject and an optional condition such as `{ userId: 'u1' }`.
- Test cases:
  - One `[data-test=permission-row]` per subject. `data-subject` carries the subject name, `dt` holds the label and `dd` holds the actions. `Note` renders as "Notes" with "read, edit". `User` renders as "Accounts" with "read (your own only)".
  - The `Account` subject is labeled "Your account" and `write` renders as "change". With a `userId` condition the text reads "(your own only)". `PersonalToken` is labeled "Personal tokens".
  - An unworded subject (`Unworded`) shows its raw name with the plain action ("read").
  - `[data-test=permissions-platform]` is absent without platform rules and present with them. `[data-test=permissions-tenant]` is present when tenant rules exist.
  - `[data-test=permissions-second-factor]` contains "authenticator app" when `secondFactorRequired` is true.
  - With no rules, `[data-test=profile-permissions]` is not rendered.

## Relationships
- Tests `src/modules/account/components/ProfilePermissions.vue`, the component it mounts.
- Imports `wireModulesIntoCore` from `tests/support/unit/wire-modules.ts`. Calling it is what makes the owner-worded labels ("Notes", "Accounts", and so on) resolve.

## Notes
- The tests assert on English strings, so they depend on the `en` locale being loaded in `beforeEach`.
- Only the `en` locale is loaded.
- The Pinia store is recreated for each test, so session state does not leak between tests. The "no rules" test relies on this.
- Selectors use `data-test` attributes, which are part of the component's testing contract.
