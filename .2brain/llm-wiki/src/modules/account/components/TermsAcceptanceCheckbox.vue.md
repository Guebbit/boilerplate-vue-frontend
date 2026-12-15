---
source: src/modules/account/components/TermsAcceptanceCheckbox.vue
generated_at: 2026-12-14T10:10:47.115572+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/TermsAcceptanceCheckbox.vue

## Purpose
An unticked "I accept the Terms and have read the privacy notice" checkbox, shared by the signup page and the password-reset page. The password-reset page asks for it when the account has no Terms record, such as the setup page of a staff-created account. The holder's own tick is the record, so the component never pre-ticks the box.

## Key elements
- **`accepted`**: `defineModel<boolean>` with a default of `false`. This is the `v-model` for the checkbox state.
- **`privacyLink`**: a computed that calls `localizedLinkIfRouted(router, 'StaticPrivacy')`. It returns `undefined` when the build has no `site` module.
- **Template**: a `v-checkbox` whose label is an `i18n-t` using the keypath `signup-page.text-terms`. The `#terms` slot holds a `RouterLink` to `StaticTerms`, built with `routerLinkI18n`. The `#privacy` slot holds a `RouterLink` when `privacyLink` is set, and plain text otherwise. Link text comes from `static-pages.terms.title` and `static-pages.privacy.title`.

## Relationships
- **`src/modules/account/views/Signup.vue`** and **`src/modules/account/views/PasswordResetConfirm.vue`**: both use this component as a consumer.
- **`src/modules/account/index.ts`**: the module entry point, a graph neighbor of this file. Nothing in this file shows how the two interact.

## Notes
- `site` is not a dependency of the account module. The privacy link is therefore looked up through the router at runtime instead of being hard-coded, and it degrades to plain text when the route is absent. The Terms link is not guarded this way.
- The links use `@click.stop` so that clicking one doesn't also toggle the checkbox, because Vuetify makes the whole label clickable.
- Attributes such as `data-test` and the field-error props fall through to the underlying `v-checkbox`.
- Link building relies on the helpers `routerLinkI18n` (from `@/i18n/router-link.ts`) and `localizedLinkIfRouted` (from `@/kernel/route-link.ts`).
