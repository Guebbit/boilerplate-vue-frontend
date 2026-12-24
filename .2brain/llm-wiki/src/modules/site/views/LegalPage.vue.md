---
source: src/modules/site/views/LegalPage.vue
source_sha256: 43a55398799f5b8d5b104bb6317ccde71b9b977727f0c8583930af4f5dc8be7c
context_sha256: 54f83208d8d12eb115e4ceb541ee094d9f94e15c1761b0629e3404127277f7a1
generated_at: 2026-12-24T23:21:53.602745+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/views/LegalPage.vue

## Purpose
The Legal notice page of the site module. It shows who the operator is, with a one-line introduction and the operator identity block. The identity comes from `GET /config`, so a deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page has no prose of its own beyond the introduction.

## Key elements
- **Named component block** (`export default { name: 'LegalPage' }`): gives the SFC a stable name for devtools and `<KeepAlive>`. It is needed because `<script setup>` cannot declare a name.
- **`t`** from `useI18n()`: translates the intro text (`static-pages.legal.intro`).
- **Template**: a `#static-page-legal` wrapper holding a `v-card` (`narrow-column max-w-2xl p-8`). The card contains, in order:
  - `LegalPlaceholder` (`page="legal"`), shown only when `publicConfig` is loaded and has no `operator`.
  - The intro paragraph.
  - `OperatorIdentityBlock`.
  - `StaticPageLinks` (`current="legal"`).

## Relationships
- **`OperatorIdentityBlock.vue`** (`../components/`): rendered with no props and renders the operator identity.
- **`legal-page.spec.ts`** (`../tests/`): the test spec for this page.

## Notes
- The placeholder (the red box) appears only when `publicConfig` is truthy and its `operator` is falsy. While the config is not loaded yet, it is not shown.
