---
source: src/modules/account/views/TermsPage.vue
generated_at: 2026-12-19T06:18:03.193892+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/TermsPage.vue

## Purpose
Dedicated terms-of-service page for the account module. It is its own component rather than a shared paragraph renderer, since legal copy needs its own structure (headings, lists, numbered clauses). The repository ships no legal wording. The page opens with a red "LEGAL TEXT MISSING" placeholder box that the operator replaces before going live.

## Key elements
- **Named script block** (`export default { name: 'TermsPage' }`): gives the SFC a stable `name` for devtools and `<KeepAlive>`. `<script setup>` cannot declare a name itself.
- **`t`** (from `useI18n`): used for the version line, key `static-pages.terms.version`.
- **`contributions`** (`useSlot('terms-sections')`): list items that modules add to the placeholder box. They describe what each module that sells still needs written. The slot is empty on a build without such modules.
- **`operatorIdentity`** (`useSlot('operator-identity')`): blocks that modules contribute to say who runs the site.
- **Template**: wraps everything in `#static-page-terms` and a `v-card` (`narrow-column max-w-2xl p-8`), in this order:
  1. `<LegalPlaceholder page="terms">`. When `contributions` is non-empty, it holds a `<ul data-test="terms-checklist">` that renders each contribution as a dynamic component.
  2. Each `operatorIdentity` block, rendered as a dynamic component.
  3. A version paragraph (`data-test="terms-version"`), shown only when `publicConfig` is truthy. It displays `publicConfig.termsVersion`.
  4. `<StaticPageLinks current="terms" />`.

## Relationships
- `src/modules/account/tests/terms-page.spec.ts`: the spec for this page. The `data-test` hooks (`terms-checklist`, `terms-version`) are the likely test anchors.

## Notes
- The page contains no actual legal text. Operators must replace the placeholder before launch.
- The checklist `<ul>` and the operator identity blocks both render nothing when their slots are empty.
- The two script blocks (plain and `setup`) are both required.
- It imports `publicConfig` (`@/infrastructure/config.ts`), `useSlot` (`@/kernel/slots.ts`), `LegalPlaceholder` and `StaticPageLinks` (`@/ui/molecules/`).
