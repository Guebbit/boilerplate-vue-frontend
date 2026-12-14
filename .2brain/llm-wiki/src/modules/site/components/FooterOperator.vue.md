---
source: src/modules/site/components/FooterOperator.vue
generated_at: 2026-12-14T08:26:43.372668+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/FooterOperator.vue

## Purpose
Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for legal compliance (e-Commerce Directive Art. 5; Italy also wants the VAT number visible). The data comes from `GET /config` (`operator`). The component is contributed to the shell's `app-footer` slot.

## Key elements
- **`t`** (from `useI18n`): translates the line.
- **`loadConfig()`**: called on setup. It dedupes against the boot-time load, so a page opened directly can render before that request has answered. It is called with `void` and an eslint-disable comment because `loadConfig` never rejects (it logs and leaves the config empty).
- **`publicConfig`**: reactive config imported alongside `loadConfig` from `@/infrastructure/config.ts`; the source of the operator data.
- **`operatorLine`** (computed): uses `footer.operator` with `legalName` and `vatNumber` when a VAT number exists. Otherwise it uses `footer.operator-no-vat` with `legalName` only, falling back to `''`.
- **Template**: a `<p data-test="footer-operator">` with classes `w-full text-center opacity-80`. It renders only when `publicConfig?.operator` is set.

## Relationships
- **`src/modules/site/index.ts`**: the site module's entry point. Per the file's header comment, the component is contributed to the shell's `app-footer` slot. The registration itself is not visible in this file.
- **`src/modules/site/tests/footer-operator.spec.ts`**: the spec for this component. The `data-test="footer-operator"` attribute is the hook for selecting it.

## Notes
- It draws nothing until the config has loaded, and nothing while `operator` is unset, so there is no placeholder or flash of empty text.
- The `footer.operator` and `footer.operator-no-vat` i18n keys must exist in the translations. The "©" and "·" formatting lives in those strings, not in this component.
