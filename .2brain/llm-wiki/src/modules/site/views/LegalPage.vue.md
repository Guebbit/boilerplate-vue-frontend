---
source: src/modules/site/views/LegalPage.vue
generated_at: 2026-12-14T11:11:20.653629+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/views/LegalPage.vue

## Purpose
The Legal notice page of the site. It shows who the operator is, using identity data that comes from the backend's `GET /config` (set once via `NODE_LEGAL_*` on the deployment), so every page that displays the identity stays consistent. The page has no prose of its own beyond a one-line introduction.

## Key elements
- **Named component block** (`export default { name: 'LegalPage' }`): gives the SFC a stable `name` for devtools and `<KeepAlive>`. It is needed because `<script setup>` cannot declare a name.
- **`<script setup>`**: gets `t` from `useI18n()` and imports `publicConfig` from `src/infrastructure/config.ts`.
- **Template**: a `#static-page-legal` wrapper containing a `v-card` (`narrow-column max-w-2xl p-8`), which holds:
  - `LegalPlaceholder` with `page="legal"`, shown only when `publicConfig` is loaded and `publicConfig.operator` is falsy. This is the red box that says what is missing.
  - An intro paragraph using the i18n key `static-pages.legal.intro`.
  - `OperatorIdentityBlock`, which renders the operator identity.
  - `StaticPageLinks` with `current="legal"`.

## Relationships
- **`src/modules/site/components/OperatorIdentityBlock.vue`**: rendered with no props in the card. It displays the operator's identity.
- **`src/modules/site/tests/legal-page.spec.ts`**: the spec associated with this page.
- Also uses the shared UI molecules `LegalPlaceholder` and `StaticPageLinks` (imported via `@/ui/molecules`), and reads `publicConfig` from `src/infrastructure/config.ts`.

## Notes
- The placeholder condition is `publicConfig && !publicConfig.operator`. While `publicConfig` is not yet available, the placeholder is not shown.
- The intro and the identity block render regardless of whether an operator is configured.
