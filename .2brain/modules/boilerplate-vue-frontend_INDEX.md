---
tags:
  - 2brain
  - 2brain/index
  - project/boilerplate-vue-frontend
type: index
modules: 30
updated: 2026-12-29T05:20:07.962562+00:00
---

# boilerplate-vue-frontend

`boilerplate-vue-frontend` appears to be a Vue frontend starter template that uses Vuetify for UI components and ships with i18n support. The application code lives in `src/`. It is split into `app/`, `kernel/`, `modules/`, `infrastructure/` (HTTP, observability, utilities) and `ui/` (composables, directives, molecules, organisms, Vuetify setup). `shared/` holds a small amount of shared code. The large `scripts/` tree contains tooling for auditing, CI, contract checks, end-to-end tests, ESLint rules, Lighthouse, mutation testing, docs and demos, which suggests a strong focus on quality gates and automation around the app.

## Module map
```mermaid
flowchart LR
    m_scripts["scripts/<br/>9 files"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_ci["scripts/ci/<br/>4 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_demo["scripts/demo/<br/>2 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_scripts_testing["scripts/testing/<br/>3 files"]
    m_shared["shared/<br/>3 files"]
    m_src["src/<br/>5 files"]
    m_src_app["src/app/<br/>32 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure["src/infrastructure/<br/>11 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_infrastructure_observability["src/infrastructure/observability/<br/>2 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules["src/modules/<br/>36 files"]
    m_src_types["src/types/<br/>1 file"]
    m_src_ui["src/ui/<br/>2 files"]
    m_src_ui_composables["src/ui/composables/<br/>17 files"]
    m_src_ui_directives["src/ui/directives/<br/>1 file"]
    m_src_ui_molecules["src/ui/molecules/<br/>20 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_root["/ (repository root)<br/>78 files"]
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_docs
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_mutation
    m_scripts --- m_src_ui_vuetify
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_scripts_mutation
    m_scripts_audit --- m_shared
    m_scripts_audit --- m_src_kernel
    m_scripts_audit --- m_src_ui_organisms
    m_scripts_ci --- m_src_kernel
    m_scripts_contracts --- m_scripts_lighthouse
    m_scripts_demo --- m_scripts_e2e
    m_scripts_demo --- m_scripts_pairing
    m_scripts_docs --- m_scripts_eslint
    m_scripts_docs --- m_scripts_lighthouse
    m_scripts_docs --- m_scripts_pairing
    m_scripts_e2e --- m_scripts_lighthouse
    m_scripts_e2e --- m_scripts_pairing
    m_scripts_e2e --- m_src_infrastructure_http
    m_scripts_e2e --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_scripts_testing
    m_scripts_lighthouse --- m_src_infrastructure_observability
    m_scripts_lighthouse --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_ui_composables
    m_scripts_mutation --- m_scripts_testing
    m_scripts_mutation --- m_src_infrastructure_utils
    m_scripts_mutation --- m_src_ui_composables
    m_scripts_mutation --- m_src_ui_organisms
    m_shared --- m_src_modules
    m_src --- m_src_infrastructure_utils
    m_src_app --- m_src_infrastructure
    m_src_app --- m_src_infrastructure_utils
    m_src_app --- m_src_kernel
    m_src_i18n --- m_src_infrastructure_utils
    m_src_i18n --- m_src_kernel
    m_src_infrastructure --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_ui_composables
    m_src_infrastructure_utils --- m_src_kernel
    m_src_infrastructure_utils --- m_src_modules
    m_src_infrastructure_utils --- m_src_ui_composables
```

## Modules
- [[boilerplate-vue-frontend_scripts|scripts/]] — 9 files, 8 connected modules
- [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] — 37 files, 8 connected modules
- [[boilerplate-vue-frontend_scripts_ci|scripts/ci/]] — 4 files, 1 connected module
- [[boilerplate-vue-frontend_scripts_contracts|scripts/contracts/]] — 15 files, 2 connected modules
- [[boilerplate-vue-frontend_scripts_demo|scripts/demo/]] — 2 files, 2 connected modules
- [[boilerplate-vue-frontend_scripts_docs|scripts/docs/]] — 4 files, 4 connected modules
- [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] — 34 files, 8 connected modules
- [[boilerplate-vue-frontend_scripts_eslint|scripts/eslint/]] — 16 files, 3 connected modules
- [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] — 13 files, 9 connected modules
- [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] — 10 files, 7 connected modules
- [[boilerplate-vue-frontend_scripts_pairing|scripts/pairing/]] — 4 files, 4 connected modules
- [[boilerplate-vue-frontend_scripts_testing|scripts/testing/]] — 3 files, 2 connected modules
- [[boilerplate-vue-frontend_shared|shared/]] — 3 files, 3 connected modules
- [[boilerplate-vue-frontend_src|src/]] — 5 files, 1 connected module
- [[boilerplate-vue-frontend_src_app|src/app/]] — 32 files, 3 connected modules
- [[boilerplate-vue-frontend_src_i18n|src/i18n/]] — 5 files, 2 connected modules
- [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] — 11 files, 2 connected modules
- [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] — 20 files, 4 connected modules
- [[boilerplate-vue-frontend_src_infrastructure_observability|src/infrastructure/observability/]] — 2 files, 1 connected module
- [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] — 22 files, 12 connected modules
- [[boilerplate-vue-frontend_src_kernel|src/kernel/]] — 9 files, 5 connected modules
- [[boilerplate-vue-frontend_src_modules|src/modules/]] — 36 files, 3 connected modules
- [[boilerplate-vue-frontend_src_types|src/types/]] — 1 file, 0 connected modules
- [[boilerplate-vue-frontend_src_ui|src/ui/]] — 2 files, 0 connected modules
- [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]] — 17 files, 4 connected modules
- [[boilerplate-vue-frontend_src_ui_directives|src/ui/directives/]] — 1 file, 0 connected modules
- [[boilerplate-vue-frontend_src_ui_molecules|src/ui/molecules/]] — 20 files, 0 connected modules
- [[boilerplate-vue-frontend_src_ui_organisms|src/ui/organisms/]] — 14 files, 3 connected modules
- [[boilerplate-vue-frontend_src_ui_vuetify|src/ui/vuetify/]] — 5 files, 2 connected modules
- [[boilerplate-vue-frontend_ROOT|/ (repository root)]] — 78 files, 13 connected modules
