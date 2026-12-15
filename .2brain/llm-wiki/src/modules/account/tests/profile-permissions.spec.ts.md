---
source: src/modules/account/tests/profile-permissions.spec.ts
source_sha256: bb378dcb29f655601f35e02ae1cb143d6b1be0d943026a4b0eaa1195a67c22c8
context_sha256: 12a6452c6ecacccb219e3fae48e219365a3f0354734ba2a8a776696d3d3c3bd9
generated_at: 2026-12-14T10:27:05.315640+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-permissions.spec.ts

## Purpose
Vitest spec for the `ProfilePermissions` card. It checks how the card renders the permission rules the server published (held in the session store): one row per subject, worded by the owning module or falling back to the contract's raw subject name. It also checks that the installation group and the second-factor notice appear only in the right circumstances.

## Key elements
- `mountCard()`: mounts `ProfilePermissions` with the `vuetify` and `i18n` plugins over the current session state.
- `beforeEach`: installs a fresh Pinia and loads the `en` locale via `loadLocale('en')`.
- Tests under `describe('ProfilePermissions')`, driven by `useSessionStore().setAbilities(...)`:
  - **Row per subject:** rows (`[data-test=permission-row]`, with a `data-subject` attribute) come out as `Note` → "Notes: read, edit" and `User` → "Accounts: read (your own only)". The `User` rule has a `{ userId }` condition.
  - **Unworded subject:** `Unworded` is shown as "Unworded: read".
  - **Platform rules absent:** `permissions-tenant` is present and `permissions-platform` is absent.
  - **Platform rules present:** with a `platform` rule, `permissions-platform` is present.
  - **Second factor:** with `secondFactorRequired: true`, `permissions-second-factor` contains "authenticator app".
  - **No rules:** `profile-permissions` is not rendered at all.

## Relationships
- Mounts `src/modules/account/components/ProfilePermissions.vue`, the component under test. Its `data-test` hooks are the contract for these assertions.
- Calls `wireModulesIntoCore()` from `tests/support/unit/wire-modules.ts` once at module load. That is presumably where the module-supplied subject wording ("Notes", "Accounts") gets registered, though the helper's body isn't shown here.

## Notes
- Assertions read English text, so the locale must be loaded before each test. `beforeEach` returns the `loadLocale` promise, so Vitest waits for it.
- Rows are located by `data-test` and `data-subject` attributes rather than by CSS or text.
- Each test seeds the session through `setAbilities`, and Pinia is recreated per test, so no state carries over.
