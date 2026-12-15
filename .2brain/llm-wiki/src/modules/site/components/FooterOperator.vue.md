---
source: src/modules/site/components/FooterOperator.vue
generated_at: 2026-12-15T05:22:05.682680+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/FooterOperator.vue

## Purpose
Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for legal disclosure (e-Commerce Directive Art. 5, and Italy's expectation that the VAT number be visible). The data comes from the public config (`GET /config`, `operator`). The component is contributed to the shell's `app-footer` slot.

## Key elements
- `<script setup>` component with no props and no emits.
- `useI18n().t`: translates the line using the keys `footer.operator` (with `legalName` and `vatNumber`) and `footer.operator-no-vat` (with `legalName`).
- `loadConfig()`: called on setup and deliberately not awaited. It dedupes against the boot-time config load, so a page opened directly can render before that request has answered. A lint-disable comment notes that it never rejects (it logs and leaves the config empty).
- `operatorLine` (computed): picks the VAT variant when `publicConfig.value.operator.vatNumber` is truthy. Otherwise it uses the no-VAT variant, with the legal name falling back to `''`.
- Template: a `<p data-test="footer-operator">` with classes `w-full text-center opacity-80`. It renders only when `publicConfig?.operator` is set, so it draws nothing before the config loads or when no operator is configured.

## Relationships
- `src/modules/site/index.ts`: a neighbor in the dependency graph. Per the module doc comment, the component is contributed to the shell's `app-footer` slot.
- `src/modules/site/tests/footer-operator.spec.ts`: the spec for this component. The `data-test="footer-operator"` attribute is the hook it can use to find the element.

## Notes
- The empty states depend on the config, not on this component's own state. Until the config arrives, or if `operator` is absent, the whole `<p>` is omitted.
- The `data-test` attribute is part of the test contract, so renaming it would break selectors that rely on it.
- Config values come from `loadConfig` and `publicConfig` in `@/infrastructure/config.ts`.
