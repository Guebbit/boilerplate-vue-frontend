---
source: src/modules/site/components/FooterOperator.vue
generated_at: 2026-12-19T04:32:47.410798+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/FooterOperator.vue

## Purpose
Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for legal compliance (e-Commerce Directive Art. 5, and Italy's requirement that the VAT number be visible). The data comes from the public config (`GET /config`, `operator`). It is contributed to the shell's `app-footer` slot.

## Key elements
- **`<script setup lang="ts">`**: the component has no props or emits.
- **`t` (from `useI18n`)**: translates the line.
- **`loadConfig()`**: imported from `@/infrastructure/config.ts` and called once at setup, deliberately not awaited. It dedupes against the boot-time config load, so a page opened directly still gets the config. The ESLint floating-promise rule is disabled for it because `loadConfig` never rejects. It logs and leaves the config empty instead.
- **`publicConfig`**: the reactive config, also imported from `@/infrastructure/config.ts`.
- **`operatorLine` (computed)**: uses the `footer.operator` message with `legalName` and `vatNumber` when `operator.vatNumber` is set. Otherwise it uses `footer.operator-no-vat` with `legalName` only, falling back to `''`.
- **Template**: a `<p data-test="footer-operator">` styled `w-full text-center opacity-80`. It renders only when `publicConfig?.operator` exists.

## Relationships
- **`src/modules/site/index.ts`**: the site module, which contributes this component to the shell's `app-footer` slot.
- **`src/modules/site/tests/footer-operator.spec.ts`**: the spec for this component. It can target the `data-test="footer-operator"` hook.

## Notes
- The component draws nothing until the config has loaded, and nothing while `operator` is unset.
- The "©" and "·" separators are not in this file. They presumably live in the `footer.operator` and `footer.operator-no-vat` translation strings.
