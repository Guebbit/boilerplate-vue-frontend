---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Design_Capture_Audit_Orchestration
---

```mermaid
graph LR
    CSS_Rule_Engine_Mutation_Report_Ingestion["CSS Rule Engine & Mutation Report Ingestion"]
    Audit_Orchestration_Runner_Pipeline["Audit Orchestration & Runner Pipeline"]
    Scan_Execution_Design_Capture_Pipeline["Scan Execution & Design Capture Pipeline"]
    Audit_Orchestration_Runner_Pipeline -- "Consumes mutation report path constant and baseline I/O contract for partial-run overlay" --> CSS_Rule_Engine_Mutation_Report_Ingestion
    Scan_Execution_Design_Capture_Pipeline -- "Invokes rule engine and consumes finding contract for report rendering" --> CSS_Rule_Engine_Mutation_Report_Ingestion
```

## Details

The orchestration layer around the design contract. It photographs the running app for design review (capture → manifest → batch planning), runs the Lighthouse audit end-to-end (discover cases, evaluate, baseline), and drives the mutation and spec-pairing runners. It consumes the same design policy and CSS sources as the enforcement core but operates at the run the audit level rather than the define the rule level.

### CSS Rule Engine & Mutation Report Ingestion
The rule-checking vocabulary and report-ingestion layer. Defines the structured rule contexts (RuleContext, TemplateContext, Allowance) and the RULE_CHECKS table that the scan engine evaluates against Vue templates and CSS. Also owns the mutation-test report pulling mechanism (pull-report) that fetches and normalizes Stryker JSON reports for downstream baseline comparison. This is the 'define the rule' level — it provides the data model and external-report ingestion that the execution and orchestration layers consume.

**Related Classes/Methods**:

- `scripts.audit.css-invasive.scan.RULE_CHECKS`:313-370

**Source Files:**

- `scripts/audit/css-invasive/scan.ts`
  - `scripts.audit.css-invasive.scan.CheckInfo` (L41-L46) - Interface
  - `scripts.audit.css-invasive.scan.Allowance` (L140-L153) - Interface
  - `scripts.audit.css-invasive.scan.Scan` (L156-L161) - Interface
  - `scripts.audit.css-invasive.scan.compoundsOf.compounds.compounds.filter() callback` (L231-L231) - Function
  - `scripts.audit.css-invasive.scan.isBareElement` (L235-L237) - Class
  - `scripts.audit.css-invasive.scan.isBareElement.compound.some() callback` (L236-L236) - Function
  - `scripts.audit.css-invasive.scan.isBareElement.compound.every() callback` (L237-L237) - Function
  - `scripts.audit.css-invasive.scan.deepReachesElement` (L243-L248) - Class
  - `scripts.audit.css-invasive.scan.deepReachesElement.deeps.some() callback` (L244-L247) - Function
  - `scripts.audit.css-invasive.scan.deepReachesElement.deeps.some() callback.deep.nodes.some() callback` (L245-L246) - Function
  - `scripts.audit.css-invasive.scan.deepReachesElement.deeps.some() callback.deep.nodes.some() callback.compounds.some() callback` (L246-L246) - Function
  - `scripts.audit.css-invasive.scan.classesOf` (L251-L257) - Class
  - `scripts.audit.css-invasive.scan.classesOf.selector.walkClasses() callback` (L253-L255) - Function
  - `scripts.audit.css-invasive.scan.usesDeep` (L260-L267) - Class
  - `scripts.audit.css-invasive.scan.usesDeep.selector.walk() callback` (L262-L265) - Function
  - `scripts.audit.css-invasive.scan.RuleContext` (L272-L277) - Interface
  - `scripts.audit.css-invasive.scan.declarationsOf` (L287-L288) - Class
  - `scripts.audit.css-invasive.scan.declarationsOf.rule.nodes.filter() callback` (L288-L288) - Function
  - `scripts.audit.css-invasive.scan.RULE_CHECKS` (L313-L370) - Class
  - `scripts.audit.css-invasive.scan.<function>.selectors.filter() callback` (L319-L321) - Function
  - `scripts.audit.css-invasive.scan.<function>.selectors.filter() callback.some() callback` (L320-L320) - Function
  - `scripts.audit.css-invasive.scan.RULE_CHECKS.<function>.selectors.filter() callback` (L341-L341) - Function
  - `scripts.audit.css-invasive.scan.RULE_CHECKS.<function>.selectors.filter() callback.some() callback` (L341-L341) - Function
  - `scripts.audit.css-invasive.scan.RULE_CHECKS.<function>` (L363-L368) - Function
  - `scripts.audit.css-invasive.scan.RULE_CHECKS.<function>.filter() callback` (L365-L366) - Function
  - `scripts.audit.css-invasive.scan.RULE_CHECKS.<function>.filter() callback.KNOBS.disallowedUnits.some() callback` (L366-L366) - Function
  - `scripts.audit.css-invasive.scan.RULE_CHECKS.<function>.map() callback` (L368-L368) - Function
  - `scripts.audit.css-invasive.scan.classesIn` (L441-L451) - Class
  - `scripts.audit.css-invasive.scan.classesIn.container.walkRules() callback` (L443-L449) - Function
  - `scripts.audit.css-invasive.scan.classesIn.container.walkRules() callback.nodes.flatMap() callback` (L447-L447) - Function
  - `scripts.audit.css-invasive.scan.tailwindUtilities` (L460-L468) - Class
  - `scripts.audit.css-invasive.scan.tailwindUtilities.candidates` (L461-L461) - Class
  - `scripts.audit.css-invasive.scan.tailwindUtilities.candidates.parsed.flatMap() callback` (L461-L461) - Function
  - `scripts.audit.css-invasive.scan.tailwindUtilities.walkAtRules('layer') callback` (L464-L466) - Function
  - `scripts.audit.css-invasive.scan.scanCss.hits.parsed.flatMap() callback` (L481-L487) - Function
  - `scripts.audit.css-invasive.scan.scanCss.hits.parsed.flatMap() callback.root.walkRules() callback` (L483-L485) - Function
  - `scripts.audit.css-invasive.scan.TemplateProp` (L522-L535) - Interface
  - `scripts.audit.css-invasive.scan.TemplateContext` (L579-L582) - Interface
  - `scripts.audit.css-invasive.scan.ClassSource` (L606-L611) - Interface
  - `scripts.audit.css-invasive.scan.ElementOffence` (L706-L715) - Interface
  - `scripts.audit.css-invasive.scan.<function>` (L727-L733) - Function
  - `scripts.audit.css-invasive.scan.<function>.filter() callback` (L729-L729) - Function
  - `scripts.audit.css-invasive.scan.<function>.map() callback` (L730-L733) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback.named` (L833-L836) - Class
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback.named.nodes.flatMap() callback` (L835-L835) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback.named.filter() callback` (L836-L836) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback.real` (L837-L839) - Class
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback.real.filter() callback` (L838-L838) - Function
  - `scripts.audit.css-invasive.scan.scanTemplate.hits.elements.flatMap() callback` (L879-L890) - Function
  - `scripts.audit.css-invasive.scan.scanTemplate.hits.elements.flatMap() callback.ELEMENT_CHECKS.flatMap() callback` (L880-L889) - Function
  - `scripts.audit.css-invasive.scan.scanTemplate.hits.elements.flatMap() callback.ELEMENT_CHECKS.flatMap() callback.map() callback` (L881-L888) - Function
  - `scripts.audit.css-invasive.scan.vuetifyClasses` (L917-L926) - Class
  - `scripts.audit.css-invasive.scan.vuetifyClasses.flatMap() callback` (L920-L922) - Function
  - `scripts.audit.css-invasive.scan.vuetifyClasses.map() callback` (L923-L923) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback` (L987-L1007) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.filter() callback` (L989-L989) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.flatMap() callback` (L990-L1007) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.flatMap() callback.unknown` (L998-L1000) - Class
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.flatMap() callback.unknown.map() callback` (L999-L999) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.flatMap() callback.unknown.filter() callback` (L1000-L1000) - Function
  - `scripts.audit.css-invasive.scan.scanScript.allowances.lines.flatMap() callback` (L1009-L1016) - Function
- `scripts/mutation/pull-report.ts`
  - `scripts.mutation.pull-report.files.map() callback` (L38-L41) - Function
  - `scripts.mutation.pull-report.then() callback` (L45-L50) - Function
  - `scripts.mutation.pull-report.catch() callback` (L51-L54) - Function
- `src/infrastructure/utils/money.ts`
  - `src.infrastructure.utils.money.sumDecimals` (L97-L103) - Class
  - `src.infrastructure.utils.money.sumDecimals.scale` (L98-L98) - Class
  - `src.infrastructure.utils.money.sumDecimals.scale.amounts.map() callback` (L98-L98) - Function
  - `src.infrastructure.utils.money.sumDecimals.amounts.reduce() callback` (L100-L100) - Function
- `src/infrastructure/utils/single-flight.ts`
  - `src.infrastructure.utils.single-flight.singleFlight` (L15-L33) - Class
  - `src.infrastructure.utils.single-flight.singleFlight.<function>` (L19-L32) - Function
- `src/modules/notes/composables/use-note-transition.ts`
  - `src.modules.notes.composables.use-note-transition.changeStatus` (L53-L70) - Class

### Audit Orchestration & Runner Pipeline
The top-level orchestration that drives each audit end-to-end. Discovers Lighthouse cases from module directories, configures the audit build environment (loopback URLs, generator scripts), launches the browser, collects runs, evaluates against baselines, and renders summaries. Drives the Stryker mutation runner with OOM-watchdog, concurrency tuning, and partial-run report overlay. Resolves spec-pairing identity (shared-file problem detection) for the pairing runner. This is the 'run the audit' level — the entry points and control flow that tie environment, discovery, execution, evaluation, and reporting together.

**Related Classes/Methods**:

- `scripts.lighthouse.run.discoverCases`:43-53
- `scripts.mutation.run-tests.main`:194-243
- `scripts.lighthouse.audit-environment.generatorScripts`:39-43
- `scripts.mutation.baseline.missingFromReport`:185-191
- `scripts.pairing.spec-identity.sharedFileProblems`:244-245

**Source Files:**

- `scripts/lighthouse/audit-environment.ts`
  - `scripts.lighthouse.audit-environment.generatorScripts` (L39-L43) - Class
  - `scripts.lighthouse.audit-environment.generatorScripts.filter() callback` (L41-L41) - Function
  - `scripts.lighthouse.audit-environment.generatorScripts.map() callback` (L43-L43) - Function
- `scripts/lighthouse/run.ts`
  - `scripts.lighthouse.run.discoverCases` (L43-L53) - Class
  - `scripts.lighthouse.run.discoverCases.filter() callback` (L47-L47) - Function
  - `scripts.lighthouse.run.discoverCases.map() callback` (L48-L51) - Function
  - `scripts.lighthouse.run.discoverCases.map() callback.then() callback` (L49-L51) - Function
  - `scripts.lighthouse.run.discoverCases.then() callback` (L53-L53) - Function
- `scripts/lighthouse/summary.ts`
  - `scripts.lighthouse.summary.row.cells.TIMING.map() callback` (L18-L21) - Function
  - `scripts.lighthouse.summary.row.cells` (L18-L22) - Class
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.missingFromReport` (L185-L191) - Class
  - `scripts.mutation.baseline.missingFromReport.filter() callback` (L190-L190) - Function
  - `scripts.mutation.baseline.formatRegressions.lines` (L243-L246) - Class
  - `scripts.mutation.baseline.formatRegressions.lines.regressed.map() callback` (L244-L245) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.overlayReport.kept` (L77-L77) - Class
  - `scripts.mutation.overlay.overlayReport.kept.filter() callback` (L77-L77) - Function
- `scripts/mutation/run-tests.ts`
  - `scripts.mutation.run-tests.partial` (L167-L169) - Class
  - `scripts.mutation.run-tests.partial.passthrough.some() callback` (L168-L168) - Function
  - `scripts.mutation.run-tests.main` (L194-L243) - Class
  - `scripts.mutation.run-tests.main.stryker.stdout.on('data') callback` (L216-L236) - Function
  - `scripts.mutation.run-tests.main.stryker.on('exit') callback` (L238-L242) - Function
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.sharedFileProblems` (L244-L245) - Class
  - `scripts.pairing.spec-identity.sharedFileProblems.comparisons.filter() callback` (L245-L245) - Function

### Scan Execution & Design Capture Pipeline
The execution and reporting layer that actually walks the application source. Runs scanApp over shipped scripts and Vue templates, applies allowances, extracts dynamic class tokens, and produces CssFinding results. Renders those findings as human-readable blocks or JSON for agent consumption. Photographs the running app via the e2e capture pipeline (scope resolution → serial e2e run → manifest merge), then plans reviewer batches by image-token and tile budgets. Also performs code-shape shallow-candidate analysis (re-export detection) to flag structural drift. This is the 'execute and report' level — the concrete scanning, capture, and output formatting.

**Related Classes/Methods**:

- `scripts.audit.css-invasive.report.print`:39-52
- `scripts.audit.code-shape.scripts.shallow-candidates.reExportedBy`:479-490

**Source Files:**

- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.reExportedBy` (L479-L490) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.reExportedBy.clause.elements.filter() callback` (L486-L486) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.reExportedBy.map() callback` (L488-L488) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.publishedFiles.queue` (L566-L566) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.publishedFiles.queue.filter() callback` (L566-L566) - Function
- `scripts/audit/css-invasive/report.ts`
  - `scripts.audit.css-invasive.report.print` (L39-L52) - Class
  - `scripts.audit.css-invasive.report.print.findings.map() callback` (L47-L47) - Function
  - `scripts.audit.css-invasive.report.then() callback` (L55-L57) - Function
- `scripts/audit/css-invasive/scan.ts`
  - `scripts.audit.css-invasive.scan.CssFinding` (L114-L127) - Interface
  - `scripts.audit.css-invasive.scan.RawHit` (L132-L135) - Interface
  - `scripts.audit.css-invasive.scan.ruleHits.RULE_CHECKS.flatMap() callback.pieces` (L394-L394) - Class
  - `scripts.audit.css-invasive.scan.ruleHits.RULE_CHECKS.flatMap() callback.pieces.map() callback` (L394-L394) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.first` (L686-L686) - Class
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.first.source.names.flatMap() callback` (L686-L686) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.second.first.flatMap() callback` (L687-L688) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.second` (L687-L689) - Class
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.second.first.flatMap() callback.binding.names.flatMap() callback` (L688-L688) - Function
  - `scripts.audit.css-invasive.scan.templateAllowances.nodes.flatMap() callback.next` (L796-L796) - Class
  - `scripts.audit.css-invasive.scan.templateAllowances.nodes.flatMap() callback.next.find() callback` (L796-L796) - Function
  - `scripts.audit.css-invasive.scan.scriptsOf` (L968-L974) - Class
  - `scripts.audit.css-invasive.scan.scriptsOf.flatMap() callback` (L971-L972) - Function
  - `scripts.audit.css-invasive.scan.shippedScripts` (L1021-L1024) - Class
  - `scripts.audit.css-invasive.scan.shippedScripts.filter() callback` (L1023-L1023) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.own` (L1051-L1077) - Class
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback` (L1051-L1077) - Function
  - `scripts.audit.css-invasive.scan.scanApp.scripts` (L1090-L1090) - Class
  - `scripts.audit.css-invasive.scan.scanApp.scripts.map() callback` (L1090-L1090) - Function
- `scripts/audit/design-manual/scripts/capture.ts`
  - `scripts.audit.design-manual.scripts.capture.then() callback.tiles` (L146-L149) - Class
  - `scripts.audit.design-manual.scripts.capture.then() callback.tiles.manifest.shots.reduce() callback` (L147-L147) - Function
- `scripts/audit/design-manual/scripts/plan-batches.ts`
  - `scripts.audit.design-manual.scripts.plan-batches.BatchBudget` (L25-L30) - Interface
  - `scripts.audit.design-manual.scripts.plan-batches.Batch` (L38-L49) - Interface
  - `scripts.audit.design-manual.scripts.plan-batches.BatchPlan` (L54-L59) - Interface
  - `scripts.audit.design-manual.scripts.plan-batches.CaseGroup` (L65-L70) - Interface
  - `scripts.audit.design-manual.scripts.plan-batches.planBatches.planned.flatMap() callback` (L132-L138) - Function
  - `scripts.audit.design-manual.scripts.plan-batches.planBatches.planned` (L132-L139) - Class
  - `scripts.audit.design-manual.scripts.plan-batches.planBatches.planned.flatMap() callback.batches.map() callback` (L135-L138) - Function
- `scripts/audit/unused-locale-keys/scan.ts`
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.sourceText` (L81-L83) - Class
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.sourceText.map() callback` (L82-L82) - Function
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.dictionaries` (L86-L86) - Class
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.dictionaries.files.map() callback` (L86-L86) - Function
- `scripts/contracts/shared-rules/rules.ts`
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.declared.sources.flatMap() callback` (L148-L151) - Function
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.declared` (L148-L152) - Class
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.declared.sources.flatMap() callback.flatMap() callback` (L149-L150) - Function
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.declared.sources.flatMap() callback.flatMap() callback.map() callback` (L150-L150) - Function
