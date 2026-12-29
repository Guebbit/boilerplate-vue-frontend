---
source: src/modules/account/components/TermsAcceptanceCheckbox.vue
source_sha256: 019bd8a9d6ef17b147025e6f275cf86cc0dc23495c9a56d55e18a65a86bbb41c
context_sha256: 6c46fd221e8d5d9e20fb37adfd56427160441ac2abb1723b822c90095d0f3c4d
generated_at: 2026-12-29T05:57:10.715981+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/TermsAcceptanceCheckbox.vue

## Purpose
An unticked "I accept the Terms and have read the privacy notice" checkbox. It is shared by the signup page and the password-reset page. The password-reset page asks for it when the account has no Terms record, such as the setup page of a staff-created account. The user's own tick is the record, and the component never pre-ticks the box. Attributes such as `data-test` and the field-error props fall through to the underlying `v-checkbox`.

## Key elements
- **`accepted`**: a `defineModel<boolean>` with default `false`. It is the `v-model` bound to the `v-checkbox`.
- **`privacyLink`**: a computed value from `localizedLinkIfRouted(router, 'StaticPrivacy')`. It is `undefined` when the build has no `site` module.
- **Label slot**: uses `<i18n-t keypath="signup-page.text-terms">` to insert two links into the translated sentence:
  - `#terms`: a `RouterLink` to the `StaticTerms` route, built with `routerLinkI18n({ name: 'StaticTerms' })`.
  - `#privacy`: a `RouterLink` to `privacyLink` when it exists. Otherwise it shows the privacy title as plain text.
- Link text is `static-pages.terms.title` or `static-pages.privacy.title`, followed by `signup-page.text-new-tab`.

## Relationships
- `views/Signup.vue` and `views/PasswordResetConfirm.vue` both use this component, as described in the module doc comment. The checkbox itself holds no state beyond the `v-model` they bind.
- `src/modules/account/index.ts` is a graph neighbor, but nothing in this file shows how it interacts with it.
- It uses `routerLinkI18n` from `@/i18n/router-link.ts` and `localizedLinkIfRouted` from `@/kernel/route-link.ts` to build the links.

## Notes
- The `site` module is not a dependency of this module. The privacy link is therefore looked up through the router at runtime, with a plain-text fallback.
- The terms link is always rendered as a `RouterLink` to `StaticTerms`, with no existence check.
- Both links open in a new tab (`target="_blank"`, `rel="noopener"`). `@click.stop` stops a link click from also toggling the checkbox, because Vuetify makes the whole label clickable.
- The translation keys come from the `signup-page` namespace even though the component is also used on the password-reset page.
