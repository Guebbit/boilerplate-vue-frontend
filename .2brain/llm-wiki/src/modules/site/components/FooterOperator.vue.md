---
source: src/modules/site/components/FooterOperator.vue
source_sha256: a1d1d2289c8744e65302da6277564c2dc45e6761c6e473d408082a487d2ad9d0
context_sha256: 54253aeafa1fc4ec9d6846805f7c7af4a8a1b9e80b2ae2367d0cba258a52150a
generated_at: 2026-12-24T23:42:51.812679+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/FooterOperator.vue

## Purpose
Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for legal compliance (e-Commerce Directive Art. 5; Italy also wants the VAT number visible). The component is contributed to the shell's `app-footer` slot.

## Key elements
- **`<script setup>`**: uses `useI18n` for translation and `loadConfig` / `publicConfig` from `src/infrastructure/config.ts` for data.
- **`loadConfig()` call**: runs at setup, fire-and-forget (`void`). It dedupes against the boot-time config load, so a page opened directly can render before that request has answered. The eslint floating-promise rule is disabled on this line because `loadConfig` never rejects. It logs and leaves the config empty.
- **`operatorLine` (computed)**: if `publicConfig.operator.vatNumber` is set, it uses the `footer.operator` message with `legalName` and `vatNumber`. Otherwise it uses `footer.operator-no-vat` with `legalName`, falling back to `''`.
- **Template**: a `<p data-test="footer-operator">` with classes `w-full text-center opacity-80`. It is rendered only when `publicConfig?.operator` is truthy.

## Relationships
- `src/modules/site/index.ts`: the site module, which per the file's header comment contributes this component to the shell's `app-footer` slot.
- `src/modules/site/tests/footer-operator.spec.ts`: the spec for this component. The `data-test="footer-operator"` attribute is the natural hook for it.

## Notes
- It draws nothing until the config has loaded, and nothing while `operator` is unset.
- The operator data comes from `GET /config` (`operator`), read through `src/infrastructure/config.ts`.
- Text comes from the i18n keys `footer.operator` and `footer.operator-no-vat`. The "©" and "·" formatting lives in those translations, not in this file.
