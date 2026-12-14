---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Contract_to_TypeScript_Generator_Core
---

```mermaid
graph LR
    Design_Policy_Lighthouse_Collection_Pipeline["Design Policy & Lighthouse Collection Pipeline"]
    Contract_Document_Emission_Pipeline["Contract Document Emission Pipeline"]
    Audit_Runner_Infrastructure_Documentation_Integrity["Audit Runner Infrastructure & Documentation Integrity"]
    Design_Policy_Lighthouse_Collection_Pipeline -- "Consumes audit browser session and egress-leak boundary" --> Audit_Runner_Infrastructure_Documentation_Integrity
    Audit_Runner_Infrastructure_Documentation_Integrity -- "Orchestrates per-case measurement and scoring" --> Design_Policy_Lighthouse_Collection_Pipeline
```

## Details

The primary transformation pipeline that reads bundled OpenAPI and AsyncAPI contract documents and emits core typed TypeScript artifacts. It comprises the operation-module map generator, the AsyncAPI type generator using @asyncapi/modelina, the route-table generator with anchored regex patterns, the shared-rules generator that validates YAML with Zod and renders JSON-Schema and TypeScript files, and the permission-vocabulary renderer. The shared-rules sub-renderer provides the rule registry, code-emission template, and browser-storage rule derivation.

### Design Policy & Lighthouse Collection Pipeline
Owns the design-policy knob surface and the Lighthouse I/O collection loop. design-policy.ts is the single source of truth for every design-lint rule, deriving valid Vuetify theme colour names, declaring ambiguous Vuetify/Tailwind utility collisions, and listing restricted class patterns. The Lighthouse half (collect.ts, route.ts) is the I/O driver that signs in through the real login form, resolves each case's target route, and measures N cold-cache runs per case. evaluate.ts provides the pure scoring logic that turns reports into hard failures, warnings, and per-metric medians. Together these form the quality-gate input side: policy knobs feed ESLint, and the collection pipeline feeds the evaluator.

**Related Classes/Methods**:

- `scripts.lighthouse.collect.collectCase`:180-191
- `scripts.lighthouse.collect.MeasuredRun`:22-29
- `scripts.lighthouse.route.resolveRoute`:17-26

**Source Files:**

- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames.base` (L38-L41) - Class
  - `scripts.design-policy.themeColorNames.base.filter() callback` (L39-L39) - Function
  - `scripts.design-policy.AmbiguousUtility` (L55-L62) - Interface
  - `scripts.design-policy.RestrictedClass` (L68-L73) - Interface
- `scripts/lighthouse/collect.ts`
  - `scripts.lighthouse.collect.MeasuredRun` (L22-L29) - Interface
  - `scripts.lighthouse.collect.answerChallenge` (L38-L47) - Class
  - `scripts.lighthouse.collect.then() callback` (L45-L45) - Function
  - `scripts.lighthouse.collect.answerChallenge.then() callback` (L47-L47) - Function
  - `scripts.lighthouse.collect.signIn` (L56-L86) - Class
  - `scripts.lighthouse.collect.signIn.then() callback.page.$eval('form') callback` (L67-L69) - Function
  - `scripts.lighthouse.collect.signIn.then() callback.page.waitForFunction() callback` (L79-L79) - Function
  - `scripts.lighthouse.collect.signIn.then() callback` (L80-L80) - Function
  - `scripts.lighthouse.collect.signIn.catch() callback` (L81-L86) - Function
  - `scripts.lighthouse.collect.toReport.audits.map() callback` (L98-L106) - Function
  - `scripts.lighthouse.collect.toReport.categories.map() callback` (L109-L112) - Function
  - `scripts.lighthouse.collect.measureOnce` (L120-L130) - Class
  - `scripts.lighthouse.collect.measureOnce.then() callback` (L126-L130) - Function
  - `scripts.lighthouse.collect.measureCase` (L149-L170) - Class
  - `scripts.lighthouse.collect.measureCase.then() callback` (L161-L168) - Function
  - `scripts.lighthouse.collect.measureCase.then() callback.sequentially() callback` (L162-L167) - Function
  - `scripts.lighthouse.collect.collectCase` (L180-L191) - Class
  - `scripts.lighthouse.collect.collectCase.then() callback` (L186-L190) - Function
  - `scripts.lighthouse.collect.collectCase.then() callback.then() callback` (L189-L189) - Function
  - `scripts.lighthouse.collect.collectCase.then() callback.finally() callback` (L190-L190) - Function
- `scripts/lighthouse/evaluate.ts`
  - `scripts.lighthouse.evaluate.closestToMedian.lcps` (L318-L318) - Class
  - `scripts.lighthouse.evaluate.closestToMedian.lcps.runs.map() callback` (L318-L318) - Function
- `scripts/lighthouse/route.ts`
  - `scripts.lighthouse.route.resolveRoute` (L17-L26) - Class
  - `scripts.lighthouse.route.resolveRoute.route.replaceAll() callback` (L18-L26) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.renderHtml.at` (L111-L111) - Class
  - `scripts.mutation.overlay.renderHtml.at.lines.findIndex() callback` (L111-L111) - Function

### Contract Document Emission Pipeline
The primary transformation pipeline that reads bundled contract documents (OpenAPI, AsyncAPI, shared-rules YAML, authorization-keys YAML) and emits the typed TypeScript artifacts the runtime imports. It comprises five generator entry points (operation-module map, AsyncAPI types, route table, shared-rules, permission vocabulary) and two shared-rules sub-modules (rules registry and pure render template). The design is consistently pure-read → transform → write: each generator reads a YAML contract, applies a deterministic transformation, and emits a TypeScript file. This group is the producer side of the contract-first architecture.

**Related Classes/Methods**:

- `scripts.contracts.generate-operation-modules.rows`:95-97
- `scripts.contracts.generate-shared-rules.writeRule`:89-108
- `scripts.contracts.generate-route-table.output`:195-222
- `scripts.contracts.permission-vocabulary-render.PermissionVocabulary`:13-28

**Source Files:**

- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.renderLiteralArray.lines` (L233-L233) - Class
  - `scripts.contracts.generate-asyncapi-types.renderLiteralArray.lines.values.map() callback` (L233-L233) - Function
  - `scripts.contracts.generate-asyncapi-types.then() callback.restModels` (L475-L475) - Class
  - `scripts.contracts.generate-asyncapi-types.then() callback.restModels.models.flatMap() callback` (L475-L475) - Function
  - `scripts.contracts.generate-asyncapi-types.then() callback.modelBlocks` (L476-L481) - Class
  - `scripts.contracts.generate-asyncapi-types.then() callback.modelBlocks.models.filter() callback` (L477-L477) - Function
  - `scripts.contracts.generate-asyncapi-types.then() callback.modelBlocks.map() callback` (L479-L480) - Function
- `scripts/contracts/generate-operation-modules.ts`
  - `scripts.contracts.generate-operation-modules.OpenApiOperation` (L27-L31) - Interface
  - `scripts.contracts.generate-operation-modules.OpenApiDocument` (L34-L36) - Interface
  - `scripts.contracts.generate-operation-modules.entries.sort() callback` (L92-L92) - Function
  - `scripts.contracts.generate-operation-modules.rows` (L95-L97) - Class
  - `scripts.contracts.generate-operation-modules.rows.entries.map() callback` (L96-L96) - Function
- `scripts/contracts/generate-route-table.ts`
  - `scripts.contracts.generate-route-table.output` (L195-L222) - Class
  - `scripts.contracts.generate-route-table.output.rows.map() callback` (L217-L217) - Function
- `scripts/contracts/generate-shared-rules.ts`
  - `scripts.contracts.generate-shared-rules.modulesWith` (L50-L55) - Class
  - `scripts.contracts.generate-shared-rules.filter() callback` (L52-L52) - Function
  - `scripts.contracts.generate-shared-rules.modulesWith.map() callback` (L53-L53) - Function
  - `scripts.contracts.generate-shared-rules.modulesWith.filter() callback` (L54-L54) - Function
  - `scripts.contracts.generate-shared-rules.formatted` (L73-L80) - Class
  - `scripts.contracts.generate-shared-rules.formatted.then() callback` (L78-L79) - Function
  - `scripts.contracts.generate-shared-rules.writeRule` (L89-L108) - Class
  - `scripts.contracts.generate-shared-rules.writeRule.then() callback` (L104-L107) - Function
  - `scripts.contracts.generate-shared-rules.map() callback` (L110-L110) - Function
- `scripts/contracts/permission-vocabulary-render.ts`
  - `scripts.contracts.permission-vocabulary-render.PermissionVocabulary` (L13-L28) - Interface
  - `scripts.contracts.permission-vocabulary-render.stringList` (L41-L48) - Class
  - `scripts.contracts.permission-vocabulary-render.stringList.value.every() callback` (L45-L45) - Function
  - `scripts.contracts.permission-vocabulary-render.assertUnique.repeat` (L95-L95) - Class
  - `scripts.contracts.permission-vocabulary-render.assertUnique.repeat.list.find() callback` (L95-L95) - Function
  - `scripts.contracts.permission-vocabulary-render.readPermissionVocabulary.ruleIds.ruleActions.map() callback` (L135-L135) - Function
  - `scripts.contracts.permission-vocabulary-render.readPermissionVocabulary.pairs.subjects.map() callback` (L140-L140) - Function
  - `scripts.contracts.permission-vocabulary-render.readPermissionVocabulary.carried` (L145-L145) - Class
  - `scripts.contracts.permission-vocabulary-render.readPermissionVocabulary.carried.actions.filter() callback` (L145-L145) - Function
  - `scripts.contracts.permission-vocabulary-render.renderPermissionVocabulary.pairRows` (L179-L184) - Class
  - `scripts.contracts.permission-vocabulary-render.renderPermissionVocabulary.pairRows.map() callback` (L180-L183) - Function
- `scripts/contracts/shared-rules/render.ts`
  - `scripts.contracts.shared-rules.render.docblock` (L26-L34) - Class
  - `scripts.contracts.shared-rules.render.docblock.lines.map() callback` (L31-L31) - Function
  - `scripts.contracts.shared-rules.render.renderKeyed.rows` (L61-L64) - Class
  - `scripts.contracts.shared-rules.render.renderKeyed.rows.entries.map() callback` (L62-L63) - Function
  - `scripts.contracts.shared-rules.render.renderGenerated` (L104-L108) - Class
  - `scripts.contracts.shared-rules.render.renderGenerated.spec.exports.map() callback` (L107-L107) - Function
- `scripts/contracts/shared-rules/rules.ts`
  - `scripts.contracts.shared-rules.rules.staticPagesSchema.pages.refine() callback` (L77-L77) - Function
  - `scripts.contracts.shared-rules.rules.pages` (L95-L100) - Class
  - `scripts.contracts.shared-rules.rules.buildStaticPages.pages.flatMap() callback` (L98-L98) - Function
  - `scripts.contracts.shared-rules.rules.terms.refine() callback` (L116-L116) - Function
  - `scripts.contracts.shared-rules.rules.copyTermsSchema.terms.refine() callback` (L117-L117) - Function
  - `scripts.contracts.shared-rules.rules.copyTermsSchema.terms.refine() callback.every() callback` (L117-L117) - Function
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.sources` (L142-L147) - Class
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.sources.map() callback` (L144-L145) - Function
  - `scripts.contracts.shared-rules.rules.SHARED_RULES.'browser-storage'.derive.map() callback` (L194-L197) - Function

### Audit Runner Infrastructure & Documentation Integrity
Owns the execution environment for the Lighthouse audit and the cross-repository documentation integrity checks. chrome.ts launches Chrome with an egress lock (host-resolver-rules mapping all non-loopback hosts to ~NOTFOUND) and attaches Puppeteer. analytics-sink.ts captures the audit's network traffic for the egress-leak check. run.ts is the top-level orchestrator wiring Chrome launch, collection, evaluation, baseline comparison, and report output. On the documentation side, repo-references.ts validates cross-repository references and spec-headers.ts verifies header annotations match actual test structure. The egress lock is a security-critical boundary guaranteeing no network request leaves the machine during an audit.

**Related Classes/Methods**:

- `scripts.lighthouse.chrome.launchAuditBrowser`:52-71
- `scripts.lighthouse.evaluate.Evaluation`:55-62
- `scripts.docs.repo-references.allowed`:110-117
- `scripts.spec-headers.walkTypeScript`:38-45

**Source Files:**

- `scripts/docs/repo-references.ts`
  - `scripts.docs.repo-references.allowed` (L110-L117) - Class
  - `scripts.docs.repo-references.allowed.GENERATED_SUFFIXES.some() callback` (L111-L111) - Function
  - `scripts.docs.repo-references.allowed.ALLOWED.some() callback` (L113-L116) - Function
  - `scripts.docs.repo-references.resolves` (L236-L237) - Class
  - `scripts.docs.repo-references.resolves.SPELLINGS.some() callback` (L237-L237) - Function
- `scripts/lighthouse/analytics-sink.ts`
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink` (L35-L61) - Class
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>` (L36-L61) - Function
- `scripts/lighthouse/chrome.ts`
  - `scripts.lighthouse.chrome.AuditBrowser` (L40-L47) - Interface
  - `scripts.lighthouse.chrome.launchAuditBrowser` (L52-L71) - Class
  - `scripts.lighthouse.chrome.launchAuditBrowser.then() callback` (L55-L70) - Function
  - `scripts.lighthouse.chrome.launchAuditBrowser.then() callback.then() callback` (L66-L70) - Function
  - `scripts.lighthouse.chrome.launchAuditBrowser.then() callback.then() callback.close` (L69-L69) - Method
  - `scripts.lighthouse.chrome.launchAuditBrowser.then() callback.then() callback.close.then() callback` (L69-L69) - Function
- `scripts/lighthouse/evaluate.ts`
  - `scripts.lighthouse.evaluate.AuditResult` (L13-L22) - Interface
  - `scripts.lighthouse.evaluate.Report` (L25-L41) - Interface
  - `scripts.lighthouse.evaluate.CaseRuns` (L44-L49) - Interface
  - `scripts.lighthouse.evaluate.Evaluation` (L55-L62) - Interface
  - `scripts.lighthouse.evaluate.median.sorted` (L102-L102) - Class
  - `scripts.lighthouse.evaluate.median.sorted.values.toSorted() callback` (L102-L102) - Function
  - `scripts.lighthouse.evaluate.mediansOf.lcp.runs.map() callback` (L128-L128) - Function
  - `scripts.lighthouse.evaluate.mediansOf.fcp.runs.map() callback` (L129-L129) - Function
  - `scripts.lighthouse.evaluate.mediansOf.tbt.runs.map() callback` (L130-L130) - Function
  - `scripts.lighthouse.evaluate.mediansOf.si.runs.map() callback` (L131-L131) - Function
  - `scripts.lighthouse.evaluate.mediansOf.cls.runs.map() callback` (L132-L132) - Function
  - `scripts.lighthouse.evaluate.mediansOf.performance.runs.map() callback` (L133-L133) - Function
  - `scripts.lighthouse.evaluate.benchmarkWarning.now` (L257-L259) - Class
  - `scripts.lighthouse.evaluate.benchmarkWarning.now.runs.flatMap() callback` (L258-L258) - Function
  - `scripts.lighthouse.evaluate.benchmarkWarning.now.runs.flatMap() callback.entry.runs.map() callback` (L258-L258) - Function
- `scripts/lighthouse/run.ts`
  - `scripts.lighthouse.run.then() callback` (L110-L151) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.ReportMutant` (L13-L18) - Interface
  - `scripts.mutation.overlay.ReportTest` (L21-L26) - Interface
  - `scripts.mutation.overlay.StrykerReport` (L29-L33) - Interface
  - `scripts.mutation.overlay.mergeTests.idMaps.reports.map() callback` (L45-L61) - Function
  - `scripts.mutation.overlay.overlayReport.files.kept.map() callback` (L82-L82) - Function
  - `scripts.mutation.overlay.overlayReport.files.map() callback` (L84-L95) - Function
  - `scripts.mutation.overlay.overlayReport.files.map() callback.mutants.entry.mutants.map() callback` (L88-L93) - Function
- `scripts/spec-headers.ts`
  - `scripts.spec-headers.walkTypeScript` (L38-L45) - Class
  - `scripts.spec-headers.walkTypeScript.flatMap() callback` (L40-L44) - Function
