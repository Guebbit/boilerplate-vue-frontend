---
source: src/modules/site/views/LegalPage.vue
generated_at: 2026-12-19T04:32:57.001419+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/views/LegalPage.vue

## Purpose
The Legal notice page. It shows who the operator is, with the identity taken from the backend's `GET /config` response. A deployment sets that identity once in `NODE_LEGAL_*`, so every page that shows it stays consistent. The page has only a one-line introduction of its own. If the backend has no operator configured, it shows a placeholder box that says what is missing.

## Key elements
- **Named component block** (`export default { name: 'LegalPage' }`): gives the component a stable name for devtools and `<KeepAlive>`. A `<script setup>` block can't declare a name itself.
- **`<script setup>`**: calls `useI18n()` to get `t`, which is used for the intro text.
- **Template**: a root `div#static-page-legal` that wraps a `v-card` with the classes `narrow-column max-w-2xl p-8`. The card contains, in order:
  - `LegalPlaceholder` (`page="legal"`), rendered only when `publicConfig` is loaded and `publicConfig.operator` is falsy.
  - A paragraph with the translation key `static-pages.legal.intro`.
  - `OperatorIdentityBlock`, which renders the operator details.
  - `StaticPageLinks` (`current="legal"`), the links to the other static pages.

## Relationships
- **`src/modules/site/components/OperatorIdentityBlock.vue`**: rendered with no props. It renders the operator identity itself, so this page doesn't read the operator fields.
- **`src/modules/site/tests/legal-page.spec.ts`**: the spec file for this page.

## Notes
- The placeholder condition is `publicConfig && !publicConfig.operator`. Nothing is shown while `publicConfig` is still unset, so the placeholder doesn't flash before config loads.
- The page also imports `publicConfig` (from `@/infrastructure/config.ts`), `LegalPlaceholder` and `StaticPageLinks` (from `@/ui/molecules/`). `publicConfig` is used only for the placeholder check.
- The intro text and the identity block are always rendered, whether or not an operator exists.
