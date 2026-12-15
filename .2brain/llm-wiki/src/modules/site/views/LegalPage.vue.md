---
source: src/modules/site/views/LegalPage.vue
generated_at: 2026-12-15T05:22:56.180120+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/views/LegalPage.vue

## Purpose
The Legal notice page. It shows who the operator is in full. The identity comes from `GET /config`, so a deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page has only a one-line introduction of its own. If the backend has no operator, a red placeholder box says what is missing.

## Key elements
- **Named component block** (`export default { name: 'LegalPage' }`): gives the SFC a stable name for devtools and `<KeepAlive>`. A separate `<script>` block is needed because `<script setup>` cannot declare a name.
- **`t`** (from `useI18n()`): translates the intro text, key `static-pages.legal.intro`.
- **Template**: a root `<div id="static-page-legal">` wraps a `v-card` (`narrow-column max-w-2xl p-8`). Inside it, in order:
  - `LegalPlaceholder` (`page="legal"`), shown only when `publicConfig && !publicConfig.operator`.
  - The intro paragraph.
  - `OperatorIdentityBlock`.
  - `StaticPageLinks` (`current="legal"`).

## Relationships
- **`src/modules/site/components/OperatorIdentityBlock.vue`**: renders the operator identity details. It is used with no props.
- **`src/modules/site/tests/legal-page.spec.ts`**: the spec for this page.

## Notes
- The placeholder only appears once `publicConfig` has loaded and has no `operator`. While `publicConfig` is falsy, no placeholder is shown.
- The intro and `OperatorIdentityBlock` render whether or not an operator exists.
- The page also imports `LegalPlaceholder` and `StaticPageLinks` from `@/ui/molecules/`, and `publicConfig` from `@/infrastructure/config.ts`. These are not graph neighbors.
