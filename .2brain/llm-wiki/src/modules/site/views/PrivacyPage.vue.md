---
source: src/modules/site/views/PrivacyPage.vue
source_sha256: 433cf31e5977ab3b37a19182bbceaebaf35d9f19136241b84396aca58cb86e92
context_sha256: 1d411552e09637fe98e8255ee8c1f9e1fbeed5f089f176ab244098c5f03f59a1
generated_at: 2026-12-14T08:29:04.630203+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/views/PrivacyPage.vue

## Purpose
The privacy-policy page for the site module. It is a dedicated component rather than a shared paragraph renderer, because real policy copy needs its own structure (headings, lists, data-category tables). The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.

## Key elements
- **Default export `{ name: 'PrivacyPage' }`** (plain `<script>` block): gives the SFC a stable `name` for devtools and `<KeepAlive>`. `<script setup>` cannot declare one itself.
- **Template**: a `#static-page-privacy` wrapper containing a `v-card` (`narrow-column max-w-4xl p-8`) with, in order:
  1. `LegalPlaceholder page="privacy"`, wrapping `PrivacyChecklist` as its slot content.
  2. `OperatorIdentityBlock`, the operator's identity as controller (GDPR Art. 13(1)(a)).
  3. `BrowserStorageTable`, the cookies and storage table.
  4. `StaticPageLinks current="privacy"`.
- The component has no props, state, or logic. It only composes child components.

## Relationships
- `src/modules/site/components/PrivacyChecklist.vue`: rendered inside the `LegalPlaceholder` slot. Lists what each part of the app still needs written in the policy.
- `src/modules/site/components/OperatorIdentityBlock.vue`: renders the operator/controller identity.
- `src/modules/site/components/BrowserStorageTable.vue`: renders the cookies and storage table. Per the file's comments, this is real content generated from code.
- `src/modules/site/tests/privacy-page.spec.ts`: the spec for this page.

## Notes
- The page also imports two shared UI molecules from `@/ui/molecules/`, `LegalPlaceholder` (the placeholder box) and `StaticPageLinks` (links to the other static pages, with `current="privacy"` marking the active one).
- When the operator replaces the placeholder with real policy text, the `BrowserStorageTable` section is meant to stay, since it is generated from code and not placeholder content.
