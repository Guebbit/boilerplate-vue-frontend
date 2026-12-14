---
source: src/modules/site/components/OperatorIdentityBlock.vue
source_sha256: e2471c0dc8177d3f53fe1838d3d607bec1b6fad7e5229e410276f47c5edb6f9d
context_sha256: 4302c3793d927d0562a552e88268ca0bedbc36446ae7cc91bb5a362bae6fc8d5
generated_at: 2026-12-14T08:26:54.480901+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/OperatorIdentityBlock.vue

## Purpose
Renders the site operator's identity as a definition list (`<dl>`): legal name, address, email, and, when set, phone, VAT number, trade register and registration number. The data comes from the `operator` field of `GET /config`. It exists to meet the e-Commerce Directive Art. 5 requirement that this information be "easily, directly and permanently accessible", and the GDPR Art. 13(1)(a) requirement to identify the controller. It is shown on the Terms, Legal notice and Privacy pages. It renders nothing until the config has loaded.

## Key elements
- `<script setup>` component with no props or emits.
- `loadConfig()` is called once at setup, fire-and-forget. It dedupes against the boot-time config load, so a page opened directly can render before that request has answered.
- `operator`: a computed value reading `publicConfig.value?.operator`. It is `undefined` while the config is unknown.
- `addressLine`: a computed value built with `formatAddressLine(operator.value)` that puts the address on one line, falling back to `''`.
- Template: a root `<dl data-test="operator-identity">` with `v-if="operator"`. It is built from `DefinitionRow` components whose labels come from the `operator-identity.*` i18n keys.
  - Legal name, address and email always show. The email is a `mailto:` link.
  - Phone, VAT number, trade register and registration number show only when set.

## Relationships
- `src/modules/site/views/LegalPage.vue` and `src/modules/site/views/PrivacyPage.vue` embed this block. The Terms page is also named in the file's own doc comment.
- `src/modules/site/index.ts` is the module entry that groups the site module's pieces.
- `src/modules/site/tests/operator-identity-block.spec.ts` tests the component, most likely through the `data-test="operator-identity"` hook.

## Notes
- It reads the core config rather than any shop data, so it works on a site with no shop.
- The `no-floating-promises` ESLint rule is disabled on the `loadConfig()` call because `loadConfig` never rejects: it logs the error and leaves the config empty. In that case the block simply stays hidden.
- The root element has a fixed `mb-6` bottom margin.
