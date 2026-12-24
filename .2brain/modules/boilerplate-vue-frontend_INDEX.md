---
tags:
  - 2brain
  - 2brain/index
  - project/boilerplate-vue-frontend
type: index
modules: 30
updated: 2026-12-24T23:38:51.515597+00:00
---

# boilerplate-vue-frontend

`boilerplate-vue-frontend` looks like a Vue 3 frontend starter built with Vuetify. Its application code in `src/` is split into `app`, `kernel`, `infrastructure` (HTTP and utilities), `i18n`, feature modules (`admin-key`, `notes`, `site`), and a `ui` layer of composables, molecules, organisms, and Vuetify wrappers. Beyond the app, the repository includes extensive tooling in `scripts/` (audits, CI, contracts, e2e, ESLint rules, Lighthouse, mutation testing, pairing, and docs checks) and a `shared/` directory. Documentation in `docs/` is organized into `understand`, `operate`, and `reference` sections.

## Module map
```mermaid
flowchart LR
    m_docs["docs/<br/>9 files"]
    m_docs_operate["docs/operate/<br/>4 files"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_audit["scripts/audit/<br/>36 files"]
    m_scripts_ci["scripts/ci/<br/>4 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_shared["shared/<br/>6 files"]
    m_src["src/<br/>9 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules_admin_key["src/modules/admin-key/<br/>15 files"]
    m_src_modules_notes["src/modules/notes/<br/>38 files"]
    m_src_modules_site["src/modules/site/<br/>16 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_ui_molecules["src/ui/molecules/<br/>20 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_root["/ (repository root)<br/>356 files"]
    m_docs --- m_src_infrastructure_utils
    m_docs_operate --- m_docs_reference
    m_docs_operate --- m_src_infrastructure
    m_docs_reference --- m_scripts_pairing
    m_docs_reference --- m_src_infrastructure
    m_docs_understand --- m_scripts_audit
    m_docs_understand --- m_src_infrastructure
    m_docs_understand --- m_src_kernel
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_docs
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_scripts_mutation
    m_scripts --- m_scripts_pairing
    m_scripts --- m_src_ui_vuetify
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_scripts_mutation
    m_scripts_audit --- m_shared
    m_scripts_audit --- m_src_kernel
    m_scripts_audit --- m_src_ui_organisms
    m_scripts_ci --- m_src_kernel
    m_scripts_contracts --- m_scripts_lighthouse
    m_scripts_docs --- m_scripts_eslint
    m_scripts_docs --- m_scripts_lighthouse
    m_scripts_docs --- m_scripts_pairing
    m_scripts_e2e --- m_scripts_lighthouse
    m_scripts_e2e --- m_scripts_pairing
    m_scripts_e2e --- m_src_infrastructure_http
    m_scripts_e2e --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_infrastructure
    m_scripts_lighthouse --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_modules_admin_key
    m_scripts_lighthouse --- m_src_ui_composables
    m_scripts_mutation --- m_src_infrastructure_utils
    m_scripts_mutation --- m_src_ui_composables
    m_scripts_mutation --- m_src_ui_organisms
    m_shared --- m_src_modules_admin_key
    m_src --- m_src_infrastructure_utils
    m_src_app --- m_src_infrastructure
    m_src_app --- m_src_infrastructure_utils
    m_src_app --- m_src_kernel
    m_src_i18n --- m_src_infrastructure_utils
    m_src_i18n --- m_src_kernel
    m_src_infrastructure --- m_src_infrastructure_utils
    m_src_infrastructure --- m_src_modules_notes
    m_src_infrastructure_http --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_modules_notes
    m_src_infrastructure_http --- m_src_ui_composables
    m_src_infrastructure_utils --- m_src_kernel
    m_src_infrastructure_utils --- m_src_modules_admin_key
    m_src_infrastructure_utils --- m_src_modules_notes
    m_src_infrastructure_utils --- m_src_ui_composables
```

## Modules
- [[boilerplate-vue-frontend_docs|docs/]] — 9 files, 2 connected modules
- [[boilerplate-vue-frontend_docs_operate|docs/operate/]] — 4 files, 3 connected modules
- [[boilerplate-vue-frontend_docs_reference|docs/reference/]] — 15 files, 3 connected modules
- [[boilerplate-vue-frontend_docs_understand|docs/understand/]] — 31 files, 4 connected modules
- [[boilerplate-vue-frontend_scripts|scripts/]] — 14 files, 10 connected modules
- [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] — 36 files, 9 connected modules
- [[boilerplate-vue-frontend_scripts_ci|scripts/ci/]] — 4 files, 2 connected modules
- [[boilerplate-vue-frontend_scripts_contracts|scripts/contracts/]] — 15 files, 3 connected modules
- [[boilerplate-vue-frontend_scripts_docs|scripts/docs/]] — 4 files, 5 connected modules
- [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] — 34 files, 7 connected modules
- [[boilerplate-vue-frontend_scripts_eslint|scripts/eslint/]] — 16 files, 3 connected modules
- [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] — 13 files, 10 connected modules
- [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] — 10 files, 6 connected modules
- [[boilerplate-vue-frontend_scripts_pairing|scripts/pairing/]] — 4 files, 5 connected modules
- [[boilerplate-vue-frontend_shared|shared/]] — 6 files, 2 connected modules
- [[boilerplate-vue-frontend_src|src/]] — 9 files, 2 connected modules
- [[boilerplate-vue-frontend_src_app|src/app/]] — 31 files, 4 connected modules
- [[boilerplate-vue-frontend_src_i18n|src/i18n/]] — 5 files, 2 connected modules
- [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] — 13 files, 7 connected modules
- [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] — 19 files, 5 connected modules
- [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] — 20 files, 14 connected modules
- [[boilerplate-vue-frontend_src_kernel|src/kernel/]] — 9 files, 7 connected modules
- [[boilerplate-vue-frontend_src_modules_admin-key|src/modules/admin-key/]] — 15 files, 4 connected modules
- [[boilerplate-vue-frontend_src_modules_notes|src/modules/notes/]] — 38 files, 4 connected modules
- [[boilerplate-vue-frontend_src_modules_site|src/modules/site/]] — 16 files, 1 connected module
- [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]] — 16 files, 4 connected modules
- [[boilerplate-vue-frontend_src_ui_molecules|src/ui/molecules/]] — 20 files, 0 connected modules
- [[boilerplate-vue-frontend_src_ui_organisms|src/ui/organisms/]] — 14 files, 3 connected modules
- [[boilerplate-vue-frontend_src_ui_vuetify|src/ui/vuetify/]] — 5 files, 2 connected modules
- [[boilerplate-vue-frontend_ROOT|/ (repository root)]] — 356 files, 23 connected modules
