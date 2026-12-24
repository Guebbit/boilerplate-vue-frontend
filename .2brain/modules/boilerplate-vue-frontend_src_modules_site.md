---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/site/
files: 16
updated: 2026-12-24T23:38:49.101619+00:00
---

# src/modules/site/

## Purpose

The `site` module covers who runs the site and what it leaves in a visitor's browser. It provides two prose pages, the privacy page and the legal notice, plus the operator's identity. That identity comes from the `operator` field of `GET /config`, which a deployment sets once through `NODE_LEGAL_*`. The module exists to meet e-Commerce Directive Art. 5 (provider identity) and GDPR Art. 13(1)(a) (controller identity). The repository ships no legal wording, so the privacy page opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.

## Key parts

- **Manifest and entry points**
  - `module.ts` is the `AppModule` manifest. It registers the routes, locales and lazy UI contributions, and it declares the slot names the module owns.
  - `index.ts` is the public barrel. Sibling modules should import only from here.
  - `routes.ts` defines the two routes, the privacy page and the legal notice.
- **Views** (`views/`)
  - `PrivacyPage.vue` is a dedicated component, not a shared paragraph renderer, so real policy copy can have its own headings, lists and tables.
  - `LegalPage.vue` has a one-line introduction followed by the operator identity block.
- **Components** (`components/`)
  - `OperatorIdentityBlock.vue` renders the operator as a `<dl>`. It shows legal name, address and email. Phone, VAT number, trade register and registration number appear only when set. It renders nothing until the config has loaded. It is shown on the Legal notice and Privacy pages, and on a sign-in module's Terms page.
  - `FooterOperator.vue` renders the footer line "© legal name · VAT number". The VAT number is omitted when the operator has none. The module contributes it to the shell's `app-footer` slot.
  - `BrowserStorageTable.vue` renders the `#cookies` section. Its rows are generated from `src/infrastructure/browser-storage.ts`, so it stays when an operator replaces the placeholder text. Purpose and lifetime cells are translation keys that admins can override at runtime. Other modules can add their own `<tbody>` blocks through the `privacy-storage` slot.
  - `PrivacyChecklist.vue` renders the list inside the red box of legal texts still to be written. It starts with items for every tier, then adds items contributed by other modules.
- **Tests** (`tests/`)
  - Vitest specs sit beside each component and view.
  - Two Cypress specs live in `tests/e2e/`. `operator.cy.ts` reads the expected operator text from `GET /config` instead of hardcoding it. `a11y.cy.ts` only lists the module's routes for the shared accessibility sweep in `tests/support/e2e/a11y-sweep.ts`. It sits in the module so deleting the module also deletes its a11y coverage.

## How it connects

- The only listed dependency is the repository root. In practice that means:
  - `src/infrastructure/browser-storage.ts` is the source of the storage table rows.
  - `tests/support/e2e/a11y-sweep.ts` supplies the audit mechanism.
- The module plugs into the app shell through slots. It contributes `FooterOperator` to the shell's `app-footer` slot, and it owns the `privacy-storage` slot that other modules use to add storage rows.
- Other modules also feed `PrivacyChecklist`. A build without a given module lists nothing for it.
- Its operator data comes from the backend `GET /config` response.
- A sign-in module's Terms page reuses the operator block, which it imports through the barrel.

## Where to start

- `module.ts` shows everything the module registers: routes, locales, slots and the footer contribution.
- `views/PrivacyPage.vue` is the richest page. It shows how the placeholder box, the checklist, the operator block and the storage table fit together.

## Connected modules
[[boilerplate-vue-frontend_ROOT|/ (repository root)]]

## Files
- `src/modules/site/components/BrowserStorageTable.vue` — Renders the "Cookies and storage" section (`#cookies`) of the privacy page. It lists every cookie and storage key the app leaves in the browser, one table row each, generated from code in `src/infrastructure/browser-storage.ts`. Because it is generated content rather than placeholder text, it stays when an operator replaces the placeholder text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.
- `src/modules/site/components/FooterOperator.vue` — A Vue single-file component that renders the footer's operator line on every page. The line reads "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for e-Commerce Directive Art. 5 compliance, and Italy also wants the VAT number visible. It is contributed to the shell's `app-footer` slot.
- `src/modules/site/components/OperatorIdentityBlock.vue` — Renders the site operator's identity as a definition list (`<dl>`): legal name, address, email, and, when set, phone, VAT number, trade register and registration number. The data comes from the `operator` field of `GET /config`. It exists to meet the e-Commerce Directive Art. 5 requirement that this information be "easily, directly and permanently accessible", and the GDPR Art. 13(1)(a) requirement to identify the controller. It is shown on the Terms, Legal notice and Privacy pages. It renders nothing until the config has loaded.
- `src/modules/site/components/PrivacyChecklist.vue` — Renders the bulleted list inside the privacy page's red box. It lists the legal texts the operator still has to write. It starts with items that apply to every tier, then adds items contributed by other modules, so a build without a given module lists nothing for it.
- `src/modules/site/index.ts` — Public barrel for the `site` module. It lists everything a sibling module is allowed to import from `site`, so other modules depend on this entry point rather than on internal paths.
- `src/modules/site/module.ts` — App-module manifest for the `site` module, which covers who runs the site (the operator's identity). It is a plain object that satisfies `AppModule`. It registers the module's routes, locales and lazy UI contributions, and it declares the slot names the module owns. The operator's identity comes from `GET /config` (`operator`). It feeds the privacy page, the legal notice, the footer line and the operator block on a sign-in module's Terms page.
- `src/modules/site/routes.ts` — Defines the site module's route table: two prose pages, the privacy page and the legal notice. These pages say who runs the site and what it leaves in a visitor's browser. The file default-exports the routes so the module can contribute them to the app's router.
- `src/modules/site/tests/browser-storage-table.spec.ts` — Vitest spec for the `BrowserStorageTable` component, which renders the privacy page's "Cookies and storage" section. It checks that the shell's own storage items appear as rows with translation-key cells, that some rows are conditional, and that modules can add their own `<tbody>` blocks through the `privacy-storage` slot.
- `src/modules/site/tests/e2e/a11y.cy.ts` — Cypress e2e spec that declares which routes of the `site` module get an accessibility audit. It holds only the route list. The audit mechanism lives in the shared helper `tests/support/e2e/a11y-sweep.ts`. It is co-located with the module so that deleting the module also deletes its a11y coverage.
- `src/modules/site/tests/e2e/operator.cy.ts` — Cypress end-to-end spec that checks the site shows who operates it, as a visitor would read it. That means the footer line on every page and the identity block on the Legal notice and Privacy pages. The operator is configured per deployment (`NODE_LEGAL_*`). The spec therefore reads the expected text from the backend's `GET /config` response instead of hardcoding it.
- `src/modules/site/tests/footer-operator.spec.ts` — Vitest unit spec for the `FooterOperator` component, the footer's operator line (e-Commerce Directive Art. 5). It checks that nothing renders until `GET /config` has answered, and that the legal name is then shown, followed by the VAT number when the operator has one.
- `src/modules/site/tests/legal-page.spec.ts` — Vitest unit tests for the `LegalPage` view. They check the three states of the Legal notice: the operator's identity once the backend config supplies an operator, a red missing-text placeholder box when it has none, and neither element before the config has loaded.
- `src/modules/site/tests/operator-identity-block.spec.ts` — Vitest spec for the `OperatorIdentityBlock` component, which shows the provider identity required by e-Commerce Directive Art. 5. It checks that nothing renders until the config loads (or when the config has no operator). Once an operator is present, it checks that the required fields render, and that the optional phone, VAT number, trade register and registration number render only when set.
- `src/modules/site/tests/privacy-page.spec.ts` — Vitest component tests for the `PrivacyPage` view. They check that the page opens with the missing-text box and its checklist of legal text still to be written. They also check that the operator's identity block (the GDPR Art. 13(1)(a) controller) renders when the public config provides an operator.
- `src/modules/site/views/LegalPage.vue` — The Legal notice page of the site module. It shows who the operator is, with a one-line introduction and the operator identity block. The identity comes from `GET /config`, so a deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page has no prose of its own beyond the introduction.
- `src/modules/site/views/PrivacyPage.vue` — The privacy-policy page for the site module. It is a dedicated component rather than a shared paragraph renderer, because real policy copy needs its own structure (headings, lists, data-category tables). The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
