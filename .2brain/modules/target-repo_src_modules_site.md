---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/site/
files: 16
updated: 2026-12-15T05:47:12.400575+00:00
---

# src/modules/site/

## Purpose

The `site` module covers who runs the site and what the site leaves in a visitor's browser. It provides the legal and disclosure pages (privacy page and Legal notice) and shows the operator's identity on them and in the footer. This meets e-Commerce Directive Art. 5 and GDPR Art. 13(1)(a). The operator's identity is not stored here. It comes from the `operator` field of the backend's public `GET /config`, which a deployment sets once through `NODE_LEGAL_*`.

## Key parts

- **Manifest and entry points**
  - `module.ts` is the `AppModule` manifest. It registers the module's routes, locales and lazy UI contributions, and it declares the slot names the module owns.
  - `routes.ts` defines two prose routes, the privacy page and the legal notice.
  - `index.ts` is the public barrel. Sibling modules should import only from it, not from internal paths.
- **Views** (`views/`)
  - `PrivacyPage.vue` is a dedicated component, not a shared paragraph renderer. The repo ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.
  - `LegalPage.vue` is the Legal notice. It has a one-line intro and the full operator identity. If the backend has no operator, it shows a red placeholder box instead.
- **Components** (`components/`)
  - `OperatorIdentityBlock.vue` is a `<dl>` of legal name, address and email, plus phone, VAT number, trade register and registration number when set. It renders nothing until the config has loaded. It is used on the Terms, Legal notice and Privacy pages.
  - `FooterOperator.vue` is the footer line "© legal name · VAT number". It is contributed to the shell's `app-footer` slot.
  - `PrivacyChecklist.vue` is the bulleted list inside the privacy page's red box. It lists the legal texts still to be written. It starts with items common to every tier, then adds items contributed by other modules.
  - `BrowserStorageTable.vue` renders the `#cookies` section. It lists every cookie and storage key, generated from `src/infrastructure/browser-storage.ts`. Because the rows are generated, they stay when an operator replaces the placeholder text. Purpose and lifetime cells are translation keys, so admins can override them at runtime. Modules can add their own `<tbody>` blocks through the `privacy-storage` slot.
- **Tests** (`tests/`)
  - Vitest specs cover each component and view: `footer-operator`, `operator-identity-block`, `legal-page`, `privacy-page` and `browser-storage-table`.
  - Two Cypress specs live in `tests/e2e/`. `operator.cy.ts` reads the expected operator text from `GET /config` instead of hardcoding it. `a11y.cy.ts` only lists the routes to audit, and the audit mechanism lives in `tests/support/e2e/a11y-sweep.ts`. These specs are co-located so that deleting the module also deletes its coverage.

## How it connects

- **Repository root:** the module sits under the root app and is wired into it through its `AppModule` manifest, which contributes routes, locales and UI to the app's router and the shell. No other relationships are documented in the dependency graph.
- **Shell:** `FooterOperator` is placed in the shell's `app-footer` slot, and `BrowserStorageTable` exposes a `privacy-storage` slot.
- **Backend config:** all operator data comes from `GET /config`.
- **`src/infrastructure/browser-storage.ts`:** the source for the generated rows in `BrowserStorageTable`.
- **Sibling modules:** other modules add privacy-checklist items and storage rows. A sign-in module's Terms page reuses the operator block, and siblings import it only through `index.ts`.

## Where to start

- `module.ts` shows everything the module contributes and the slots it owns.
- `views/PrivacyPage.vue` shows how the checklist, storage table and identity block combine into the main page.

## Connected modules
[[target-repo_ROOT|/ (repository root)]]

## Files
- `src/modules/site/components/BrowserStorageTable.vue` — Renders the "Cookies and storage" section (`#cookies`) of the privacy page. It lists every cookie and storage key the app leaves in the browser, one table row each, generated from code in `src/infrastructure/browser-storage.ts`. Because it is generated content rather than placeholder text, it stays when an operator replaces the placeholder text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.
- `src/modules/site/components/FooterOperator.vue` — Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for legal disclosure (e-Commerce Directive Art. 5, and Italy's expectation that the VAT number be visible). The data comes from the public config (`GET /config`, `operator`). The component is contributed to the shell's `app-footer` slot.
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
- `src/modules/site/views/LegalPage.vue` — The Legal notice page. It shows who the operator is in full. The identity comes from `GET /config`, so a deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page has only a one-line introduction of its own. If the backend has no operator, a red placeholder box says what is missing.
- `src/modules/site/views/PrivacyPage.vue` — The privacy-policy page for the site module. It is a dedicated component rather than a shared paragraph renderer, because real policy copy needs its own structure (headings, lists, data-category tables). The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.

---
[[target-repo_INDEX|← target-repo index]]
