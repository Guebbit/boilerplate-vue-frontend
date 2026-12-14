---
source: src/modules/site/views/LegalPage.vue
generated_at: 2026-12-14T08:28:54.770955+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/views/LegalPage.vue

## Purpose
The Legal notice page of the site. It shows who the operator is, using identity data that comes from the backend's `GET /config` (set once via `NODE_LEGAL_*` on the deployment), so every page that displays the operator stays consistent. The page has no prose of its own beyond a one-line introduction.

## Key elements
- **Named component block** (`export default { name: 'LegalPage' }`): gives the SFC a stable `name` for devtools and `<KeepAlive>`. It is needed because `<script setup>` cannot declare a name.
- **`useI18n()` / `t`**: used to render the introduction text from the key `static-pages.legal.intro`.
- **Template**: a `#static-page-legal` wrapper containing a `v-card` (`narrow-column max-w-2xl p-8`) with, in order:
  - `LegalPlaceholder` (page `"legal"`), rendered only when `publicConfig` is loaded and `publicConfig.operator` is falsy. This is the red box that says what is missing.
  - The intro paragraph.
  - `OperatorIdentityBlock`.
  - `StaticPageLinks` with `current="legal"`.

## Relationships
- **`src/modules/site/components/OperatorIdentityBlock.vue`**: rendered as the body of the page and shows the operator identity. It takes no props from this page.
- **`src/modules/site/tests/legal-page.spec.ts`**: the spec associated with this view.

## Notes
- The placeholder condition is `publicConfig && !publicConfig.operator`. While `publicConfig` is not yet available, no placeholder is shown. It only appears once config is loaded and has no operator.
- `publicConfig` is imported from `@/infrastructure/config.ts`, and `LegalPlaceholder` and `StaticPageLinks` come from `@/ui/molecules/`. These are shared pieces used by the page, not graph neighbors of this file.
