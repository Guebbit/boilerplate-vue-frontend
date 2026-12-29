---
tags:
  - 2brain
  - 2brain/index
  - project/boilerplate-vue-frontend
type: index
modules: 30
updated: 2026-12-29T06:26:11.567744+00:00
---

# boilerplate-vue-frontend

`boilerplate-vue-frontend` appears to be a Vue 3 starter application built on Vuetify. It uses a layered `src/` layout: `app/` and `kernel/` for application setup, `infrastructure/` for HTTP and utility code, and `ui/` for shared composables, molecules, organisms and Vuetify glue. Feature code sits in `src/modules/`, with one folder per domain: account, api-keys, locales, notes, observability, personal-tokens, site, users and webhooks. The `scripts/` directory holds tooling for auditing, API contracts, end-to-end tests, custom ESLint rules, Lighthouse checks and mutation testing, and the repository root holds the project configuration.

## Module map
```mermaid
flowchart LR
    m_scripts["scripts/<br/>26 files"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src["src/<br/>19 files"]
    m_src_app["src/app/<br/>32 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules_account["src/modules/account/<br/>18 files"]
    m_src_modules_account_components["src/modules/account/components/<br/>21 files"]
    m_src_modules_account_stores["src/modules/account/stores/<br/>9 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_api_keys["src/modules/api-keys/<br/>9 files"]
    m_src_modules_locales["src/modules/locales/<br/>21 files"]
    m_src_modules_notes["src/modules/notes/<br/>18 files"]
    m_src_modules_observability["src/modules/observability/<br/>20 files"]
    m_src_modules_personal_tokens["src/modules/personal-tokens/<br/>15 files"]
    m_src_modules_site["src/modules/site/<br/>9 files"]
    m_src_modules_users["src/modules/users/<br/>15 files"]
    m_src_modules_webhooks["src/modules/webhooks/<br/>19 files"]
    m_src_ui_composables["src/ui/composables/<br/>17 files"]
    m_src_ui_molecules["src/ui/molecules/<br/>20 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_root["/ (repository root)<br/>90 files"]
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_scripts_mutation
    m_scripts --- m_src_ui_vuetify
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_scripts_mutation
    m_scripts_audit --- m_src_kernel
    m_scripts_audit --- m_src_ui_organisms
    m_scripts_contracts --- m_scripts_lighthouse
    m_scripts_e2e --- m_scripts_lighthouse
    m_scripts_e2e --- m_src_infrastructure_http
    m_scripts_e2e --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_infrastructure
    m_scripts_lighthouse --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_modules_locales
    m_scripts_lighthouse --- m_src_modules_personal_tokens
    m_scripts_lighthouse --- m_src_modules_users
    m_scripts_lighthouse --- m_src_ui_composables
    m_scripts_mutation --- m_src_infrastructure_utils
    m_scripts_mutation --- m_src_ui_composables
    m_scripts_mutation --- m_src_ui_organisms
    m_src --- m_src_infrastructure_utils
    m_src --- m_src_kernel
    m_src_app --- m_src_infrastructure
    m_src_app --- m_src_infrastructure_utils
    m_src_app --- m_src_kernel
    m_src_infrastructure --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_ui_composables
    m_src_infrastructure_utils --- m_src_kernel
    m_src_infrastructure_utils --- m_src_modules_account
    m_src_infrastructure_utils --- m_src_modules_account_components
    m_src_infrastructure_utils --- m_src_modules_account_stores
    m_src_infrastructure_utils --- m_src_modules_account_views
    m_src_infrastructure_utils --- m_src_modules_api_keys
    m_src_infrastructure_utils --- m_src_modules_locales
    m_src_infrastructure_utils --- m_src_modules_notes
    m_src_infrastructure_utils --- m_src_modules_observability
    m_src_infrastructure_utils --- m_src_modules_personal_tokens
    m_src_infrastructure_utils --- m_src_modules_users
    m_src_infrastructure_utils --- m_src_modules_webhooks
    m_src_infrastructure_utils --- m_src_ui_composables
    m_src_kernel --- m_src_modules_locales
    m_src_kernel --- m_src_modules_observability
    m_src_modules_account --- m_src_modules_account_components
    m_src_modules_account --- m_src_modules_account_stores
    m_src_modules_account --- m_src_modules_account_views
    m_src_modules_account --- m_src_modules_observability
    m_src_modules_account --- m_src_modules_users
    m_src_modules_account_components --- m_src_modules_account_stores
    m_src_modules_account_components --- m_src_modules_account_views
    m_src_modules_account_stores --- m_src_modules_account_views
    m_src_modules_account_views --- m_src_modules_api_keys
    m_src_modules_account_views --- m_src_modules_locales
    m_src_modules_account_views --- m_src_modules_notes
    m_src_modules_account_views --- m_src_modules_personal_tokens
    m_src_modules_account_views --- m_src_modules_users
    m_src_modules_account_views --- m_src_modules_webhooks
```

## Modules
- [[boilerplate-vue-frontend_scripts|scripts/]] — 26 files, 8 connected modules
- [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] — 37 files, 7 connected modules
- [[boilerplate-vue-frontend_scripts_contracts|scripts/contracts/]] — 15 files, 2 connected modules
- [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] — 34 files, 6 connected modules
- [[boilerplate-vue-frontend_scripts_eslint|scripts/eslint/]] — 16 files, 2 connected modules
- [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] — 13 files, 11 connected modules
- [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] — 10 files, 6 connected modules
- [[boilerplate-vue-frontend_src|src/]] — 19 files, 3 connected modules
- [[boilerplate-vue-frontend_src_app|src/app/]] — 32 files, 3 connected modules
- [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] — 13 files, 3 connected modules
- [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] — 20 files, 4 connected modules
- [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] — 23 files, 21 connected modules
- [[boilerplate-vue-frontend_src_kernel|src/kernel/]] — 9 files, 6 connected modules
- [[boilerplate-vue-frontend_src_modules_account|src/modules/account/]] — 18 files, 7 connected modules
- [[boilerplate-vue-frontend_src_modules_account_components|src/modules/account/components/]] — 21 files, 4 connected modules
- [[boilerplate-vue-frontend_src_modules_account_stores|src/modules/account/stores/]] — 9 files, 4 connected modules
- [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]] — 14 files, 10 connected modules
- [[boilerplate-vue-frontend_src_modules_api-keys|src/modules/api-keys/]] — 9 files, 2 connected modules
- [[boilerplate-vue-frontend_src_modules_locales|src/modules/locales/]] — 21 files, 4 connected modules
- [[boilerplate-vue-frontend_src_modules_notes|src/modules/notes/]] — 18 files, 3 connected modules
- [[boilerplate-vue-frontend_src_modules_observability|src/modules/observability/]] — 20 files, 3 connected modules
- [[boilerplate-vue-frontend_src_modules_personal-tokens|src/modules/personal-tokens/]] — 15 files, 4 connected modules
- [[boilerplate-vue-frontend_src_modules_site|src/modules/site/]] — 9 files, 0 connected modules
- [[boilerplate-vue-frontend_src_modules_users|src/modules/users/]] — 15 files, 4 connected modules
- [[boilerplate-vue-frontend_src_modules_webhooks|src/modules/webhooks/]] — 19 files, 2 connected modules
- [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]] — 17 files, 4 connected modules
- [[boilerplate-vue-frontend_src_ui_molecules|src/ui/molecules/]] — 20 files, 0 connected modules
- [[boilerplate-vue-frontend_src_ui_organisms|src/ui/organisms/]] — 14 files, 3 connected modules
- [[boilerplate-vue-frontend_src_ui_vuetify|src/ui/vuetify/]] — 5 files, 2 connected modules
- [[boilerplate-vue-frontend_ROOT|/ (repository root)]] — 90 files, 14 connected modules
