---
source: src/modules/account/views/TermsPage.vue
generated_at: 2026-12-14T10:35:46.424436+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/TermsPage.vue

## Purpose
Dedicated terms-of-service page for the account module. It is its own component rather than a generic paragraph renderer because legal copy needs its own structure. The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder box that the operator must replace before going live.

## Key elements
- **Named script block** – a plain `<script>` exporting `name: 'TermsPage'`, giving the SFC a stable name for devtools and `<KeepAlive>` (`<script setup>` cannot declare one).
- **`contributions`** – `useSlot('terms-sections')`. Each entry is a component that renders one or more list items. They are shown as a `<ul data-test="terms-checklist">` inside the placeholder, but only when at least one module contributes.
- **`operatorIdentity`** – `useSlot('operator-identity')`. Each entry is a component rendered below the placeholder, where the page says who runs the site.
- **Version line** – `<p data-test="terms-version">`, rendered only when `publicConfig` is set. It uses the i18n key `static-pages.terms.version` with `publicConfig.termsVersion`.
- **Template** – a `<v-card>` inside `#static-page-terms`, containing `LegalPlaceholder` (`page="terms"`), the operator identity blocks, the version line and `StaticPageLinks` (`current="terms"`).

## Relationships
- `src/modules/account/tests/terms-page.spec.ts` – the spec for this page. The `data-test` attributes (`terms-checklist`, `terms-version`) are the likely hooks for it.

## Notes
- On a build where no module fills the `terms-sections` slot, the checklist is omitted entirely.
- The `operator-identity` slot has no fallback. If no module supplies it, nothing is rendered in that position.
- The version line is hidden while `publicConfig` is falsy.
- The page also depends on `LegalPlaceholder` and `StaticPageLinks` (`@/ui/molecules`), `useSlot` (`@/kernel/slots.ts`), `publicConfig` (`@/infrastructure/config.ts`) and `vue-i18n`.
