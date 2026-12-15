---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/site/
files: 16
updated: 2026-12-14T12:55:02.417945+00:00
---

# src/modules/site/

## Purpose

The `site` module answers "who runs this site?". It takes the operator's identity from the backend's `GET /config` (`operator`, set per deployment through `NODE_LEGAL_*`) and shows it where legal disclosure rules require it. That covers the footer, the Legal notice, the Privacy page and a sign-in module's Terms page. The repository ships no legal wording, so the privacy page reminds the operator which texts they still have to write. It is a `generic` subdomain module.

## Key parts

- **Manifest and wiring**
  - `module.ts` is the `AppModule` manifest. It registers the operator identity and the pages that use it. It also declares the slot names the module owns, so deleting the folder removes them.
  - `routes.ts` defines two routes, the privacy page and the legal notice.
  - `index.ts` is the public barrel. Sibling modules import through it instead of reaching into internals.
- **Views** (`views/`)
  - `PrivacyPage.vue` is the privacy policy page. It combines a "missing text" placeholder box, the operator identity and the generated cookies/storage table.
  - `LegalPage.vue` is the Legal notice. It has a one-line introduction and the operator identity, or the red missing-text box when the config has no operator.
- **Components** (`components/`)
  - `OperatorIdentityBlock.vue` shows the operator as a definition list. It is used on the Terms, Legal notice and Privacy pages. It reads the core config, so it works without a shop.
  - `FooterOperator.vue` is the "© legal name · VAT number" line on every page. It is contributed to the shell's `app-footer` slot.
  - `BrowserStorageTable.vue` is the `#cookies` section, one row per cookie or storage key. It is generated from `src/infrastructure/browser-storage.ts`, so it stays even if the operator replaces the placeholder text. Purpose and lifetime cells are translation keys that admins can override at runtime. Modules can add rows through the `privacy-storage` slot.
  - `PrivacyChecklist.vue` lists the legal texts the operator still has to write. It starts with the items that apply on every tier, then adds items contributed by other modules.
- **Tests** (`tests/`)
  - Vitest specs cover the footer, identity block, legal page, privacy page and storage table.
  - Cypress specs sit in `tests/e2e/`. `operator.cy.ts` reads its expected values from `GET /config`, so it hardcodes no operator text. `a11y.cy.ts` only lists the routes to audit, and the audit mechanism lives in a shared support file. They are co-located so deleting the module also deletes its coverage.

## How it connects

The only listed dependency is the repository root, so these links are what the evidence supports:

- It depends on the shell for the `app-footer` slot, which `FooterOperator` fills.
- It depends on the backend `GET /config` endpoint for operator data.
- It depends on `src/infrastructure/browser-storage.ts` to generate the storage table.
- It owns slots such as `privacy-storage`, and other modules can contribute rows and checklist items through them. A build without a given module lists nothing for it.
- A sign-in module's Terms page reuses the operator block, which the manifest registers.

## Where to start

- `module.ts` shows everything the module registers and the slots it owns.
- `views/PrivacyPage.vue` shows how the identity block, checklist and storage table fit together on the largest page.

## Connected modules
[[target-repo_ROOT|/ (repository root)]]

## Files
- `src/modules/site/components/BrowserStorageTable.vue` — Renders the "Cookies and storage" section (`#cookies`) of the privacy page: a table listing every cookie and storage key the app leaves in the browser, one row per item. The content is generated from code (`src/infrastructure/browser-storage.ts`), not placeholder text, so it remains even when the operator replaces the placeholder privacy text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.
- `src/modules/site/components/FooterOperator.vue` — Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists to satisfy the e-Commerce Directive Art. 5 disclosure requirement, and Italy's expectation that the VAT number is visible. The data comes from `GET /config` (`operator`). It is contributed to the shell's `app-footer` slot.
- `src/modules/site/components/OperatorIdentityBlock.vue` — Renders the site operator's identity (who runs the site) as a definition list. Data comes from the `operator` field of `GET /config`. It exists to meet legal disclosure duties: e-Commerce Directive Art. 5 (easily, directly and permanently accessible provider info) and GDPR Art. 13(1)(a) (controller identity). It is shown on the Terms, Legal notice and Privacy pages. It reads the core config, so it works without a shop.
- `src/modules/site/components/PrivacyChecklist.vue` — Renders the bulleted list inside the privacy page's red box. The list tells the operator which legal texts they still have to write. It starts with the items that apply on every tier, and then adds items contributed by other modules, so a build without a given module lists nothing for it.
- `src/modules/site/index.ts` — Public barrel for the `site` module. It lists everything the module exposes for sibling modules to import, so siblings go through this entry point instead of reaching into the module's internals.
- `src/modules/site/module.ts` — App-module manifest for the `site` module ("who runs the site"). It is a plain object satisfying `AppModule` that registers the operator's identity (from `GET /config`, `operator`) and the pages that need it: the privacy page, the legal notice, the footer line, and the operator block on a sign-in module's Terms page. It also declares the slot names the module owns, so deleting the folder removes them. Its subdomain is `generic`.
- `src/modules/site/routes.ts` — Defines the route table for the site module. It contributes two prose pages, the privacy page and the legal notice, which state who runs the site and what it leaves in a visitor's browser.
- `src/modules/site/tests/browser-storage-table.spec.ts` — Vitest spec for the `BrowserStorageTable` component, the privacy page's "Cookies and storage" section. It checks that the section lists one row per storage item the shell itself sets, shows config-dependent rows only when enabled, and renders extra `<tbody>` blocks that modules contribute through the `privacy-storage` slot.
- `src/modules/site/tests/e2e/a11y.cy.ts` — Cypress e2e spec that declares which routes of the `site` module get an accessibility audit. It holds only the route list. The audit mechanism lives in a shared support file. It is co-located with the module so that deleting the module also deletes its a11y coverage.
- `src/modules/site/tests/e2e/operator.cy.ts` — A Cypress end-to-end spec that checks the site shows who operates it: the footer line on every page, and the identity block on the Legal notice and Privacy pages. The operator is configured per deployment (`NODE_LEGAL_*`), so the spec doesn't hardcode expected text. It reads the expected values from the backend's `GET /config`.
- `src/modules/site/tests/footer-operator.spec.ts` — Vitest unit spec for the `FooterOperator` component, the footer's operator line (e-Commerce Directive Art. 5). It checks that nothing is drawn until `GET /config` has answered, and that the legal name is then shown, with the VAT number when the operator has one.
- `src/modules/site/tests/legal-page.spec.ts` — Vitest component spec for `LegalPage`, the Legal notice page. It checks the page's three states: the operator's identity once the backend config provides an operator, the red missing-text box when it doesn't, and neither element before the config has loaded.
- `src/modules/site/tests/operator-identity-block.spec.ts` — Vitest spec for the `OperatorIdentityBlock` component, which shows the provider identity that e-Commerce Directive Art. 5 requires on the site. It checks that nothing renders until the config loads, that the required operator fields render afterwards, and that the phone, VAT number, trade register and registration number appear only when the operator has them.
- `src/modules/site/tests/privacy-page.spec.ts` — Vitest + Vue Test Utils spec for the `PrivacyPage` view. It checks that the page opens with the "missing text" box and its checklist of legal text still to be written, then shows the operator's identity (the controller named by GDPR Art. 13(1)(a)), and that module-contributed checklist items and Italian localisation work.
- `src/modules/site/views/LegalPage.vue` — The Legal notice page of the site. It shows who the operator is, using identity data that comes from the backend's `GET /config` (set once via `NODE_LEGAL_*` on the deployment), so every page that displays the identity stays consistent. The page has no prose of its own beyond a one-line introduction.
- `src/modules/site/views/PrivacyPage.vue` — The dedicated privacy-policy page for the site module. It is its own component rather than a shared paragraph renderer because real policy copy needs structure (headings, lists, data-category tables). It composes a legal-text placeholder, operator identity, and a generated cookies/storage table. This repository ships no legal wording, so the operator must supply it.

---
[[target-repo_INDEX|← target-repo index]]
