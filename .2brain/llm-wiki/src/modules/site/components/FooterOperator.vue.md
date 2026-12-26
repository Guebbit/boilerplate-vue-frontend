---
source: src/modules/site/components/FooterOperator.vue
source_sha256: a1d1d2289c8744e65302da6277564c2dc45e6761c6e473d408082a487d2ad9d0
context_sha256: 54253aeafa1fc4ec9d6846805f7c7af4a8a1b9e80b2ae2367d0cba258a52150a
generated_at: 2026-12-24T23:21:44.796773+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/FooterOperator.vue

## Purpose
A Vue single-file component that renders the footer's operator line on every page. The line reads "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for e-Commerce Directive Art. 5 compliance, and Italy also wants the VAT number visible. It is contributed to the shell's `app-footer` slot.

## Key elements
- **`<script setup lang="ts">`**: the component's whole logic.
- **`loadConfig()` call**: runs at setup, so a page opened directly still triggers the config request. It dedupes against the boot-time load. It is called with `void`, and an ESLint disable comment notes that `loadConfig` never rejects: it logs and leaves the config empty.
- **`operatorLine` (computed)**: builds the text with vue-i18n.
  - With a `vatNumber`, it uses the `footer.operator` message with `legalName` and `vatNumber`.
  - Without one, it uses the `footer.operator-no-vat` message with `legalName`, falling back to `''`.
- **Template**: a `<p data-test="footer-operator">` styled `w-full text-center opacity-80`. It is rendered only when `publicConfig?.operator` is truthy.

## Relationships
- **`src/modules/site/index.ts`**: the site module's entry point. The header comment says this component is contributed to the shell's `app-footer` slot.
- **`src/modules/site/tests/footer-operator.spec.ts`**: the spec for this component.

## Notes
- The component reads its data from `loadConfig` and `publicConfig` in `@/infrastructure/config.ts` (the `operator` value comes from `GET /config`) and resolves its text with `useI18n().t`.
- The component draws nothing until the config has loaded, and nothing while `operator` is unset.
- The `data-test="footer-operator"` attribute is the hook for tests.
