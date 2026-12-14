---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Design_Policy_CSS_Contract_Enforcement
---

```mermaid
graph LR
    ESLint_Theme_Token_Rule_Template_Allowance_Scanner["ESLint Theme-Token Rule & Template Allowance Scanner"]
    Design_Policy_Invasive_CSS_Check_Definitions["Design Policy & Invasive-CSS Check Definitions"]
    CSS_Source_Collection_Audit_Report_Build_Environment["CSS Source Collection & Audit Report / Build Environment"]
    ESLint_Theme_Token_Rule_Template_Allowance_Scanner -- "Type contract: shared AST vocabulary couples declarative checks to the enforcement engine" --> Design_Policy_Invasive_CSS_Check_Definitions
    ESLint_Theme_Token_Rule_Template_Allowance_Scanner -- "Findings emission: CssFinding[] flows to the CLI report for rendering" --> CSS_Source_Collection_Audit_Report_Build_Environment
    Design_Policy_Invasive_CSS_Check_Definitions -- "Policy injection: declarative knobs drive enforcement thresholds" --> ESLint_Theme_Token_Rule_Template_Allowance_Scanner
    CSS_Source_Collection_Audit_Report_Build_Environment -- "Input corpus supply: line-provenance-aware CSS text feeds the scanner's three readers" --> ESLint_Theme_Token_Rule_Template_Allowance_Scanner
```

## Details

The core of the subsystem. It defines the single source of truth for the design contract (DESIGN_POLICY, themeColorNames) derived from the live Vuetify theme, collects all shipped CSS sources with line provenance, and provides the invasive-CSS scanner plus the ESLint theme-token rule that reject off-palette literals, unknown theme variables, and invasive selectors. It also prepares the hermetic Lighthouse audit environment (loopback URLs, generator script ordering). This is the gate that ensures no ad-hoc styling slips into the bundle.

### ESLint Theme-Token Rule & Template Allowance Scanner
The enforcement half that runs inside the lint/scan loop. It implements the ESLint theme-token rule (rejecting off-palette colour literals and unknown theme variables in templates), the shared css-allow <check> -- <why> allowance grammar (templateAllowances, applyAllowances), and the template AST helpers (TemplateNode, childrenOf, elementsOf, tokensOf, dynamicClassTokens) that let the invasive-CSS scanner and the ESLint rule share one gate. It also holds the mutation baseline (MutationBaseline, compareToBaseline) that ratchets findings so regressions fail.

**Related Classes/Methods**:

- `scripts.audit.css-invasive.scan.templateAllowances`:794-807
- `scripts.audit.css-invasive.scan.elementsOf`:775-781

**Source Files:**

- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.virtualFiles` (L70-L75) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.virtualFiles.map() callback` (L71-L74) - Function
- `scripts/audit/css-invasive/scan.ts`
  - `scripts.audit.css-invasive.scan.scanCss.parsed` (L479-L479) - Class
  - `scripts.audit.css-invasive.scan.scanCss.parsed.sources.map() callback` (L479-L479) - Function
  - `scripts.audit.css-invasive.scan.TemplateNode` (L502-L517) - Interface
  - `scripts.audit.css-invasive.scan.childrenOf` (L542-L543) - Class
  - `scripts.audit.css-invasive.scan.childrenOf.filter() callback` (L543-L543) - Function
  - `scripts.audit.css-invasive.scan.tokensOf` (L640-L641) - Class
  - `scripts.audit.css-invasive.scan.tokensOf.strings.flatMap() callback` (L641-L641) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens` (L671-L691) - Class
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.flatMap() callback` (L690-L690) - Function
  - `scripts.audit.css-invasive.scan.elementsOf` (L775-L781) - Class
  - `scripts.audit.css-invasive.scan.elementsOf.nodes.flatMap() callback` (L776-L781) - Function
  - `scripts.audit.css-invasive.scan.templateAllowances` (L794-L807) - Class
  - `scripts.audit.css-invasive.scan.templateAllowances.nodes.flatMap() callback` (L795-L807) - Function
  - `scripts.audit.css-invasive.scan.scanTemplate.elements` (L874-L877) - Class
  - `scripts.audit.css-invasive.scan.scanTemplate.elements.map() callback` (L874-L877) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.kept` (L1050-L1050) - Class
  - `scripts.audit.css-invasive.scan.applyAllowances.kept.hits.filter() callback` (L1050-L1050) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.kept.hits.filter() callback.allowances.every() callback` (L1050-L1050) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback.covered` (L1052-L1052) - Class
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback.covered.hits.filter() callback` (L1052-L1052) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.kept.map() callback` (L1078-L1078) - Function
- `scripts/audit/design-manual/scripts/check-report.ts`
  - `scripts.audit.design-manual.scripts.check-report.cellsOf` (L58-L64) - Class
  - `scripts.audit.design-manual.scripts.check-report.cellsOf.map() callback` (L64-L64) - Function
  - `scripts.audit.design-manual.scripts.check-report.checkReport` (L148-L187) - Class
  - `scripts.audit.design-manual.scripts.check-report.checkReport.cells.every() callback` (L171-L171) - Function
- `scripts/audit/design-manual/scripts/plan.ts`
  - `scripts.audit.design-manual.scripts.plan.shots` (L29-L31) - Class
  - `scripts.audit.design-manual.scripts.plan.shots.manifest.shots.filter() callback` (L30-L30) - Function
- `scripts/eslint/theme-token.ts`
  - `scripts.eslint.theme-token.TemplateNode` (L31-L35) - Interface
  - `scripts.eslint.theme-token.TemplateAttribute` (L38-L47) - Interface
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.MutationReport` (L60-L62) - Interface
  - `scripts.mutation.baseline.MutationBaseline` (L65-L70) - Interface
  - `scripts.mutation.baseline.FileComparison` (L76-L81) - Interface
  - `scripts.mutation.baseline.compareToBaseline` (L152-L171) - Class
  - `scripts.mutation.baseline.compareToBaseline.files.map() callback` (L159-L170) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.overlayReport.remap` (L76-L76) - Class
  - `scripts.mutation.overlay.overlayReport.remap.ids.map() callback` (L76-L76) - Function

### Design Policy & Invasive-CSS Check Definitions
The declarative core of the contract. It owns the single source of truth for the design policy (DESIGN_POLICY, themeColorNames) derived from the live Vuetify theme, and defines the element-level invasive-CSS checks (ELEMENT_CHECKS, vuetifyComponent, vuetifyParts, titleAttribute, staticAttribute) that the scanner applies to SFC templates. It also carries the spec-identity / shared-file comparison helpers that keep the design specs honest against the policy. This is the 'what is allowed' half of the gate.

**Related Classes/Methods**:

- `scripts.audit.css-invasive.scan.ELEMENT_CHECKS`:724-772
- `scripts.audit.css-invasive.scan.vuetifyComponent`:559-563

**Source Files:**

- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.own.declared.parameters.map() callback` (L410-L413) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.own` (L410-L414) - Class
- `scripts/audit/css-invasive/scan.ts`
  - `scripts.audit.css-invasive.scan.vuetifyComponent` (L559-L563) - Class
  - `scripts.audit.css-invasive.scan.vuetifyComponent.tag.replaceAll() callback` (L562-L562) - Function
  - `scripts.audit.css-invasive.scan.staticAttribute` (L585-L586) - Class
  - `scripts.audit.css-invasive.scan.staticAttribute.node.props.find() callback` (L586-L586) - Function
  - `scripts.audit.css-invasive.scan.titleAttribute` (L589-L594) - Class
  - `scripts.audit.css-invasive.scan.titleAttribute.node.props.find() callback` (L591-L593) - Function
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.expression` (L675-L678) - Class
  - `scripts.audit.css-invasive.scan.dynamicClassTokens.expression.node.props.find() callback` (L676-L677) - Function
  - `scripts.audit.css-invasive.scan.ELEMENT_CHECKS` (L724-L772) - Class
  - `scripts.audit.css-invasive.scan.ELEMENT_CHECKS.<function>.filter() callback` (L751-L751) - Function
  - `scripts.audit.css-invasive.scan.ELEMENT_CHECKS.<function>.map() callback` (L752-L755) - Function
  - `scripts.audit.css-invasive.scan.ELEMENT_CHECKS.<function>` (L759-L770) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.onVuetify` (L824-L828) - Class
  - `scripts.audit.css-invasive.scan.rootOverrideHits.onVuetify.elements.filter() callback` (L826-L826) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.onVuetify.flatMap() callback` (L827-L827) - Function
  - `scripts.audit.css-invasive.scan.vuetifyParts` (L1029-L1034) - Class
  - `scripts.audit.css-invasive.scan.vuetifyParts.map() callback` (L1032-L1032) - Function
  - `scripts.audit.css-invasive.scan.vuetifyParts.filter() callback` (L1033-L1033) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback.broad` (L1053-L1055) - Class
  - `scripts.audit.css-invasive.scan.applyAllowances.own.allowances.flatMap() callback.broad.covered.some() callback` (L1054-L1054) - Function
- `scripts/audit/unused-locale-keys/scan.ts`
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.haystack.dictionaries.map() callback` (L87-L87) - Function
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.haystack` (L87-L89) - Class
- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames.steps.flatMap() callback` (L42-L43) - Function
  - `scripts.design-policy.themeColorNames.steps` (L42-L44) - Class
  - `scripts.design-policy.themeColorNames.steps.flatMap() callback.Array.from() callback` (L43-L43) - Function
- `scripts/lighthouse/analytics-sink.ts`
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server` (L37-L55) - Class
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.createServer() callback` (L37-L55) - Function
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.createServer() callback.request.on('end') callback` (L52-L54) - Function
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.listen('127.0.0.1') callback` (L58-L60) - Function
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.formatUnrecorded.unrecorded` (L224-L224) - Class
  - `scripts.mutation.baseline.formatUnrecorded.unrecorded.comparisons.filter() callback` (L224-L224) - Function
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.SharedFile` (L29-L34) - Interface
  - `scripts.pairing.spec-identity.SpecComparison` (L132-L142) - Interface
  - `scripts.pairing.spec-identity.formatSharedFileProblems.lines` (L262-L278) - Class
  - `scripts.pairing.spec-identity.formatSharedFileProblems.lines.problems.map() callback` (L262-L278) - Function

### CSS Source Collection & Audit Report / Build Environment
The I/O and environment layer of the gate. It collects all shipped CSS with line provenance (cssSources, documentCssSources, sfcStyles, vueFiles, insideTheme) so PostCSS node lines map back to real file lines; runs the scan and emits the human/JSON report (report.ts, scanApp); and prepares the hermetic audit environment — the Tailwind build (tailwindBuilder) and the Lighthouse runner (readScenario, loopback URLs, generator script ordering) — so the audit is reproducible. This is the 'where the CSS comes from and how the audit runs' half of the gate.

**Related Classes/Methods**:

- `scripts.css-sources.cssSources`:77-80
- `scripts.css-sources.sfcStyles`:63-70
- `scripts.lighthouse.run.readScenario`:65-75

**Source Files:**

- `scripts/audit/css-invasive/report.ts`
  - `scripts.audit.css-invasive.report.countsByCheck.counts.map() callback` (L18-L18) - Function
  - `scripts.audit.css-invasive.report.countsByCheck.counts` (L18-L21) - Class
  - `scripts.audit.css-invasive.report.catch() callback` (L58-L63) - Function
- `scripts/audit/css-invasive/scan.ts`
  - `scripts.audit.css-invasive.scan.ruleHits` (L391-L407) - Class
  - `scripts.audit.css-invasive.scan.ruleHits.RULE_CHECKS.flatMap() callback` (L393-L406) - Function
  - `scripts.audit.css-invasive.scan.cssAllowances` (L423-L438) - Class
  - `scripts.audit.css-invasive.scan.cssAllowances.root.walkComments() callback` (L425-L436) - Function
  - `scripts.audit.css-invasive.scan.scanCss.allowances.parsed.flatMap() callback` (L490-L490) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits` (L819-L855) - Class
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback` (L830-L854) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback` (L832-L852) - Function
  - `scripts.audit.css-invasive.scan.rootOverrideHits.descriptor.styles.flatMap() callback.walkRules() callback.snippet.real.map() callback` (L848-L848) - Function
  - `scripts.audit.css-invasive.scan.applyAllowances` (L1049-L1079) - Class
  - `scripts.audit.css-invasive.scan.scanApp` (L1086-L1098) - Class
  - `scripts.audit.css-invasive.scan.scanApp.templates` (L1089-L1089) - Class
  - `scripts.audit.css-invasive.scan.scanApp.templates.map() callback` (L1089-L1089) - Function
  - `scripts.audit.css-invasive.scan.scanApp.hits.all.flatMap() callback` (L1093-L1093) - Function
  - `scripts.audit.css-invasive.scan.scanApp.allowances.all.flatMap() callback` (L1094-L1094) - Function
  - `scripts.audit.css-invasive.scan.scanApp.toSorted() callback` (L1096-L1096) - Function
- `scripts/audit/design-manual/scripts/capture.ts`
  - `scripts.audit.design-manual.scripts.capture.sweptModules` (L41-L44) - Class
  - `scripts.audit.design-manual.scripts.capture.sweptModules.filter() callback` (L42-L43) - Function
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
- `scripts/lighthouse/run.ts`
  - `scripts.lighthouse.run.readScenario` (L65-L75) - Class
  - `scripts.lighthouse.run.readScenario.then() callback` (L67-L67) - Function
  - `scripts.lighthouse.run.readScenario.catch() callback` (L68-L75) - Function
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.scoresFromReport.scored` (L101-L101) - Class
  - `scripts.mutation.baseline.scoresFromReport.scored.mutants.filter() callback` (L101-L101) - Function
- `scripts/tailwind-build.ts`
  - `scripts.tailwind-build.tailwindBuilder.compiler` (L26-L37) - Class
  - `scripts.tailwind-build.tailwindBuilder.compiler.loadStylesheet` (L29-L36) - Method
