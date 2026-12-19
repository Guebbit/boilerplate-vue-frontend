---
source: src/modules/site/views/LegalPage.vue
source_sha256: 43a55398799f5b8d5b104bb6317ccde71b9b977727f0c8583930af4f5dc8be7c
context_sha256: 54f83208d8d12eb115e4ceb541ee094d9f94e15c1761b0629e3404127277f7a1
generated_at: 2026-12-19T06:22:35.162838+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/views/LegalPage.vue

## Purpose
The Legal notice page of the site. It shows who the operator is in full. The operator identity comes from the backend's `GET /config`, so a deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page has no prose of its own beyond a one-line introduction.

## Key elements
- **Named component block**: a plain `<script>` block exports `{ name: 'LegalPage' }`. This gives the SFC a stable name for devtools and `<KeepAlive>`, since `<script setup>` cannot declare one.
- **`<script setup>`**: gets `t` from `useI18n()` and imports `publicConfig` from `src/infrastructure/config.ts`.
- **Template**: a `#static-page-legal` wrapper holding a `v-card` (`narrow-column max-w-2xl p-8`). Inside the card, in order:
  - `LegalPlaceholder` with `page="legal"`. It renders only when `publicConfig` is loaded and has no `operator`.
  - A paragraph with the `static-pages.legal.intro` translation.
  - `OperatorIdentityBlock`.
  - `StaticPageLinks` with `current="legal"`.

## Relationships
- **`src/modules/site/components/OperatorIdentityBlock.vue`**: rendered with no props. It presumably shows the operator identity itself, since this page passes it nothing.
- **`src/modules/site/tests/legal-page.spec.ts`**: the spec for this page.

## Notes
- The placeholder condition is `publicConfig && !publicConfig.operator`. While `publicConfig` is still unset, the placeholder does not show.
- `LegalPlaceholder` (a red box saying what operator data is missing while the backend has no operator) and `StaticPageLinks` (links to the other static pages, with `current="legal"` marking this one) are imported from `@/ui/molecules/`.
