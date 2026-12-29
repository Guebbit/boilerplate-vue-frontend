---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/site/
files: 9
updated: 2026-12-29T06:25:12.265592+00:00
---

# src/modules/site/

## Purpose

The `site` module answers "who runs the site". It takes the operator's identity from the `operator` field of `GET /config` and uses it on the pages and footer that must show it for legal reasons: e-Commerce Directive Art. 5, GDPR Art. 13(1)(a), and the Italian VAT-number visibility rule. It also supplies the privacy page and legal notice. The repository ships no legal wording, so the operator has to write that text.

## Key parts

- **Manifest and entry points**
  - `module.ts` is a plain `AppModule` object. It registers the operator identity and the pages that need it: the privacy page, the legal notice, the footer line, and the operator block on a sign-in module's Terms page. It declares the slot names the module owns, so deleting the folder removes them. Its subdomain is `generic`.
  - `routes.ts` defines the route table with two prose pages, privacy and legal notice.
  - `index.ts` is the public barrel. Sibling modules import through it instead of reaching into internals.
- **Views**
  - `views/PrivacyPage.vue` is the privacy-policy page. It composes a legal-text placeholder, the operator identity, and a generated cookies/storage table. It is its own component because real policy copy needs headings, lists and data-category tables.
  - `views/LegalPage.vue` is the Legal notice. It shows the operator in full, with only a one-line introduction of its own.
- **Components**
  - `OperatorIdentityBlock.vue` shows the operator as a definition list. It reads the core config, so it works without a shop. It appears on the Terms, Legal notice and Privacy pages.
  - `FooterOperator.vue` is the footer line "© legal name · VAT number". It shows only the legal name when there is no VAT number, and it is contributed to the shell's `app-footer` slot.
  - `BrowserStorageTable.vue` renders the `#cookies` section. It lists every cookie and storage key, one row each, generated from `src/infrastructure/browser-storage.ts`. It stays on the page when an operator replaces the placeholder text. The purpose and lifetime cells are translation keys, so admins can override them at runtime.
  - `PrivacyChecklist.vue` is the bulleted list in the privacy page's red box. It tells the operator which legal texts are still missing. It starts with items that apply on every tier (consent banner, crash reports). Each module that processes its own data adds its own items, so a build without that module lists nothing about it.

## How it connects

The dependency graph lists no connections to other modules. The links in the source are these:

- It reads the backend's `GET /config` (`operator`). A deployment sets this once in `NODE_LEGAL_*`, and every page that shows it stays in step.
- It reads `src/infrastructure/browser-storage.ts` to generate the cookies table.
- It contributes to the shell's `app-footer` slot.
- It adds an operator block to a sign-in module's Terms page.
- Other modules add their own items to the privacy checklist.

## Where to start

- `module.ts`: it shows everything the module registers, including pages, footer, slots and the operator identity source.
- `views/PrivacyPage.vue`: it is the largest composition. It shows how the placeholder text, the operator block, the checklist and the generated storage table fit together.

## Connected modules
_(none)_

## Files
- `src/modules/site/components/BrowserStorageTable.vue` — Renders the "Cookies and storage" section (`#cookies`) of the privacy page. It lists every cookie and storage key the app leaves in the browser, one table row each, generated from `src/infrastructure/browser-storage.ts`. Because it is generated from code, it stays on the page when an operator replaces the placeholder text above it. The purpose and lifetime cells are translation keys, so admins can override them at runtime like other text.
- `src/modules/site/components/FooterOperator.vue` — Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for legal compliance (e-Commerce Directive Art. 5; Italy also wants the VAT number visible). The component is contributed to the shell's `app-footer` slot.
- `src/modules/site/components/OperatorIdentityBlock.vue` — Renders the site operator's identity (who runs the site) as a definition list. Data comes from the `operator` field of `GET /config`. It exists to meet legal disclosure duties: e-Commerce Directive Art. 5 (easily, directly and permanently accessible provider info) and GDPR Art. 13(1)(a) (controller identity). It is shown on the Terms, Legal notice and Privacy pages. It reads the core config, so it works without a shop.
- `src/modules/site/components/PrivacyChecklist.vue` — Renders the bulleted list inside the privacy page's red box. The list tells the operator which legal texts they still have to write. It starts with items that apply on every tier. These are the consent banner and the crash reports, which run everywhere. Each module that processes its own data then adds its own items, so a build without that module lists nothing about it.
- `src/modules/site/index.ts` — Public barrel for the `site` module. It lists everything the module exposes for sibling modules to import, so siblings go through this entry point instead of reaching into the module's internals.
- `src/modules/site/module.ts` — App-module manifest for the `site` module ("who runs the site"). It is a plain object satisfying `AppModule` that registers the operator's identity (from `GET /config`, `operator`) and the pages that need it: the privacy page, the legal notice, the footer line, and the operator block on a sign-in module's Terms page. It also declares the slot names the module owns, so deleting the folder removes them. Its subdomain is `generic`.
- `src/modules/site/routes.ts` — Defines the route table for the site module. It contributes two prose pages, the privacy page and the legal notice, which state who runs the site and what it leaves in a visitor's browser.
- `src/modules/site/views/LegalPage.vue` — The Legal notice page of the site. It shows who the operator is in full. The operator identity comes from the backend's `GET /config`, so a deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page has no prose of its own beyond a one-line introduction.
- `src/modules/site/views/PrivacyPage.vue` — The dedicated privacy-policy page for the site module. It is its own component rather than a shared paragraph renderer because real policy copy needs structure (headings, lists, data-category tables). It composes a legal-text placeholder, operator identity, and a generated cookies/storage table. This repository ships no legal wording, so the operator must supply it.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
