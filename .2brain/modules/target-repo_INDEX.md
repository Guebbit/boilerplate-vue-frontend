---
tags:
  - 2brain
  - 2brain/index
  - project/target-repo
type: index
modules: 30
updated: 2026-12-14T09:38:29.069435+00:00
---

# target-repo

`target-repo` appears to be a Vue web application built with Vuetify. It has a documentation site (VitePress, under `docs/`) and a large set of tooling scripts for auditing, contract checks, end-to-end tests, linting, Lighthouse performance runs, and mutation testing. Application code lives in `src/`. It is layered into an `app` shell, a `kernel`, `infrastructure` (HTTP and utilities), `i18n`, and feature modules (`admin-key`, `notes`, `site`), plus a `ui` layer split into composables, molecules, organisms, and Vuetify integration. The `docs/` folder is organized into `understand`, `reference`, `operate`, and `modules` sections, and `shared/` holds a small amount of code shared across these areas.

## Module map
```mermaid
flowchart LR
    m_docs_vitepress["docs/.vitepress/<br/>4 files"]
    m_docs_modules["docs/modules/<br/>4 files"]
    m_docs_operate["docs/operate/<br/>4 files"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_scripts["scripts/<br/>17 files"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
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
    m_src_modules_admin_key["src/modules/admin-key/<br/>13 files"]
    m_src_modules_notes["src/modules/notes/<br/>38 files"]
    m_src_modules_site["src/modules/site/<br/>16 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_ui_molecules["src/ui/molecules/<br/>20 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_root["/ (repository root)<br/>356 files"]
    m_docs_vitepress --- m_src_infrastructure_utils
    m_docs_modules --- m_docs_reference
    m_docs_modules --- m_docs_understand
    m_docs_operate --- m_docs_reference
    m_docs_operate --- m_docs_understand
    m_docs_reference --- m_docs_understand
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_docs
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_scripts_mutation
    m_scripts --- m_scripts_pairing
    m_scripts --- m_src_kernel
    m_scripts --- m_src_ui_vuetify
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_scripts_mutation
    m_scripts_audit --- m_src_kernel
    m_scripts_audit --- m_src_ui_organisms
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
- [[target-repo_docs_.vitepress|docs/.vitepress/]] — 4 files, 1 connected module
- [[target-repo_docs_modules|docs/modules/]] — 4 files, 3 connected modules
- [[target-repo_docs_operate|docs/operate/]] — 4 files, 3 connected modules
- [[target-repo_docs_reference|docs/reference/]] — 15 files, 4 connected modules
- [[target-repo_docs_understand|docs/understand/]] — 31 files, 4 connected modules
- [[target-repo_scripts|scripts/]] — 17 files, 11 connected modules
- [[target-repo_scripts_audit|scripts/audit/]] — 40 files, 7 connected modules
- [[target-repo_scripts_contracts|scripts/contracts/]] — 15 files, 3 connected modules
- [[target-repo_scripts_docs|scripts/docs/]] — 4 files, 5 connected modules
- [[target-repo_scripts_e2e|scripts/e2e/]] — 34 files, 7 connected modules
- [[target-repo_scripts_eslint|scripts/eslint/]] — 16 files, 3 connected modules
- [[target-repo_scripts_lighthouse|scripts/lighthouse/]] — 13 files, 9 connected modules
- [[target-repo_scripts_mutation|scripts/mutation/]] — 10 files, 6 connected modules
- [[target-repo_scripts_pairing|scripts/pairing/]] — 4 files, 4 connected modules
- [[target-repo_shared|shared/]] — 6 files, 1 connected module
- [[target-repo_src|src/]] — 9 files, 2 connected modules
- [[target-repo_src_app|src/app/]] — 31 files, 4 connected modules
- [[target-repo_src_i18n|src/i18n/]] — 5 files, 2 connected modules
- [[target-repo_src_infrastructure|src/infrastructure/]] — 13 files, 4 connected modules
- [[target-repo_src_infrastructure_http|src/infrastructure/http/]] — 19 files, 5 connected modules
- [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] — 20 files, 14 connected modules
- [[target-repo_src_kernel|src/kernel/]] — 9 files, 6 connected modules
- [[target-repo_src_modules_admin-key|src/modules/admin-key/]] — 13 files, 3 connected modules
- [[target-repo_src_modules_notes|src/modules/notes/]] — 38 files, 4 connected modules
- [[target-repo_src_modules_site|src/modules/site/]] — 16 files, 1 connected module
- [[target-repo_src_ui_composables|src/ui/composables/]] — 16 files, 4 connected modules
- [[target-repo_src_ui_molecules|src/ui/molecules/]] — 20 files, 0 connected modules
- [[target-repo_src_ui_organisms|src/ui/organisms/]] — 14 files, 3 connected modules
- [[target-repo_src_ui_vuetify|src/ui/vuetify/]] — 5 files, 2 connected modules
- [[target-repo_ROOT|/ (repository root)]] — 356 files, 23 connected modules
