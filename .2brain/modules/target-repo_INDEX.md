---
tags:
  - 2brain
  - 2brain/index
  - project/target-repo
type: index
modules: 30
updated: 2026-12-19T06:55:30.447992+00:00
---

# target-repo

This repository looks like a Vue-style frontend application with a modular architecture. Application code lives in `src/`, where `app/` and `infrastructure/` (HTTP and utilities) provide the shell. Feature modules under `src/modules/` cover account, users, API keys, notes, webhooks, locales, observability, antibot and site concerns, and a shared UI layer in `src/ui/` holds composables, molecules and organisms. Supporting material sits alongside it: `docs/` (modules, reference, understand) and `scripts/` for tooling such as audits, contract checks, end-to-end tests, ESLint rules, Lighthouse runs and mutation testing.

## Module map
```mermaid
flowchart LR
    m_docs_modules["docs/modules/<br/>12 files"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_scripts["scripts/<br/>25 files"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src["src/<br/>28 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_account_components["src/modules/account/components/<br/>21 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_antibot["src/modules/antibot/<br/>11 files"]
    m_src_modules_api_keys["src/modules/api-keys/<br/>21 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_notes["src/modules/notes/<br/>40 files"]
    m_src_modules_observability["src/modules/observability/<br/>36 files"]
    m_src_modules_site["src/modules/site/<br/>16 files"]
    m_src_modules_users["src/modules/users/<br/>34 files"]
    m_src_modules_webhooks["src/modules/webhooks/<br/>38 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_ui_molecules["src/ui/molecules/<br/>20 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_root["/ (repository root)<br/>422 files"]
    m_docs_modules --- m_docs_reference
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_scripts_mutation
    m_scripts --- m_src
    m_scripts --- m_src_modules_locales
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_scripts_mutation
    m_scripts_audit --- m_src
    m_scripts_audit --- m_src_modules_account
    m_scripts_audit --- m_src_modules_locales
    m_scripts_audit --- m_src_ui_organisms
    m_scripts_contracts --- m_scripts_lighthouse
    m_scripts_e2e --- m_scripts_lighthouse
    m_scripts_e2e --- m_src_infrastructure_http
    m_scripts_e2e --- m_src_infrastructure_utils
    m_scripts_e2e --- m_src_modules_account
    m_scripts_e2e --- m_src_modules_locales
    m_scripts_e2e --- m_src_modules_users
    m_scripts_lighthouse --- m_src_infrastructure
    m_scripts_lighthouse --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_modules_locales
    m_scripts_lighthouse --- m_src_modules_users
    m_scripts_lighthouse --- m_src_ui_composables
    m_scripts_mutation --- m_src_infrastructure_utils
    m_scripts_mutation --- m_src_modules_locales
    m_scripts_mutation --- m_src_modules_observability
    m_scripts_mutation --- m_src_ui_composables
    m_scripts_mutation --- m_src_ui_organisms
    m_src --- m_src_app
    m_src --- m_src_infrastructure_utils
    m_src --- m_src_modules_locales
    m_src --- m_src_modules_observability
    m_src_app --- m_src_infrastructure
    m_src_app --- m_src_infrastructure_utils
    m_src_app --- m_src_modules_account
    m_src_infrastructure --- m_src_infrastructure_utils
    m_src_infrastructure --- m_src_modules_locales
    m_src_infrastructure_http --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_modules_account
    m_src_infrastructure_http --- m_src_modules_api_keys
    m_src_infrastructure_http --- m_src_modules_locales
    m_src_infrastructure_http --- m_src_modules_notes
    m_src_infrastructure_http --- m_src_modules_users
    m_src_infrastructure_http --- m_src_modules_webhooks
    m_src_infrastructure_http --- m_src_ui_composables
    m_src_infrastructure_utils --- m_src_modules_account_components
    m_src_infrastructure_utils --- m_src_modules_account_views
    m_src_infrastructure_utils --- m_src_modules_api_keys
    m_src_infrastructure_utils --- m_src_modules_locales
    m_src_infrastructure_utils --- m_src_modules_notes
    m_src_infrastructure_utils --- m_src_modules_observability
    m_src_infrastructure_utils --- m_src_modules_users
    m_src_infrastructure_utils --- m_src_modules_webhooks
    m_src_infrastructure_utils --- m_src_ui_composables
    m_src_modules_account --- m_src_modules_account_components
    m_src_modules_account --- m_src_modules_account_views
    m_src_modules_account --- m_src_modules_antibot
    m_src_modules_account --- m_src_modules_observability
    m_src_modules_account --- m_src_modules_users
    m_src_modules_account_components --- m_src_modules_account_views
    m_src_modules_account_views --- m_src_modules_api_keys
    m_src_modules_account_views --- m_src_modules_locales
    m_src_modules_account_views --- m_src_modules_notes
    m_src_modules_account_views --- m_src_modules_users
    m_src_modules_account_views --- m_src_modules_webhooks
```

_2 lower-traffic connection(s) hidden to keep the diagram readable._

## Modules
- [[target-repo_docs_modules|docs/modules/]] — 12 files, 3 connected modules
- [[target-repo_docs_reference|docs/reference/]] — 15 files, 3 connected modules
- [[target-repo_docs_understand|docs/understand/]] — 31 files, 3 connected modules
- [[target-repo_scripts|scripts/]] — 25 files, 9 connected modules
- [[target-repo_scripts_audit|scripts/audit/]] — 39 files, 9 connected modules
- [[target-repo_scripts_contracts|scripts/contracts/]] — 15 files, 3 connected modules
- [[target-repo_scripts_e2e|scripts/e2e/]] — 34 files, 9 connected modules
- [[target-repo_scripts_eslint|scripts/eslint/]] — 16 files, 2 connected modules
- [[target-repo_scripts_lighthouse|scripts/lighthouse/]] — 13 files, 10 connected modules
- [[target-repo_scripts_mutation|scripts/mutation/]] — 10 files, 8 connected modules
- [[target-repo_src|src/]] — 28 files, 7 connected modules
- [[target-repo_src_app|src/app/]] — 31 files, 5 connected modules
- [[target-repo_src_infrastructure|src/infrastructure/]] — 13 files, 4 connected modules
- [[target-repo_src_infrastructure_http|src/infrastructure/http/]] — 19 files, 10 connected modules
- [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] — 20 files, 17 connected modules
- [[target-repo_src_modules_account|src/modules/account/]] — 99 files, 10 connected modules
- [[target-repo_src_modules_account_components|src/modules/account/components/]] — 21 files, 3 connected modules
- [[target-repo_src_modules_account_views|src/modules/account/views/]] — 14 files, 9 connected modules
- [[target-repo_src_modules_antibot|src/modules/antibot/]] — 11 files, 2 connected modules
- [[target-repo_src_modules_api-keys|src/modules/api-keys/]] — 21 files, 4 connected modules
- [[target-repo_src_modules_locales|src/modules/locales/]] — 44 files, 11 connected modules
- [[target-repo_src_modules_notes|src/modules/notes/]] — 40 files, 4 connected modules
- [[target-repo_src_modules_observability|src/modules/observability/]] — 36 files, 5 connected modules
- [[target-repo_src_modules_site|src/modules/site/]] — 16 files, 1 connected module
- [[target-repo_src_modules_users|src/modules/users/]] — 34 files, 7 connected modules
- [[target-repo_src_modules_webhooks|src/modules/webhooks/]] — 38 files, 4 connected modules
- [[target-repo_src_ui_composables|src/ui/composables/]] — 16 files, 5 connected modules
- [[target-repo_src_ui_molecules|src/ui/molecules/]] — 20 files, 0 connected modules
- [[target-repo_src_ui_organisms|src/ui/organisms/]] — 14 files, 3 connected modules
- [[target-repo_ROOT|/ (repository root)]] — 422 files, 26 connected modules
