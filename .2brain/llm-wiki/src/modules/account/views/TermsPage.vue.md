---
source: src/modules/account/views/TermsPage.vue
source_sha256: eb74db3d4b9d23de2e664b3657f09fdc026da44c02a0de648a247ffb9cc2ff4a
context_sha256: 6d3659dfb502ff85c853bf7dda6f84dd89b13164c0dc2dbd654a3eb41af5b860
generated_at: 2026-12-24T23:37:26.170293+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/TermsPage.vue

## Purpose
Dedicated terms-of-service page. It is its own component, not a shared paragraph renderer, because legal copy needs its own structure (headings, lists, numbered clauses). The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder box that the operator replaces before going live.

## Key elements
- **Named script block**: a plain `<script>` exporting `{ name: 'TermsPage' }`. It gives the SFC a stable name for devtools and `<KeepAlive>`, since `<script setup>` cannot declare one.
- **`t`** (from `useI18n`): translates the version line, using the key `static-pages.terms.version`.
- **`contributions`** (`useSlot('terms-sections')`): the list items each selling module adds to the placeholder box. It is empty on a build without such modules.
- **`operatorIdentity`** (`useSlot('operator-identity')`): blocks that modules supply to say who runs the site.
- **Template**: the root is `#static-page-terms`, containing a `v-card` with these parts in order:
  - `LegalPlaceholder page="terms"`. It wraps a `<ul data-test="terms-checklist">` that renders only when `contributions` is non-empty. Each contribution is rendered as a dynamic component.
  - Each `operatorIdentity` block, rendered as a dynamic component.
  - A `<p data-test="terms-version">` showing `publicConfig.termsVersion`. It renders only when `publicConfig` is truthy.
  - `StaticPageLinks current="terms"`.

## Relationships
- `src/modules/account/tests/terms-page.spec.ts` is the spec for this page. The template's `data-test` hooks (`terms-checklist`, `terms-version`) are the likely test targets.

## Notes
- The page contains no actual legal text. Operators must replace the placeholder before going live.
- Modules extend the page only through the `terms-sections` and `operator-identity` slots. The page itself does not change.
- `publicConfig` (from `@/infrastructure/config.ts`) supplies the terms version, and `useSlot` (from `@/kernel/slots.ts`) is the mechanism for the two slots. `LegalPlaceholder` and `StaticPageLinks` come from `@/ui/molecules/`.
