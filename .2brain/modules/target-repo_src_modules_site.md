---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/site/
files: 16
updated: 2026-12-14T09:37:52.431399+00:00
---

# src/modules/site/

## Purpose

The `site` module covers "who runs the site". It shows the operator's legal identity, which comes from `GET /config` (`operator`, set per deployment via `NODE_LEGAL_*`). It also provides the pages and footer line that need that identity: the privacy page, the legal notice, and the footer operator line. These exist to meet legal requirements (e-Commerce Directive Art. 5, GDPR Art. 13(1)(a)). The repository ships no legal wording, so the operator must write it. The module belongs to the `generic` subdomain.

## Key parts

- **Manifest and wiring**
  - `module.ts` is the `AppModule` manifest. It is a plain object.
  - `routes.ts` contributes two routes, the privacy page and the legal notice.
  - `index.ts` is the public barrel. It lists what sibling modules may import.
- **Views** (`views/`)
  - `PrivacyPage.vue` is a dedicated component. It opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.
  - `LegalPage.vue` shows the operator's identity with only a one-line introduction. It shows a red missing-text box if no operator is configured.
- **Components** (`components/`)
  - `OperatorIdentityBlock.vue` renders the operator as a `<dl>`. Phone, VAT number, trade register and registration number appear only when set. It renders nothing until the config has loaded. It is used on the Terms, Legal notice and Privacy pages.
  - `FooterOperator.vue` is the "© legal name · VAT number" line. It is contributed to the shell's `app-footer` slot.
  - `PrivacyChecklist.vue` lists the legal texts still to be written. It starts with items for every tier, then adds items contributed by other modules.
  - `BrowserStorageTable.vue` renders the privacy page's `#cookies` section. Its content is generated from `src/infrastructure/browser-storage.ts`, and its purpose and lifetime cells are translation keys that admins can override.
- **Tests** (`tests/`)
  - Vitest specs sit next to each component or view.
  - `tests/e2e/operator.cy.ts` checks the footer and identity block against the backend's `/config` response.
  - `tests/e2e/a11y.cy.ts` declares this module's routes for the shared accessibility sweep. It is co-located so that deleting the module also deletes its coverage.

## How it connects

- The module reads operator data from the backend's `GET /config` and contributes the footer line to the shell's `app-footer` slot.
- `BrowserStorageTable` reads the app's cookie and storage list from `src/infrastructure/browser-storage.ts`. It also renders extra `<tbody>` blocks that other modules contribute through the `privacy-storage` slot.
- `PrivacyChecklist` includes items contributed by other modules, so a build without a module omits that module's items.
- The operator block also appears on a sign-in module's Terms page. Other modules import it only through `index.ts`.
- The e2e a11y spec uses the shared helper `tests/support/e2e/a11y-sweep.ts`.
- The dependency graph links the module to the repository root and to `scripts/audit/`. The page's source material does not describe either relationship in detail.

## Where to start

- `module.ts` shows what the module contributes: routes, slots and the operator concept.
- `views/PrivacyPage.vue` is the largest piece of the module. It shows how the page composes the identity block, checklist and storage table.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_site["src/modules/site/"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_src_modules_site --- m_scripts_audit
    style m_src_modules_site stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]]

## Files
- `src/modules/site/components/BrowserStorageTable.vue` — Renders the "Cookies and storage" section (`#cookies`) of the privacy page: a table listing every cookie and storage key the app leaves in the browser, one row per item. The content is generated from code (`src/infrastructure/browser-storage.ts`) rather than written by hand, so it remains even when the operator replaces the placeholder text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.
- `src/modules/site/components/FooterOperator.vue` — Renders the footer's operator line on every page: "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for legal compliance (e-Commerce Directive Art. 5; Italy also wants the VAT number visible). The data comes from `GET /config` (`operator`). The component is contributed to the shell's `app-footer` slot.
- `src/modules/site/components/OperatorIdentityBlock.vue` — Renders the site operator's identity as a definition list (`<dl>`): legal name, address, email, and, when set, phone, VAT number, trade register and registration number. The data comes from the `operator` field of `GET /config`. It exists to meet the e-Commerce Directive Art. 5 requirement that this information be "easily, directly and permanently accessible", and the GDPR Art. 13(1)(a) requirement to identify the controller. It is shown on the Terms, Legal notice and Privacy pages. It renders nothing until the config has loaded.
- `src/modules/site/components/PrivacyChecklist.vue` — Renders the bulleted list inside the privacy page's red box. It lists the legal texts the operator still has to write. It starts with items that apply to every tier, then adds items contributed by other modules, so a build without a given module lists nothing for it.
- `src/modules/site/index.ts` — Public barrel for the `site` module. It lists everything a sibling module is allowed to import from `site`, so other modules depend on this entry point rather than on internal paths.
- `src/modules/site/module.ts` — App-module manifest for the `site` module, which covers "who runs the site": the operator's identity (from `GET /config`, `operator`) and the pages that need it (privacy page, legal notice, footer line, and the operator block on a sign-in module's Terms page). It is a plain object that satisfies `AppModule`, and it belongs to the `generic` subdomain.
- `src/modules/site/routes.ts` — Defines the route table for the site module. It contributes two prose pages, the privacy page and the legal notice. According to the file's doc comment, these pages say who runs the site and what it leaves in a visitor's browser.
- `src/modules/site/tests/browser-storage-table.spec.ts` — Vitest spec for the `BrowserStorageTable` component, the privacy page's "Cookies and storage" section. It checks that the section lists the browser-storage items the shell itself sets, shows config-dependent rows only when configured, and renders extra `<tbody>` blocks that modules contribute through the `privacy-storage` slot.
- `src/modules/site/tests/e2e/a11y.cy.ts` — Cypress e2e spec that declares which routes of the `site` module get an accessibility audit. It holds only the route list. The audit mechanism lives in the shared helper `tests/support/e2e/a11y-sweep.ts`. It is co-located with the module so that deleting the module also deletes its a11y coverage.
- `src/modules/site/tests/e2e/operator.cy.ts` — Cypress end-to-end spec that checks the site shows who operates it, as a visitor would read it. That means the footer line on every page and the identity block on the Legal notice and Privacy pages. The operator is configured per deployment (`NODE_LEGAL_*`). The spec therefore reads the expected text from the backend's `GET /config` response instead of hardcoding it.
- `src/modules/site/tests/footer-operator.spec.ts` — Vitest unit spec for the `FooterOperator` component, which renders the footer's operator line (e-Commerce Directive Art. 5). It checks that nothing is drawn until `GET /config` has answered, and that once it has, the line shows the legal name, plus the VAT number when the operator has one.
- `src/modules/site/tests/legal-page.spec.ts` — Vitest unit tests for the `LegalPage` view. They check the three states of the Legal notice: the operator's identity once the backend config supplies an operator, a red missing-text placeholder box when it has none, and neither element before the config has loaded.
- `src/modules/site/tests/operator-identity-block.spec.ts` — Vitest spec for the `OperatorIdentityBlock` component, which shows the provider identity required by e-Commerce Directive Art. 5. It checks that nothing renders until the config loads (or when the config has no operator). Once an operator is present, it checks that the required fields render, and that the optional phone, VAT number, trade register and registration number render only when set.
- `src/modules/site/tests/privacy-page.spec.ts` — Vitest component tests for the `PrivacyPage` view. They check that the page opens with the missing-text box and its checklist of legal text still to be written. They also check that the operator's identity block (the GDPR Art. 13(1)(a) controller) renders when the public config provides an operator.
- `src/modules/site/views/LegalPage.vue` — The Legal notice page of the site. It shows who the operator is, using identity data that comes from the backend's `GET /config` (set once via `NODE_LEGAL_*` on the deployment), so every page that displays the operator stays consistent. The page has no prose of its own beyond a one-line introduction.
- `src/modules/site/views/PrivacyPage.vue` — The privacy-policy page for the site module. It is a dedicated component rather than a shared paragraph renderer, because real policy copy needs its own structure (headings, lists, data-category tables). The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.

---
[[target-repo_INDEX|← target-repo index]]
