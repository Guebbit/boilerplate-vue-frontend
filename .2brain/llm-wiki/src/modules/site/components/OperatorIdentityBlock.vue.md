---
source: src/modules/site/components/OperatorIdentityBlock.vue
source_sha256: e2471c0dc8177d3f53fe1838d3d607bec1b6fad7e5229e410276f47c5edb6f9d
context_sha256: 4302c3793d927d0562a552e88268ca0bedbc36446ae7cc91bb5a362bae6fc8d5
generated_at: 2026-12-14T11:09:14.196904+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/OperatorIdentityBlock.vue

## Purpose
Renders the site operator's identity (who runs the site) as a definition list. Data comes from the `operator` field of `GET /config`. It exists to meet legal disclosure duties: e-Commerce Directive Art. 5 (easily, directly and permanently accessible provider info) and GDPR Art. 13(1)(a) (controller identity). It is shown on the Terms, Legal notice and Privacy pages. It reads the core config, so it works without a shop.

## Key elements
- `<script setup>` with no props or emits. The component is self-contained.
- `loadConfig()` is called at setup. It dedupes against the boot-time load, so a page opened directly can render before that request has answered. It never rejects, which is why the floating-promise lint rule is disabled on that line.
- `operator` (computed): `publicConfig.value?.operator`, or `undefined` while the config is unknown.
- `addressLine` (computed): `formatAddressLine(operator.value) ?? ''`, the address on one line like a letter head.
- Template: a `<dl data-test="operator-identity">` rendered only when `operator` exists. It contains `DefinitionRow`s with i18n labels under `operator-identity.*`.
  - Always shown: legal name, address, and email (as a `mailto:` link).
  - Shown only when set: phone, VAT number, trade register, registration number.

## Relationships
- Used by `src/modules/site/views/LegalPage.vue` and `src/modules/site/views/PrivacyPage.vue`. The header comment says the Terms page uses it too.
- `src/modules/site/index.ts` is a graph neighbor of the component.
- Covered by `src/modules/site/tests/operator-identity-block.spec.ts`. The `data-test="operator-identity"` attribute is the test hook.

## Notes
- It renders nothing until the config has loaded, so there is no loading state.
- Phone, VAT number, trade register and registration number are optional. Legal name, address and email are rendered whenever `operator` exists.
- The header comment lists "legal name, address, email, VAT number and, when set, the phone, trade register and its number". The template guards VAT number with `v-if` like the other optional fields.
