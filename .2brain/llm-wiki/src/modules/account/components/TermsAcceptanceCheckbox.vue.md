---
source: src/modules/account/components/TermsAcceptanceCheckbox.vue
source_sha256: c9ca615984bcf8d207b0faf96e1a638214247af42eb904e89086cac8391ad484
context_sha256: 6c46fd221e8d5d9e20fb37adfd56427160441ac2abb1723b822c90095d0f3c4d
generated_at: 2026-12-19T06:11:50.460830+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/TermsAcceptanceCheckbox.vue

## Purpose
An unticked "I accept the Terms and have read the privacy notice" checkbox, shared by the signup page and the password-reset page. The password-reset page asks for it when the account has no Terms record, for example the setup page of a staff-created account. The holder's own tick is the record, so the component never pre-ticks it.

## Key elements
- **`accepted`**: a `defineModel<boolean>` with a default of `false`. It is the `v-model` of the inner `v-checkbox`.
- **`privacyLink`**: a computed value, `localizedLinkIfRouted(router, 'StaticPrivacy')`. It is `undefined` when the build has no route for the privacy notice.
- **Template**: a `v-checkbox` whose `#label` slot uses `i18n-t` with the keypath `signup-page.text-terms`. It fills the `#terms` and `#privacy` slots with links.
  - The terms link is a `RouterLink` to `StaticTerms`, built with `routerLinkI18n`. Its text is `static-pages.terms.title`.
  - The privacy link is a `RouterLink` to `privacyLink` when that value exists. Otherwise the privacy title is plain text (`static-pages.privacy.title`).

## Relationships
- `src/modules/account/views/Signup.vue` and `src/modules/account/views/PasswordResetConfirm.vue` use this component. These are the two consumers named in the file's module doc.
- `src/modules/account/index.ts` is a neighbor in the module graph. Nothing in this file shows how it relates to the component.
- It also imports `routerLinkI18n` and `localizedLinkIfRouted` from helper modules, and uses `vue-router` and `vue-i18n`.

## Notes
- The `site` module is not a dependency of this module. The privacy link is therefore looked up through the router at runtime instead of being imported. The terms link is always rendered.
- The links use `@click.stop` so that clicking one doesn't also toggle the checkbox. Vuetify makes the whole label clickable.
- Attributes such as `data-test` and the field-error props fall through to the checkbox.
- The label text reuses the `signup-page.text-terms` key, even when the component is shown on the password-reset page.
