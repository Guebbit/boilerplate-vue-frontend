---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/site/
files: 16
updated: 2026-12-19T06:54:39.530218+00:00
---

# src/modules/site/

## Purpose

The `site` module covers "who runs the site". It reads the operator's identity from the backend's `GET /config` (`operator` field) and uses it for the legal disclosures a site needs: the provider identity required by e-Commerce Directive Art. 5, and the controller identity named in GDPR Art. 13(1)(a). It supplies the privacy page, the legal notice and the footer operator line. The repository ships no legal wording, so the operator must write that text.

## Key parts

- **Module wiring** (`module.ts`, `routes.ts`, `index.ts`)
  - `module.ts` is the `AppModule` manifest, with subdomain `generic`. It registers the operator identity and the pages that need it: privacy, legal notice, the footer line, and the operator block on a sign-in module's Terms page. It also declares the slot names the module owns, so deleting the folder removes them.
  - `routes.ts` contributes two routes, the privacy page and the legal notice.
  - `index.ts` is the public barrel. Sibling modules import through it and not from internals.
- **Views** (`views/`)
  - `PrivacyPage.vue` is a dedicated component, not a shared prose renderer, because real policy copy needs headings, lists and tables. It composes a legal-text placeholder, the operator identity and the generated storage table.
  - `LegalPage.vue` is the Legal notice. It shows the operator's full identity and has only a one-line introduction of its own. It also has a missing-text state for when no operator is configured.
- **Components** (`components/`)
  - `OperatorIdentityBlock.vue` renders the operator as a definition list. It is used on the Terms, Legal notice and Privacy pages and reads core config, so it works without a shop.
  - `FooterOperator.vue` renders "© legal name · VAT number" in the shell's `app-footer` slot. It omits the VAT number when there is none.
  - `BrowserStorageTable.vue` lists every cookie and storage key the app sets, generated from `src/infrastructure/browser-storage.ts`. It stays on the page when an operator replaces the placeholder text. Purpose and lifetime cells are translation keys, so admins can override them at runtime. Module-contributed rows come in through the `privacy-storage` slot.
  - `PrivacyChecklist.vue` lists the legal texts the operator still has to write. It starts with the items that apply on every tier and adds items contributed by other modules.
- **Tests** (`tests/`)
  - Vitest specs sit next to each component or view: footer, identity block, storage table, legal page and privacy page.
  - Cypress specs are in `tests/e2e/`. `operator.cy.ts` reads the expected values from `GET /config` and does not hardcode text. `a11y.cy.ts` only declares which routes get an accessibility audit. Both are co-located so deleting the module deletes its coverage.

## How it connects

The only dependency listed for this module is the repository root, and no further relationship is documented. In the documented behaviour, the module:
- Reads operator data from the backend's `GET /config`.
- Plugs into the app shell through slots, such as the footer's `app-footer`, and through its route table.
- Generates its storage table from `src/infrastructure/browser-storage.ts`.
- Accepts contributions from other modules, namely checklist items and `privacy-storage` rows, and shows nothing for a module that isn't in the build.
- Exposes the identity block to a sign-in module's Terms page.

## Where to start

- `module.ts`: shows everything the module registers, the slots it owns and how the pages and footer are wired to the operator identity.
- `views/PrivacyPage.vue`: the most composed piece, and it uses the identity block, the checklist and the storage table.

## Connected modules
[[target-repo_ROOT|/ (repository root)]]

## Files
- `src/modules/site/components/BrowserStorageTable.vue` — Renders the "Cookies and storage" section (`#cookies`) of the privacy page. It lists every cookie and storage key the app leaves in the browser, one table row each, generated from `src/infrastructure/browser-storage.ts`. Because it is generated from code, it stays on the page when an operator replaces the placeholder text above it. The purpose and lifetime cells are translation keys, so admins can override them at runtime like other text.
- `src/modules/site/components/FooterOperator.vue` — Renders the footer's operator line on every page. It shows "© legal name · VAT number", or just the legal name when the operator has no VAT number. The comment cites e-Commerce Directive Art. 5, and says Italy also wants the VAT number visible. It is contributed to the shell's `app-footer` slot.
- `src/modules/site/components/OperatorIdentityBlock.vue` — Renders the site operator's identity (who runs the site) as a definition list. Data comes from the `operator` field of `GET /config`. It exists to meet legal disclosure duties: e-Commerce Directive Art. 5 (easily, directly and permanently accessible provider info) and GDPR Art. 13(1)(a) (controller identity). It is shown on the Terms, Legal notice and Privacy pages. It reads the core config, so it works without a shop.
- `src/modules/site/components/PrivacyChecklist.vue` — Renders the bulleted list inside the privacy page's red box. The list tells the operator which legal texts they still have to write. It starts with the items that apply on every tier, and then adds items contributed by other modules, so a build without a given module lists nothing for it.
- `src/modules/site/index.ts` — Public barrel for the `site` module. It lists everything the module exposes for sibling modules to import, so siblings go through this entry point instead of reaching into the module's internals.
- `src/modules/site/module.ts` — App-module manifest for the `site` module ("who runs the site"). It is a plain object satisfying `AppModule` that registers the operator's identity (from `GET /config`, `operator`) and the pages that need it: the privacy page, the legal notice, the footer line, and the operator block on a sign-in module's Terms page. It also declares the slot names the module owns, so deleting the folder removes them. Its subdomain is `generic`.
- `src/modules/site/routes.ts` — Defines the route table for the site module. It contributes two prose pages, the privacy page and the legal notice, which state who runs the site and what it leaves in a visitor's browser.
- `src/modules/site/tests/browser-storage-table.spec.ts` — Vitest spec for the `BrowserStorageTable` component, the privacy page's "Cookies and storage" section. It checks that the table lists the items the shell itself sets, hides rows that belong to modules, shows analytics-related rows only when configured, and renders module-contributed `<tbody>` blocks from the `privacy-storage` slot.
- `src/modules/site/tests/e2e/a11y.cy.ts` — Cypress e2e spec that declares which routes of the `site` module get an accessibility audit. It holds only the route list. The audit mechanism lives in a shared support file. It is co-located with the module so that deleting the module also deletes its a11y coverage.
- `src/modules/site/tests/e2e/operator.cy.ts` — A Cypress end-to-end spec that checks the site shows who operates it: the footer line on every page, and the identity block on the Legal notice and Privacy pages. The operator is configured per deployment (`NODE_LEGAL_*`), so the spec doesn't hardcode expected text. It reads the expected values from the backend's `GET /config`.
- `src/modules/site/tests/footer-operator.spec.ts` — Vitest unit spec for the `FooterOperator` component, which renders the footer's operator line (e-Commerce Directive Art. 5). The line must not appear until `GET /config` has answered. After that it shows the operator's legal name, plus the VAT number if the operator has one.
- `src/modules/site/tests/legal-page.spec.ts` — Vitest component spec for `LegalPage`, the Legal notice page. It checks the page's three states: the operator's identity once the backend config provides an operator, the red missing-text box when it doesn't, and neither element before the config has loaded.
- `src/modules/site/tests/operator-identity-block.spec.ts` — Vitest spec for the `OperatorIdentityBlock` component, which shows the provider identity that e-Commerce Directive Art. 5 requires on the site. It checks that nothing renders until the config loads, that the required operator fields render afterwards, and that the phone, VAT number, trade register and registration number appear only when the operator has them.
- `src/modules/site/tests/privacy-page.spec.ts` — Vitest + Vue Test Utils spec for the `PrivacyPage` view. It checks that the page opens with the "missing text" box and its checklist of legal text still to be written, then shows the operator's identity (the controller named by GDPR Art. 13(1)(a)), and that module-contributed checklist items and Italian localisation work.
- `src/modules/site/views/LegalPage.vue` — The Legal notice page of the site. It shows who the operator is in full. The operator identity comes from the backend's `GET /config`, so a deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page has no prose of its own beyond a one-line introduction.
- `src/modules/site/views/PrivacyPage.vue` — The dedicated privacy-policy page for the site module. It is its own component rather than a shared paragraph renderer because real policy copy needs structure (headings, lists, data-category tables). It composes a legal-text placeholder, operator identity, and a generated cookies/storage table. This repository ships no legal wording, so the operator must supply it.

---
[[target-repo_INDEX|← target-repo index]]
