---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Design_Policy_CSS_Audit
---

```mermaid
graph LR
    Design_Capture_Audit_Orchestration["Design Capture & Audit Orchestration"]
    UI_Design_System_Composable_Layer["UI Design-System Composable Layer"]
    Design_Policy_CSS_Contract_Enforcement["Design Policy & CSS Contract Enforcement"]
    Design_Capture_Audit_Orchestration -- "Renders the composable layer in a live browser and photographs the result for design review" --> UI_Design_System_Composable_Layer
    Design_Capture_Audit_Orchestration -- "Consumes the design policy, CSS source inventory, and audit environment as its enforcement inputs" --> Design_Policy_CSS_Contract_Enforcement
    Design_Policy_CSS_Contract_Enforcement -- "Derives the design contract (theme tokens, CSS source inventory) from the live Vuetify theme and SFC sources it polices" --> UI_Design_System_Composable_Layer
    click Design_Capture_Audit_Orchestration href "./Design_Capture_Audit_Orchestration.md" "Details"
    click UI_Design_System_Composable_Layer href "./UI_Design_System_Composable_Layer.md" "Details"
    click Design_Policy_CSS_Contract_Enforcement href "./Design_Policy_CSS_Contract_Enforcement.md" "Details"
```

## Details

Enforces the design-system contract at build time by scanning all CSS sources (document styles, SFC <style> blocks, Vue files), validating theme-token usage against the allowed palette, running ESLint theme-token template checks, and preparing the Lighthouse audit environment — ensuring no off-palette or ad-hoc styling slips into the shipped bundle.

### Design Capture & Audit Orchestration [[Expand]](./Design_Capture_Audit_Orchestration.md)
The orchestration layer around the design contract. It photographs the running app for design review (capture → manifest → batch planning), runs the Lighthouse audit end-to-end (discover cases, evaluate, baseline), and drives the mutation and spec-pairing runners. It consumes the same design policy and CSS sources as the enforcement core but operates at the run the audit level rather than the define the rule level.

**Related Classes/Methods**:

- `scripts.lighthouse.run.discoverCases`:43-53
- `scripts.mutation.run-tests.main`:194-243
- `scripts.audit.css-invasive.report.print`:39-52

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
  - `scripts.audit.css-invasive.scan.CheckInfo` (L41-L46) - Interface
  - `scripts.audit.css-invasive.scan.CssFinding` (L114-L127) - Interface
  - `scripts.audit.css-invasive.scan.RawHit` (L132-L135) - Interface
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
  - `scripts.audit.css-invasive.scan.ruleHits.RULE_CHECKS.flatMap() callback.pieces` (L394-L394) - Class
  - `scripts.audit.css-invasive.scan.ruleHits.RULE_CHECKS.flatMap() callback.pieces.map() callback` (L394-L394) - Function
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
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.first` (L686-L686) - Class
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.first.source.names.flatMap() callback` (L686-L686) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.second.first.flatMap() callback` (L687-L688) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.second` (L687-L689) - Class
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.second.first.flatMap() callback.binding.names.flatMap() callback` (L688-L688) - Function
  - `scripts.audit.css-invasive.scan.ElementOffence` (L706-L715) - Interface
  - `scripts.audit.css-invasive.scan.<function>` (L727-L733) - Function
  - `scripts.audit.css-invasive.scan.<function>.filter() callback` (L729-L729) - Function
  - `scripts.audit.css-invasive.scan.<function>.map() callback` (L730-L733) - Function
  - `scripts.audit.css-invasive.scan.templateAllowances.nodes.flatMap() callback.next` (L796-L796) - Class
  - `scripts.audit.css-invasive.scan.templateAllowances.nodes.flatMap() callback.next.find() callback` (L796-L796) - Function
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
  - `scripts.audit.css-invasive.scan.scriptsOf` (L968-L974) - Class
  - `scripts.audit.css-invasive.scan.scriptsOf.flatMap() callback` (L971-L972) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback` (L987-L1007) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.filter() callback` (L989-L989) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.flatMap() callback` (L990-L1007) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.flatMap() callback.unknown` (L998-L1000) - Class
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.flatMap() callback.unknown.map() callback` (L999-L999) - Function
  - `scripts.audit.css-invasive.scan.scanScript.hits.flatMap() callback.flatMap() callback.unknown.filter() callback` (L1000-L1000) - Function
  - `scripts.audit.css-invasive.scan.scanScript.allowances.lines.flatMap() callback` (L1009-L1016) - Function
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
- `scripts/mutation/pull-report.ts`
  - `scripts.mutation.pull-report.files.map() callback` (L38-L41) - Function
  - `scripts.mutation.pull-report.then() callback` (L45-L50) - Function
  - `scripts.mutation.pull-report.catch() callback` (L51-L54) - Function
- `scripts/mutation/run-tests.ts`
  - `scripts.mutation.run-tests.partial` (L167-L169) - Class
  - `scripts.mutation.run-tests.partial.passthrough.some() callback` (L168-L168) - Function
  - `scripts.mutation.run-tests.main` (L194-L243) - Class
  - `scripts.mutation.run-tests.main.stryker.stdout.on('data') callback` (L216-L236) - Function
  - `scripts.mutation.run-tests.main.stryker.on('exit') callback` (L238-L242) - Function
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.sharedFileProblems` (L244-L245) - Class
  - `scripts.pairing.spec-identity.sharedFileProblems.comparisons.filter() callback` (L245-L245) - Function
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

### UI Design-System Composable Layer [[Expand]](./UI_Design_System_Composable_Layer.md)
The presentation-layer composable and dialog-store surface that the design rules police. It provides the reusable UI behaviors (focus tooltip, copy-to-clipboard, hold-while-submitting, leave guard, list search/URL state, filter choices) and the shared dialog store. These are the consumers of the design system whose markup and styling must satisfy the theme-token and invasive-CSS contracts defined in the enforcement core.

**Related Classes/Methods**:

- `src.ui.dialog.useDialogStore`:83-123
- `src.app.components.use-focus-tooltip.useFocusTooltip`:52-72
- `src.ui.composables.use-hold-while-submitting.holdWhileSubmitting`:20-32
- `src.ui.composables.use-leave-guard.useLeaveGuard`:50-130

**Source Files:**

- `src/app/components/use-focus-tooltip.ts`
  - `src.app.components.use-focus-tooltip.FocusTooltip` (L16-L33) - Interface
  - `src.app.components.use-focus-tooltip.useFocusTooltip` (L52-L72) - Class
  - `src.app.components.use-focus-tooltip.useFocusTooltip.openTooltipOnRealFocus` (L61-L64) - Method
  - `src.app.components.use-focus-tooltip.useFocusTooltip.closeTooltip` (L65-L70) - Method
  - `src.app.components.use-focus-tooltip.useFocusTooltip.closeTooltip.setTimeout() callback` (L67-L69) - Function
- `src/ui/composables/use-any-filter-choice.ts`
  - `src.ui.composables.use-any-filter-choice.useAnyFilterChoice` (L23-L30) - Class
  - `src.ui.composables.use-any-filter-choice.useAnyFilterChoice.get` (L28-L28) - Method
  - `src.ui.composables.use-any-filter-choice.useAnyFilterChoice.set` (L29-L29) - Method
- `src/ui/composables/use-copy-to-clipboard.ts`
  - `src.ui.composables.use-copy-to-clipboard.useCopyToClipboard` (L25-L35) - Class
  - `src.ui.composables.use-copy-to-clipboard.useCopyToClipboard.<function>` (L30-L34) - Function
  - `src.ui.composables.use-copy-to-clipboard.useCopyToClipboard.<function>.then() callback` (L31-L34) - Function
- `src/ui/composables/use-deleted-filter-options.ts`
  - `src.ui.composables.use-deleted-filter-options.DeletedFilterOption` (L22-L27) - Interface
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterOptions` (L34-L42) - Class
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterOptions.computed() callback` (L37-L41) - Function
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterChoice` (L52-L61) - Class
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterChoice.get` (L57-L57) - Method
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterChoice.set` (L58-L60) - Method
- `src/ui/composables/use-hold-while-submitting.ts`
  - `src.ui.composables.use-hold-while-submitting.holdWhileSubmitting` (L20-L32) - Class
  - `src.ui.composables.use-hold-while-submitting.holdWhileSubmitting.computed() callback` (L25-L31) - Function
- `src/ui/composables/use-leave-guard.ts`
  - `src.ui.composables.use-leave-guard.UseLeaveGuardReturn` (L16-L22) - Interface
  - `src.ui.composables.use-leave-guard.LeaveGuardWords` (L28-L37) - Interface
  - `src.ui.composables.use-leave-guard.useLeaveGuard` (L50-L130) - Class
  - `src.ui.composables.use-leave-guard.watch() callback` (L68-L70) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.onBeforeRouteLeave() callback` (L76-L97) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.onBeforeRouteLeave() callback.then() callback` (L89-L96) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.onBeforeRouteLeave() callback.then() callback.then() callback` (L92-L95) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.watch() callback` (L117-L120) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.onScopeDispose() callback` (L123-L123) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.markSaved` (L126-L128) - Method
- `src/ui/composables/use-list-search.ts`
  - `src.ui.composables.use-list-search.ListSearchOptions` (L12-L29) - Interface
  - `src.ui.composables.use-list-search.ListSearchHandlers` (L34-L39) - Interface
  - `src.ui.composables.use-list-search.useListSearch` (L47-L63) - Class
  - `src.ui.composables.use-list-search.useListSearch.handleSearch` (L50-L54) - Method
  - `src.ui.composables.use-list-search.useListSearch.handleReset` (L55-L62) - Method
- `src/ui/composables/use-list-url-state.ts`
  - `src.ui.composables.use-list-url-state.ListUrlStateOptions` (L49-L66) - Interface
  - `src.ui.composables.use-list-url-state.ListUrlState` (L71-L77) - Interface
  - `src.ui.composables.use-list-url-state.useListUrlState.ownKeys` (L143-L143) - Class
  - `src.ui.composables.use-list-url-state.useListUrlState.ownKeys.map() callback` (L143-L143) - Function
  - `src.ui.composables.use-list-url-state.useListUrlState.hydrate.present` (L151-L151) - Class
  - `src.ui.composables.use-list-url-state.useListUrlState.hydrate.present.ownKeys.some() callback` (L151-L151) - Function
  - `src.ui.composables.use-list-url-state.useListUrlState.sync.foreign` (L190-L192) - Class
  - `src.ui.composables.use-list-url-state.useListUrlState.sync.foreign.filter() callback` (L191-L191) - Function
- `src/ui/composables/use-media-query.ts`
  - `src.ui.composables.use-media-query.useMediaQuery` (L20-L47) - Class
  - `src.ui.composables.use-media-query.useMediaQuery.onScopeDispose() callback` (L42-L44) - Function
- `src/ui/composables/use-return-focus.ts`
  - `src.ui.composables.use-return-focus.useReturnFocus` (L17-L68) - Class
  - `src.ui.composables.use-return-focus.useReturnFocus.watch() callback` (L46-L56) - Function
  - `src.ui.composables.use-return-focus.useReturnFocus.watch() callback.nextTick() callback` (L55-L55) - Function
  - `src.ui.composables.use-return-focus.useReturnFocus.onScopeDispose() callback` (L62-L67) - Function
  - `src.ui.composables.use-return-focus.useReturnFocus.onScopeDispose() callback.nextTick() callback` (L66-L66) - Function
- `src/ui/composables/use-row-actions.ts`
  - `src.ui.composables.use-row-actions.RowActionErrorSink` (L18-L27) - Interface
  - `src.ui.composables.use-row-actions.RowActionRequest` (L32-L45) - Interface
  - `src.ui.composables.use-row-actions.ConfirmedRowActionRequest` (L50-L59) - Interface
  - `src.ui.composables.use-row-actions.UseRowActionsReturn` (L64-L74) - Interface
  - `src.ui.composables.use-row-actions.run` (L94-L101) - Class
  - `src.ui.composables.use-row-actions.run.then() callback` (L97-L97) - Function
  - `src.ui.composables.use-row-actions.useRowActions.run.then() callback` (L99-L99) - Function
  - `src.ui.composables.use-row-actions.useRowActions.run.catch() callback` (L100-L100) - Function
  - `src.ui.composables.use-row-actions.runConfirmed` (L109-L114) - Class
  - `src.ui.composables.use-row-actions.useRowActions.runConfirmed.singleFlight() callback` (L110-L113) - Function
  - `src.ui.composables.use-row-actions.useRowActions.runConfirmed.singleFlight() callback.then() callback` (L113-L113) - Function
- `src/ui/composables/use-theme-color-meta.ts`
  - `src.ui.composables.use-theme-color-meta.useThemeColorMeta` (L18-L37) - Class
  - `src.ui.composables.use-theme-color-meta.watch() callback` (L27-L27) - Function
  - `src.ui.composables.use-theme-color-meta.useThemeColorMeta.watch() callback` (L28-L34) - Function
- `src/ui/composables/use-touch-friendly-size.ts`
  - `src.ui.composables.use-touch-friendly-size.useIsTouch` (L25-L35) - Class
  - `src.ui.composables.use-touch-friendly-size.useIsTouch.computed() callback` (L34-L34) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchFriendlySize` (L43-L47) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchFriendlySize.computed() callback` (L46-L46) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchTarget` (L55-L59) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchTarget.computed() callback` (L58-L58) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchChipSize` (L67-L71) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchChipSize.computed() callback` (L70-L70) - Function
- `src/ui/composables/use-translation-tab-order.ts`
  - `src.ui.composables.use-translation-tab-order.useTranslationTabOrder` (L23-L34) - Class
  - `src.ui.composables.use-translation-tab-order.useTranslationTabOrder.computed() callback` (L27-L34) - Function
  - `src.ui.composables.use-translation-tab-order.computed() callback.tags.filter() callback` (L30-L30) - Function
  - `src.ui.composables.use-translation-tab-order.useTranslationTabOrder.computed() callback.tags` (L30-L30) - Class
  - `src.ui.composables.use-translation-tab-order.useTranslationTabOrder.computed() callback.tags.filter() callback` (L32-L32) - Function
- `src/ui/dialog.ts`
  - `src.ui.dialog.DialogRequest` (L17-L51) - Interface
  - `src.ui.dialog.DialogEntry` (L56-L65) - Interface
  - `src.ui.dialog.useDialogStore` (L83-L123) - Class
  - `src.ui.dialog.useDialogStore.defineStore('dialog') callback` (L83-L123) - Function
  - `src.ui.dialog.defineStore('dialog') callback.confirm` (L100-L103) - Class
  - `src.ui.dialog.useDialogStore.defineStore('dialog') callback.confirm.<function>` (L101-L103) - Function
- `src/ui/directives/focusable-scroll.ts`
  - `src.ui.directives.focusable-scroll.vFocusableScroll` (L20-L36) - Class
  - `src.ui.directives.focusable-scroll.vFocusableScroll.mounted` (L22-L29) - Method
  - `src.ui.directives.focusable-scroll.vFocusableScroll.updated` (L31-L35) - Method
- `src/ui/vuetify/icons.ts`
  - `src.ui.vuetify.icons.lucideIconSet` (L122-L138) - Class
  - `src.ui.vuetify.icons.lucideIconSet.component` (L132-L137) - Method

### Design Policy & CSS Contract Enforcement [[Expand]](./Design_Policy_CSS_Contract_Enforcement.md)
The core of the subsystem. It defines the single source of truth for the design contract (DESIGN_POLICY, themeColorNames) derived from the live Vuetify theme, collects all shipped CSS sources with line provenance, and provides the invasive-CSS scanner plus the ESLint theme-token rule that reject off-palette literals, unknown theme variables, and invasive selectors. It also prepares the hermetic Lighthouse audit environment (loopback URLs, generator script ordering). This is the gate that ensures no ad-hoc styling slips into the bundle.

**Related Classes/Methods**:

- `scripts.css-sources.cssSources`:77-80
- `scripts.css-sources.documentCssSources`:87-96

**Source Files:**

- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.virtualFiles` (L70-L75) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.virtualFiles.map() callback` (L71-L74) - Function
- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.own.declared.parameters.map() callback` (L410-L413) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.own` (L410-L414) - Class
- `scripts/audit/css-invasive/report.ts`
  - `scripts.audit.css-invasive.report.countsByCheck.counts.map() callback` (L18-L18) - Function
  - `scripts.audit.css-invasive.report.countsByCheck.counts` (L18-L21) - Class
  - `scripts.audit.css-invasive.report.catch() callback` (L58-L63) - Function
- `scripts/audit/css-invasive/scan.ts`
  - `scripts.audit.css-invasive.scan.ruleHits` (L391-L407) - Class
  - `scripts.audit.css-invasive.scan.ruleHits.RULE_CHECKS.flatMap() callback` (L393-L406) - Function
  - `scripts.audit.css-invasive.scan.cssAllowances` (L423-L438) - Class
  - `scripts.audit.css-invasive.scan.cssAllowances.root.walkComments() callback` (L425-L436) - Function
  - `scripts.audit.css-invasive.scan.scanCss.parsed` (L479-L479) - Class
  - `scripts.audit.css-invasive.scan.scanCss.parsed.sources.map() callback` (L479-L479) - Function
  - `scripts.audit.css-invasive.scan.scanCss.allowances.parsed.flatMap() callback` (L490-L490) - Function
  - `scripts.audit.css-invasive.scan.TemplateNode` (L502-L517) - Interface
  - `scripts.audit.css-invasive.scan.childrenOf` (L542-L543) - Class
  - `scripts.audit.css-invasive.scan.childrenOf.filter() callback` (L543-L543) - Function
  - `scripts.audit.css-invasive.scan.vuetifyComponent` (L559-L563) - Class
  - `scripts.audit.css-invasive.scan.vuetifyComponent.tag.replaceAll() callback` (L562-L562) - Function
  - `scripts.audit.css-invasive.scan.staticAttribute` (L585-L586) - Class
  - `scripts.audit.css-invasive.scan.staticAttribute.node.props.find() callback` (L586-L586) - Function
  - `scripts.audit.css-invasive.scan.titleAttribute` (L589-L594) - Class
  - `scripts.audit.css-invasive.scan.titleAttribute.node.props.find() callback` (L591-L593) - Function
  - `scripts.audit.css-invasive.scan.tokensOf` (L640-L641) - Class
  - `scripts.audit.css-invasive.scan.tokensOf.strings.flatMap() callback` (L641-L641) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens` (L671-L691) - Class
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.expression` (L675-L678) - Class
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.expression.node.props.find() callback` (L676-L677) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.flatMap() callback` (L690-L690) - Function
  - `scripts.audit.css-invasive.scan.ELEMENT_CHECKS` (L724-L772) - Class
  - `scripts.audit.css-invasive.scan.ELEMENT_CHECKS.<function>.filter() callback` (L751-L751) - Function
  - `scripts.audit.css-invasive.scan.ELEMENT_CHECKS.<function>.map() callback` (L752-L755) - Function
  - `scripts.audit.css-invasive.scan.ELEMENT_CHECKS.<function>` (L759-L770) - Function
  - `scripts.audit.css-invasive.scan.elementsOf` (L775-L781) - Class
  - `scripts.audit.css-invasive.scan.elementsOf.nodes.flatMap() callback` (L776-L781) - Function
  - `scripts.audit.css-invasive.scan.templateAllowances` (L794-L807) - Class
  - `scripts.audit.css-invasive.scan.templateAllowances.nodes.flatMap() callback` (L795-L807) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits` (L819-L855) - Class
  - `scripts.audit.css-invasive.scan.rootOverrideHits.onVuetify` (L824-L828) - Class
  - `scripts.audit.css-invasive.scan.rootOverrideHits.onVuetify.elements.filter() callback` (L826-L826) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.onVuetify.flatMap() callback` (L827-L827) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback` (L830-L854) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback` (L832-L852) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback.snippet.real.map() callback` (L848-L848) - Function
  - `scripts.audit.css-invasive.scan.scanTemplate.elements` (L874-L877) - Class
  - `scripts.audit.css-invasive.scan.scanTemplate.elements.map() callback` (L874-L877) - Function
  - `scripts.audit.css-invasive.scan.vuetifyParts` (L1029-L1034) - Class
  - `scripts.audit.css-invasive.scan.vuetifyParts.map() callback` (L1032-L1032) - Function
  - `scripts.audit.css-invasive.scan.vuetifyParts.filter() callback` (L1033-L1033) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances` (L1049-L1079) - Class
  - `scripts.audit.css-invasive.scan.applyAllowances.kept` (L1050-L1050) - Class
  - `scripts.audit.css-invasive.scan.applyAllowances.kept.hits.filter() callback` (L1050-L1050) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.kept.hits.filter() callback.allowances.every() callback` (L1050-L1050) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback.covered` (L1052-L1052) - Class
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback.covered.hits.filter() callback` (L1052-L1052) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback.broad` (L1053-L1055) - Class
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback.broad.covered.some() callback` (L1054-L1054) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.kept.map() callback` (L1078-L1078) - Function
  - `scripts.audit.css-invasive.scan.scanApp` (L1086-L1098) - Class
  - `scripts.audit.css-invasive.scan.scanApp.templates` (L1089-L1089) - Class
  - `scripts.audit.css-invasive.scan.scanApp.templates.map() callback` (L1089-L1089) - Function
  - `scripts.audit.css-invasive.scan.scanApp.hits.all.flatMap() callback` (L1093-L1093) - Function
  - `scripts.audit.css-invasive.scan.scanApp.allowances.all.flatMap() callback` (L1094-L1094) - Function
  - `scripts.audit.css-invasive.scan.scanApp.toSorted() callback` (L1096-L1096) - Function
- `scripts/audit/design-manual/scripts/capture.ts`
  - `scripts.audit.design-manual.scripts.capture.sweptModules` (L41-L44) - Class
  - `scripts.audit.design-manual.scripts.capture.sweptModules.filter() callback` (L42-L43) - Function
- `scripts/audit/design-manual/scripts/check-report.ts`
  - `scripts.audit.design-manual.scripts.check-report.cellsOf` (L58-L64) - Class
  - `scripts.audit.design-manual.scripts.check-report.cellsOf.map() callback` (L64-L64) - Function
  - `scripts.audit.design-manual.scripts.check-report.checkReport` (L148-L187) - Class
  - `scripts.audit.design-manual.scripts.check-report.checkReport.cells.every() callback` (L171-L171) - Function
- `scripts/audit/design-manual/scripts/plan.ts`
  - `scripts.audit.design-manual.scripts.plan.shots` (L29-L31) - Class
  - `scripts.audit.design-manual.scripts.plan.shots.manifest.shots.filter() callback` (L30-L30) - Function
- `scripts/audit/unused-locale-keys/scan.ts`
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.haystack.dictionaries.map() callback` (L87-L87) - Function
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.haystack` (L87-L89) - Class
- `scripts/css-sources.ts`
  - `scripts.css-sources.CssSource` (L23-L34) - Interface
  - `scripts.css-sources.vueFiles` (L42-L47) - Class
  - `scripts.css-sources.vueFiles.flatMap() callback` (L43-L47) - Function
  - `scripts.css-sources.sfcStyles` (L63-L70) - Class
  - `scripts.css-sources.sfcStyles.descriptor.styles.map() callback` (L64-L70) - Function
  - `scripts.css-sources.cssSources` (L77-L80) - Class
  - `scripts.css-sources.cssSources.flatMap() callback` (L79-L79) - Function
  - `scripts.css-sources.documentCssSources` (L87-L96) - Class
  - `scripts.css-sources.documentCssSources.map() callback` (L89-L95) - Function
- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames.steps.flatMap() callback` (L42-L43) - Function
  - `scripts.design-policy.themeColorNames.steps` (L42-L44) - Class
  - `scripts.design-policy.themeColorNames.steps.flatMap() callback.Array.from() callback` (L43-L43) - Function
- `scripts/eslint/theme-token.ts`
  - `scripts.eslint.theme-token.TemplateNode` (L31-L35) - Interface
  - `scripts.eslint.theme-token.TemplateAttribute` (L38-L47) - Interface
- `scripts/lighthouse/analytics-sink.ts`
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server` (L37-L55) - Class
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.createServer() callback` (L37-L55) - Function
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.createServer() callback.request.on('end') callback` (L52-L54) - Function
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.listen('127.0.0.1') callback` (L58-L60) - Function
- `scripts/lighthouse/run.ts`
  - `scripts.lighthouse.run.readScenario` (L65-L75) - Class
  - `scripts.lighthouse.run.readScenario.then() callback` (L67-L67) - Function
  - `scripts.lighthouse.run.readScenario.catch() callback` (L68-L75) - Function
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.MutationReport` (L60-L62) - Interface
  - `scripts.mutation.baseline.MutationBaseline` (L65-L70) - Interface
  - `scripts.mutation.baseline.FileComparison` (L76-L81) - Interface
  - `scripts.mutation.baseline.scoresFromReport.scored` (L101-L101) - Class
  - `scripts.mutation.baseline.scoresFromReport.scored.mutants.filter() callback` (L101-L101) - Function
  - `scripts.mutation.baseline.compareToBaseline` (L152-L171) - Class
  - `scripts.mutation.baseline.compareToBaseline.files.map() callback` (L159-L170) - Function
  - `scripts.mutation.baseline.formatUnrecorded.unrecorded` (L224-L224) - Class
  - `scripts.mutation.baseline.formatUnrecorded.unrecorded.comparisons.filter() callback` (L224-L224) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.overlayReport.remap` (L76-L76) - Class
  - `scripts.mutation.overlay.overlayReport.remap.ids.map() callback` (L76-L76) - Function
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.SharedFile` (L29-L34) - Interface
  - `scripts.pairing.spec-identity.SpecComparison` (L132-L142) - Interface
  - `scripts.pairing.spec-identity.formatSharedFileProblems.lines` (L262-L278) - Class
  - `scripts.pairing.spec-identity.formatSharedFileProblems.lines.problems.map() callback` (L262-L278) - Function
- `scripts/tailwind-build.ts`
  - `scripts.tailwind-build.tailwindBuilder.compiler` (L26-L37) - Class
  - `scripts.tailwind-build.tailwindBuilder.compiler.loadStylesheet` (L29-L36) - Method
