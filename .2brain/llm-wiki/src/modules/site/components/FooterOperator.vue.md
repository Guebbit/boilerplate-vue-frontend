---
source: src/modules/site/components/FooterOperator.vue
generated_at: 2026-12-14T11:09:03.303027+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/FooterOperator.vue

## Purpose
Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists to satisfy the e-Commerce Directive Art. 5 disclosure requirement, and Italy's expectation that the VAT number is visible. The data comes from `GET /config` (`operator`). It is contributed to the shell's `app-footer` slot.

## Key elements
- **`<script setup>` component**: it has no props and no exports.
- **`t` (from `useI18n`)**: translates the line using the keys `footer.operator` (with `legalName` and `vatNumber`) and `footer.operator-no-vat` (with `legalName`).
- **`void loadConfig()`**: called at setup so the config is requested. It dedupes against the boot-time load, which matters when a page is opened directly and renders before that request has answered. The ESLint floating-promise rule is disabled on this line because `loadConfig` never rejects (it logs and leaves the config empty).
- **`operatorLine` (computed)**: uses `footer.operator` when `publicConfig.value.operator.vatNumber` is set. Otherwise it uses `footer.operator-no-vat`, with the legal name falling back to `''`.
- **Template**: a `<p data-test="footer-operator">` styled `w-full text-center opacity-80`. It renders only when `publicConfig?.operator` is truthy, so nothing is drawn before the config loads or when no operator is set.

## Relationships
- **`src/modules/site/index.ts`**: the site module, which contributes this component to the shell's `app-footer` slot.
- **`src/modules/site/tests/footer-operator.spec.ts`**: the spec for this component. It can locate the element via the `data-test="footer-operator"` attribute.

## Notes
- The "©" and "·" separators are not in the component. They must come from the `footer.operator` translation string, so the layout of the line is controlled by the i18n messages.
- The `v-if` is on `publicConfig?.operator`, so an operator object with an empty legal name still renders the `<p>`.
- Config comes from `loadConfig` and the reactive `publicConfig` in `@/infrastructure/config.ts`.
