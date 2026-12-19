---
source: src/modules/site/components/FooterOperator.vue
generated_at: 2026-12-19T06:22:04.046504+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/FooterOperator.vue

## Purpose
Renders the footer's operator line on every page. It shows "© legal name · VAT number", or just the legal name when the operator has no VAT number. The comment cites e-Commerce Directive Art. 5, and says Italy also wants the VAT number visible. It is contributed to the shell's `app-footer` slot.

## Key elements
- **`t`** (from `useI18n`): translates the line.
- **`loadConfig()`**: called once during setup, fire-and-forget. It dedupes against the boot-time config load, since a page opened directly may render before that request has answered. The eslint-disable comment says it never rejects: it logs and leaves the config empty.
- **`operatorLine`** (computed): uses `footer.operator` with `legalName` and `vatNumber` when a VAT number is present. Otherwise it uses `footer.operator-no-vat` with `legalName`, which falls back to `''`.
- **Template**: a `<p data-test="footer-operator">` styled `w-full text-center opacity-80`. It renders only when `publicConfig?.operator` is set.

## Relationships
- **`src/modules/site/index.ts`**: the module entry. By the file's own comment, the component is contributed to the shell's `app-footer` slot. The registration is not visible in this file.
- **`src/modules/site/tests/footer-operator.spec.ts`**: the spec for this component. The `data-test="footer-operator"` attribute is the likely test hook.

## Notes
- The operator data comes from `GET /config` (`operator`), via `loadConfig` and `publicConfig` imported from `@/infrastructure/config.ts`.
- Nothing is drawn until the config has loaded, or while no operator is configured. The `v-if` hides the whole element in both cases.
- The i18n keys `footer.operator` and `footer.operator-no-vat` must exist in the locale files. This file doesn't define them.
