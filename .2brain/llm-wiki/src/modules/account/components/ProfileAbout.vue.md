---
source: src/modules/account/components/ProfileAbout.vue
source_sha256: a4f9c3b880999f558156abdc5f0fa571c0864ecfd98690da8436fbdbb7b41e13
context_sha256: 91ed47afb1c64a7ea16223ae6036a6c1ccbdeb97ea655ee63e903da771c11f46
generated_at: 2026-12-14T10:07:58.389669+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileAbout.vue

## Purpose
A read-only "About" card on the account profile page. It shows what the account is: its role, creation and verification dates, the Terms version and date it accepted, and its statistics (analytics) consent answer. It reads the profile the page has already loaded and renders nothing while there is no profile.

## Key elements
- **Named script block**: `export default { name: 'ProfileAbout' }` gives the component a stable name for devtools and `<KeepAlive>`. `<script setup>` cannot declare a name itself.
- **`profile`**: taken from `useAccountProfileStore()` via `storeToRefs`.
- **`analyticsConsentText`** (computed): the localized yes/no answer, with the date appended through `profile-about.consent-dated` when `analyticsConsentAt` exists. It returns `undefined` if `analyticsConsent` is `undefined`, which hides the row.
- **Template**: a `v-card` (`data-test="profile-about"`, only when `profile` is set) containing a `<dl>` of `DefinitionRow`s:
  - Role: `profile.role`, falling back to `profile-about.role-customer`. Test id `profile-about-role`.
  - Created: `formatDateTime(createdAt)`. Test id `profile-about-created`.
  - Verified: `formatDateTime(verifiedAt)`, or `profile-about.not-verified` if unset.
  - Terms: shown only when both `termsAcceptedAt` and `termsVersion` are set.
  - Analytics: shown only when `analyticsConsentText` is defined.

## Relationships
- **`src/modules/account/stores/profile.ts`**: supplies `useAccountProfileStore` and its `profile` state. The component only reads it.
- **`src/modules/account/views/Profile.vue`**: the page that loads the profile and hosts this card.
- **`src/modules/account/tests/profile-about.spec.ts`**: tests the component. The `data-test` attributes above are probably what it targets.
- **Other dependencies** (not graph neighbors): `DefinitionRow` for the rows, a date formatter (`formatDateTime`) for dates, and `vue-i18n` for all labels under the `profile-about.*` keys.

## Notes
- The consent date changes on a refusal as well as an acceptance, so it is the date of the latest answer.
- Consent is hidden when never answered (`undefined`). An explicit "no" still displays.
