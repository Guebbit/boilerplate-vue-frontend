---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/site/
files: 16
updated: 2026-12-19T04:54:26.751197+00:00
---

# src/modules/site/

## Purpose

The `site` module covers who runs the site and what it leaves in a visitor's browser. It provides two prose pages, the privacy page and the legal notice. It also provides the footer's operator line and the operator identity block. These meet legal requirements: e-Commerce Directive Art. 5 (provider identity), GDPR Art. 13(1)(a) (identifying the controller) and Italy's VAT-visibility rule. The operator's identity is not hardcoded. It comes from the `operator` field of the backend's public `GET /config`, which each deployment sets once through `NODE_LEGAL_*`.

## Key parts

- **Manifest and wiring**
  - `module.ts` is the `AppModule` manifest. It registers the routes, locales and lazy UI contributions, and declares the slot names the module owns.
  - `routes.ts` defines the privacy and legal-notice routes.
  - `index.ts` is the public barrel. It lists what sibling modules may import.
- **Views** (`views/`)
  - `PrivacyPage.vue` is a dedicated component, because real policy copy needs its own structure. The repository ships no legal wording, so it opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.
  - `LegalPage.vue` shows the operator's identity from the config. If no operator is configured, it shows a placeholder box saying what is missing.
- **Components** (`components/`)
  - `OperatorIdentityBlock.vue` renders the operator as a definition list: legal name, address and email, plus phone, VAT number, trade register and registration number when set. It renders nothing until the config has loaded. It is shown on the Terms, Legal notice and Privacy pages.
  - `FooterOperator.vue` renders "© legal name · VAT number" in the shell's `app-footer` slot on every page.
  - `PrivacyChecklist.vue` lists the legal texts the operator still has to write. It starts with items for every tier, then adds items contributed by other modules.
  - `BrowserStorageTable.vue` renders the `#cookies` section, with one row per cookie or storage key. It is generated from `src/infrastructure/browser-storage.ts`, so it stays when the operator replaces the placeholder text. Purpose and lifetime cells are translation keys that admins can override at runtime. Modules can add their own `<tbody>` blocks through the `privacy-storage` slot.
- **Tests** (`tests/`)
  - Vitest specs cover each component and view.
  - `tests/e2e/operator.cy.ts` checks the footer line and identity block against the live `GET /config` response.
  - `tests/e2e/a11y.cy.ts` only declares the routes to audit. It is co-located so that deleting the module also deletes its a11y coverage.

## How it connects

The only dependency edge listed is the repository root, `/`. The code and docs show these relationships:

- The module reads `GET /config` from the backend and takes its `operator` field.
- It contributes `FooterOperator` to the shell's `app-footer` slot, and its routes to the app router through the module manifest.
- It uses `src/infrastructure/browser-storage.ts` to generate the storage table.
- Other modules import only from `index.ts`. A sign-in module's Terms page uses the operator block. Other modules add privacy-checklist items and storage rows. `PrivacyChecklist` lists nothing for a module that isn't in the build.
- The e2e a11y spec feeds the shared helper `tests/support/e2e/a11y-sweep.ts`.

## Where to start

- `module.ts` shows everything the module registers: routes, locales, slots and lazy contributions.
- `views/PrivacyPage.vue` shows how the placeholder, checklist, identity block and storage table fit together. Read `components/OperatorIdentityBlock.vue` next, since the other legal surfaces reuse it.

## Connected modules
[[target-repo_ROOT|/ (repository root)]]

## Files
- `src/modules/site/components/BrowserStorageTable.vue` — Renders the "Cookies and storage" section (`#cookies`) of the privacy page. It lists every cookie and storage key the app leaves in the browser, one table row each, generated from code in `src/infrastructure/browser-storage.ts`. Because it is generated content rather than placeholder text, it stays when an operator replaces the placeholder text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.
- `src/modules/site/components/FooterOperator.vue` — Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for legal compliance (e-Commerce Directive Art. 5, and Italy's requirement that the VAT number be visible). The data comes from the public config (`GET /config`, `operator`). It is contributed to the shell's `app-footer` slot.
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
- `src/modules/site/views/LegalPage.vue` — The Legal notice page. It shows who the operator is, with the identity taken from the backend's `GET /config` response. A deployment sets that identity once in `NODE_LEGAL_*`, so every page that shows it stays consistent. The page has only a one-line introduction of its own. If the backend has no operator configured, it shows a placeholder box that says what is missing.
- `src/modules/site/views/PrivacyPage.vue` — The privacy-policy page for the site module. It is a dedicated component rather than a shared paragraph renderer, because real policy copy needs its own structure (headings, lists, data-category tables). The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.

---
[[target-repo_INDEX|← target-repo index]]
