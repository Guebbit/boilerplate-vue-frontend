---
source: src/modules/site/views/PrivacyPage.vue
source_sha256: 433cf31e5977ab3b37a19182bbceaebaf35d9f19136241b84396aca58cb86e92
context_sha256: 1d411552e09637fe98e8255ee8c1f9e1fbeed5f089f176ab244098c5f03f59a1
generated_at: 2026-12-14T11:11:31.599243+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/views/PrivacyPage.vue

## Purpose
The dedicated privacy-policy page for the site module. It is its own component rather than a shared paragraph renderer because real policy copy needs structure (headings, lists, data-category tables). It composes a legal-text placeholder, operator identity, and a generated cookies/storage table. This repository ships no legal wording, so the operator must supply it.

## Key elements
- **Named script block**: a plain `<script>` exporting `{ name: 'PrivacyPage' }`. It gives the SFC a stable name for devtools and `<KeepAlive>`, since `<script setup>` cannot declare one.
- **`<script setup>`**: only imports child components. It has no state or logic.
- **Template**: a root `<div id="static-page-privacy">` wrapping a `v-card` (`narrow-column max-w-4xl p-8`). The card renders, in order:
  1. `LegalPlaceholder page="privacy"` (imported from `@/ui/molecules`, not a graph neighbor), with `PrivacyChecklist` in its slot. This is the red "LEGAL TEXT MISSING" box the operator replaces before going live.
  2. `OperatorIdentityBlock`, which identifies the controller (GDPR Art. 13(1)(a)).
  3. `BrowserStorageTable`, the cookies and storage table.
  4. `StaticPageLinks current="privacy"` (also from `@/ui/molecules`), the navigation links to the other static pages.

## Relationships
- `src/modules/site/components/PrivacyChecklist.vue`: passed as the slot content of the placeholder. It lists what each part of the app still needs written.
- `src/modules/site/components/OperatorIdentityBlock.vue`: renders the operator's identity below the placeholder.
- `src/modules/site/components/BrowserStorageTable.vue`: renders the cookies and storage table. Its content is generated from code.
- `src/modules/site/tests/privacy-page.spec.ts`: the spec for this page.

## Notes
- When the operator replaces the placeholder with real policy text, the `BrowserStorageTable` section is meant to stay, because it is real content generated from code.
- The `id="static-page-privacy"` and the `page`/`current` props (`"privacy"`) identify the page to the placeholder and the link navigation.
