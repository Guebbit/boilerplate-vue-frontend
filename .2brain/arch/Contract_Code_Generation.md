---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Contract_Code_Generation
---

```mermaid
graph LR
    Design_Policy_Lint_Rule_Engine["Design Policy & Lint Rule Engine"]
    Contract_to_TypeScript_Generator_Core["Contract-to-TypeScript Generator Core"]
    Module_Registry_Consistency_Validator["Module Registry & Consistency Validator"]
    click Design_Policy_Lint_Rule_Engine href "./Design_Policy_Lint_Rule_Engine.md" "Details"
    click Contract_to_TypeScript_Generator_Core href "./Contract_to_TypeScript_Generator_Core.md" "Details"
    click Module_Registry_Consistency_Validator href "./Module_Registry_Consistency_Validator.md" "Details"
```

## Details

The build-time pipeline that transforms OpenAPI and AsyncAPI contract files into typed TypeScript artifacts — AsyncAPI channel/message types, error-code enums, per-operation HTTP modules, the route table, shared Zod validation rules, upload types, and the permission vocabulary — plus the module-manifest/registry rendering and spec-header validation that keep the generated surface consistent with the declared module set.

### Design Policy & Lint Rule Engine [[Expand]](./Design_Policy_Lint_Rule_Engine.md)
The declarative design-policy configuration and the suite of custom ESLint rules that validate the generated code surface against the project's design standards. It owns the single source of truth for theme color names, restricted/ambiguous utility class patterns, severity levels per design check, and concrete lint rule implementations (field-autofill, image dimensions, mobile strategy, navigation-as-link, max-depth-through-closures, comment-links). It provides the validation vocabulary that shared-rules and generated artifacts must satisfy at lint time.

**Related Classes/Methods**:

- `scripts.design-policy.themeColorNames`:37-49
- `scripts.eslint.design-config.designLintConfig`:53-121
- `scripts.eslint.mobile-strategy.directiveNamed`:52-58
- `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures`:127-160

**Source Files:**

- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames` (L37-L49) - Class
  - `scripts.design-policy.themeColorNames.map() callback` (L48-L48) - Function
- `scripts/eslint/comment-links.ts`
  - `scripts.eslint.comment-links.commentLinks` (L85-L118) - Class
  - `scripts.eslint.comment-links.commentLinks.create` (L100-L117) - Method
  - `scripts.eslint.comment-links.commentLinks.create.Program` (L102-L115) - Method
- `scripts/eslint/design-config.ts`
  - `scripts.eslint.design-config.designLintConfig` (L53-L121) - Class
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses` (L63-L72) - Class
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses.DESIGN_POLICY.ambiguousUtilities.filter() callback` (L66-L66) - Function
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses.map() callback` (L67-L71) - Function
  - `scripts.eslint.design-config.designLintConfig.map() callback` (L111-L119) - Function
- `scripts/eslint/field-autofill.ts`
  - `scripts.eslint.field-autofill.append` (L80-L91) - Class
  - `scripts.eslint.field-autofill.append.fix` (L89-L89) - Method
  - `scripts.eslint.field-autofill.fieldAutofill.ESLintUtils.RuleCreator() callback` (L94-L94) - Function
  - `scripts.eslint.field-autofill.fieldAutofill` (L94-L187) - Class
  - `scripts.eslint.field-autofill.fieldAutofill.create` (L122-L186) - Method
  - `scripts.eslint.field-autofill.fieldAutofill.create.checkField` (L126-L183) - Class
  - `scripts.eslint.field-autofill.fieldAutofill.create.checkField.some() callback` (L172-L172) - Function
- `scripts/eslint/img-dimensions.ts`
  - `scripts.eslint.img-dimensions.imgDimensions.ESLintUtils.RuleCreator() callback` (L29-L29) - Function
  - `scripts.eslint.img-dimensions.imgDimensions` (L29-L60) - Class
  - `scripts.eslint.img-dimensions.imgDimensions.create` (L46-L59) - Method
- `scripts/eslint/max-depth-through-closures.ts`
  - `scripts.eslint.max-depth-through-closures.RuleOptions` (L20-L23) - Interface
  - `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures` (L127-L160) - Class
  - `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures.create` (L145-L159) - Method
  - `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures.create.map() callback` (L158-L158) - Function
- `scripts/eslint/mobile-strategy.ts`
  - `scripts.eslint.mobile-strategy.TemplateAttribute` (L27-L34) - Interface
  - `scripts.eslint.mobile-strategy.TemplateElement` (L37-L41) - Interface
  - `scripts.eslint.mobile-strategy.hasAttribute` (L44-L49) - Class
  - `scripts.eslint.mobile-strategy.hasAttribute.element.startTag.attributes.some() callback` (L45-L49) - Function
  - `scripts.eslint.mobile-strategy.directiveNamed` (L52-L58) - Class
  - `scripts.eslint.mobile-strategy.directiveNamed.element.startTag.attributes.find() callback` (L54-L57) - Function
  - `scripts.eslint.mobile-strategy.mobileStrategy` (L61-L112) - Class
  - `scripts.eslint.mobile-strategy.mobileStrategy.ESLintUtils.RuleCreator() callback` (L62-L62) - Function
  - `scripts.eslint.mobile-strategy.mobileStrategy.create` (L79-L111) - Method
- `scripts/eslint/navigation-is-a-link.ts`
  - `scripts.eslint.navigation-is-a-link.Navigation` (L32-L37) - Interface
  - `scripts.eslint.navigation-is-a-link.navigationIsALink` (L119-L195) - Class
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.ESLintUtils.RuleCreator() callback` (L120-L120) - Function
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.create` (L137-L194) - Method
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.create.checkElement.suggest.fix` (L183-L187) - Method
- `scripts/eslint/no-hover-only.ts`
  - `scripts.eslint.no-hover-only.TemplateAttribute` (L27-L35) - Interface
  - `scripts.eslint.no-hover-only.TemplateElement` (L38-L42) - Interface
  - `scripts.eslint.no-hover-only.listensFor` (L71-L74) - Class
  - `scripts.eslint.no-hover-only.listensFor.element.startTag.attributes.some() callback` (L73-L73) - Function
  - `scripts.eslint.no-hover-only.setsAttribute` (L77-L85) - Class
  - `scripts.eslint.no-hover-only.setsAttribute.element.startTag.attributes.find() callback` (L78-L85) - Function
  - `scripts.eslint.no-hover-only.staticClasses` (L88-L91) - Class
  - `scripts.eslint.no-hover-only.staticClasses.element.startTag.attributes.find() callback` (L90-L90) - Function
  - `scripts.eslint.no-hover-only.noHoverOnly.ESLintUtils.RuleCreator() callback` (L94-L94) - Function
  - `scripts.eslint.no-hover-only.noHoverOnly` (L94-L173) - Class
  - `scripts.eslint.no-hover-only.noHoverOnly.create` (L115-L172) - Method
- `scripts/eslint/no-number-input.ts`
  - `scripts.eslint.no-number-input.noNumberInput.ESLintUtils.RuleCreator() callback` (L34-L34) - Function
  - `scripts.eslint.no-number-input.noNumberInput` (L34-L77) - Class
  - `scripts.eslint.no-number-input.noNumberInput.create` (L53-L76) - Method
  - `scripts.eslint.no-number-input.noNumberInput.create.checkElement.suggest.fix` (L66-L70) - Method
- `scripts/eslint/stylesheet-classes.ts`
  - `scripts.eslint.stylesheet-classes.StylesheetClasses` (L15-L20) - Interface
  - `scripts.eslint.stylesheet-classes.classesOfCss` (L31-L40) - Class
  - `scripts.eslint.stylesheet-classes.classesOfCss.walkRules() callback` (L34-L38) - Function
  - `scripts.eslint.stylesheet-classes.ignorePatterns` (L103-L104) - Class
  - `scripts.eslint.stylesheet-classes.ignorePatterns.map() callback` (L104-L104) - Function
- `scripts/eslint/submit-button.ts`
  - `scripts.eslint.submit-button.readsIsValid` (L29-L37) - Class
  - `scripts.eslint.submit-button.readsIsValid.node.some() callback` (L30-L30) - Function
  - `scripts.eslint.submit-button.readsIsValid.some() callback` (L35-L35) - Function
  - `scripts.eslint.submit-button.submitButton.ESLintUtils.RuleCreator() callback` (L40-L40) - Function
  - `scripts.eslint.submit-button.submitButton` (L40-L65) - Class
  - `scripts.eslint.submit-button.submitButton.create` (L55-L64) - Method
- `scripts/eslint/template-directive-description.ts`
  - `scripts.eslint.template-directive-description.TemplateComment` (L27-L30) - Interface
  - `scripts.eslint.template-directive-description.templateDirectiveDescription` (L49-L74) - Class
  - `scripts.eslint.template-directive-description.templateDirectiveDescription.ESLintUtils.RuleCreator() callback` (L50-L50) - Function
  - `scripts.eslint.template-directive-description.templateDirectiveDescription.create` (L63-L73) - Method
- `scripts/eslint/template-elements.ts`
  - `scripts.eslint.template-elements.ExpressionNode` (L12-L16) - Interface
  - `scripts.eslint.template-elements.TemplateAttribute` (L19-L28) - Interface
  - `scripts.eslint.template-elements.TemplateElement` (L31-L36) - Interface
  - `scripts.eslint.template-elements.findAttribute` (L57-L64) - Class
  - `scripts.eslint.template-elements.findAttribute.element.startTag.attributes.find() callback` (L61-L64) - Function
  - `scripts.eslint.template-elements.findListener` (L67-L73) - Class
  - `scripts.eslint.template-elements.findListener.element.startTag.attributes.find() callback` (L72-L72) - Function
  - `scripts.eslint.template-elements.spreadsAttributes` (L80-L83) - Class
  - `scripts.eslint.template-elements.spreadsAttributes.element.startTag.attributes.some() callback` (L82-L82) - Function
- `scripts/eslint/theme-token.ts`
  - `scripts.eslint.theme-token.themeToken.ESLintUtils.RuleCreator() callback` (L74-L74) - Function
  - `scripts.eslint.theme-token.themeToken` (L74-L164) - Class
  - `scripts.eslint.theme-token.themeToken.create` (L93-L163) - Method
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor` (L112-L121) - Class
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor.Literal` (L113-L115) - Method
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor.TemplateElement` (L116-L120) - Method
  - `scripts.eslint.theme-token.themeToken.create.templateVisitor` (L143-L150) - Class
  - `scripts.eslint.theme-token.themeToken.create.templateVisitor.VAttribute` (L145-L149) - Method
- `scripts/eslint/ui-guidelines-config.ts`
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations` (L42-L51) - Class
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations.flatMap() callback` (L45-L50) - Function
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations.flatMap() callback.map() callback` (L46-L50) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties` (L88-L95) - Class
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties.LOCALE_FORMATTING.intl.map() callback` (L89-L93) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties.LOCALE_FORMATTING.methods.map() callback` (L94-L94) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax` (L98-L110) - Class
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax.LOCALE_FORMATTING.intl.map() callback` (L99-L102) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax.LOCALE_FORMATTING.methods.flatMap() callback` (L103-L109) - Function
- `scripts/mutation/check-baseline.ts`
  - `scripts.mutation.check-baseline.map() callback` (L88-L88) - Function
  - `scripts.mutation.check-baseline.counts.held.comparisons.filter() callback` (L100-L100) - Function
  - `scripts.mutation.check-baseline.counts.improved.comparisons.filter() callback` (L101-L101) - Function
  - `scripts.mutation.check-baseline.counts.added.comparisons.filter() callback` (L102-L102) - Function
  - `scripts.mutation.check-baseline.counts.removed.comparisons.filter() callback` (L103-L103) - Function
  - `scripts.mutation.check-baseline.comparisons.filter() callback` (L126-L126) - Function

### Contract-to-TypeScript Generator Core [[Expand]](./Contract_to_TypeScript_Generator_Core.md)
The primary transformation pipeline that reads bundled OpenAPI and AsyncAPI contract documents and emits core typed TypeScript artifacts. It comprises the operation-module map generator, the AsyncAPI type generator using @asyncapi/modelina, the route-table generator with anchored regex patterns, the shared-rules generator that validates YAML with Zod and renders JSON-Schema and TypeScript files, and the permission-vocabulary renderer. The shared-rules sub-renderer provides the rule registry, code-emission template, and browser-storage rule derivation.

**Related Classes/Methods**:

- `scripts.contracts.generate-operation-modules.rows`:95-97
- `scripts.contracts.generate-shared-rules.writeRule`:89-108
- `scripts.contracts.generate-route-table.output`:195-222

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
- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames.base` (L38-L41) - Class
  - `scripts.design-policy.themeColorNames.base.filter() callback` (L39-L39) - Function
  - `scripts.design-policy.AmbiguousUtility` (L55-L62) - Interface
  - `scripts.design-policy.RestrictedClass` (L68-L73) - Interface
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
  - `scripts.lighthouse.evaluate.closestToMedian.lcps` (L318-L318) - Class
  - `scripts.lighthouse.evaluate.closestToMedian.lcps.runs.map() callback` (L318-L318) - Function
- `scripts/lighthouse/route.ts`
  - `scripts.lighthouse.route.resolveRoute` (L17-L26) - Class
  - `scripts.lighthouse.route.resolveRoute.route.replaceAll() callback` (L18-L26) - Function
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
  - `scripts.mutation.overlay.renderHtml.at` (L111-L111) - Class
  - `scripts.mutation.overlay.renderHtml.at.lines.findIndex() callback` (L111-L111) - Function
- `scripts/spec-headers.ts`
  - `scripts.spec-headers.walkTypeScript` (L38-L45) - Class
  - `scripts.spec-headers.walkTypeScript.flatMap() callback` (L40-L44) - Function

### Module Registry & Consistency Validator [[Expand]](./Module_Registry_Consistency_Validator.md)
The module-level consistency layer that keeps the generated contract surface aligned with the declared module set. It comprises the module-manifest loader that reads module.yaml folders, the module-registry renderer that produces src/modules.generated.ts, the spec-header validator that scans e2e specs for requires-module headers, the error-code generator that emits ERROR_CODES constants, the upload-types generator that extracts accepted media-type lists, and the permission-vocabulary renderer. This group serves as the consistency gate ensuring that the contract-referenced modules, registry imports, and spec headers all agree.

**Related Classes/Methods**:

- `scripts.module-registry.renderModuleRegistry`:23-46
- `scripts.spec-headers.headerProblems`:66-79
- `scripts.module-manifest.loadModuleManifest`:75-118

**Source Files:**

- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.AsyncApiChannel` (L42-L52) - Interface
  - `scripts.contracts.generate-asyncapi-types.AsyncApiMessage` (L55-L57) - Interface
  - `scripts.contracts.generate-asyncapi-types.JsonSchema` (L60-L71) - Interface
  - `scripts.contracts.generate-asyncapi-types.AsyncApiDocument` (L74-L80) - Interface
  - `scripts.contracts.generate-asyncapi-types.renderPayloadMap.rows` (L248-L252) - Class
  - `scripts.contracts.generate-asyncapi-types.renderPayloadMap.rows.entries.map() callback` (L250-L250) - Function
  - `scripts.contracts.generate-asyncapi-types.renderChannelNamespace.entries` (L283-L285) - Class
  - `scripts.contracts.generate-asyncapi-types.renderChannelNamespace.entries.channelNames.map() callback` (L284-L284) - Function
  - `scripts.contracts.generate-asyncapi-types.sseMessageNames` (L397-L406) - Class
  - `scripts.contracts.generate-asyncapi-types.sseMessageNames.filter() callback` (L398-L398) - Function
  - `scripts.contracts.generate-asyncapi-types.sseMessageNames.map() callback` (L399-L405) - Function
  - `scripts.contracts.generate-asyncapi-types.sseMessageNames.toSorted() callback` (L406-L406) - Function
  - `scripts.contracts.generate-asyncapi-types.channelNamespaceBlocks` (L409-L411) - Class
  - `scripts.contracts.generate-asyncapi-types.channelNamespaceBlocks.map() callback` (L410-L410) - Function
  - `scripts.contracts.generate-asyncapi-types.buildOutput.sections` (L432-L464) - Class
  - `scripts.contracts.generate-asyncapi-types.buildOutput.sections.sseEntries.map() callback` (L452-L452) - Function
  - `scripts.contracts.generate-asyncapi-types.then() callback` (L474-L486) - Function
  - `scripts.contracts.generate-asyncapi-types.catch() callback` (L487-L490) - Function
- `scripts/contracts/generate-error-codes.ts`
  - `scripts.contracts.generate-error-codes.ErrorCodeEntry` (L26-L29) - Interface
  - `scripts.contracts.generate-error-codes.OpenApiDocument` (L32-L34) - Interface
  - `scripts.contracts.generate-error-codes.rows` (L79-L79) - Class
  - `scripts.contracts.generate-error-codes.rows.codes.map() callback` (L79-L79) - Function
- `scripts/contracts/generate-route-table.ts`
  - `scripts.contracts.generate-route-table.OpenApiOperation` (L37-L43) - Interface
  - `scripts.contracts.generate-route-table.OpenApiDocument` (L46-L48) - Interface
  - `scripts.contracts.generate-route-table.segmentToPatternSource` (L78-L85) - Class
  - `scripts.contracts.generate-route-table.segmentToPatternSource.map() callback` (L81-L83) - Function
  - `scripts.contracts.generate-route-table.pathToPatternSource` (L94-L98) - Class
  - `scripts.contracts.generate-route-table.pathToPatternSource.map() callback` (L97-L97) - Function
  - `scripts.contracts.generate-route-table.bodySchemaNameFor` (L119-L124) - Class
  - `scripts.contracts.generate-route-table.bodySchemaNameFor.contentTypes.some() callback` (L121-L121) - Function
  - `scripts.contracts.generate-route-table.Row` (L127-L135) - Interface
  - `scripts.contracts.generate-route-table.paramCount.filter() callback` (L167-L167) - Function
  - `scripts.contracts.generate-route-table.rows.sort() callback` (L184-L187) - Function
- `scripts/contracts/generate-upload-types.ts`
  - `scripts.contracts.generate-upload-types.MediaType` (L24-L26) - Interface
  - `scripts.contracts.generate-upload-types.OpenApiDocument` (L29-L34) - Interface
  - `scripts.contracts.generate-upload-types.map() callback` (L69-L69) - Function
  - `scripts.contracts.generate-upload-types.types` (L78-L78) - Class
  - `scripts.contracts.generate-upload-types.types.map() callback` (L78-L78) - Function
- `scripts/contracts/permission-vocabulary-render.ts`
  - `scripts.contracts.permission-vocabulary-render.fieldOfEach` (L75-L85) - Class
  - `scripts.contracts.permission-vocabulary-render.fieldOfEach.entries.map() callback` (L79-L84) - Function
  - `scripts.contracts.permission-vocabulary-render.renderList.rows` (L163-L163) - Class
  - `scripts.contracts.permission-vocabulary-render.renderList.rows.items.map() callback` (L163-L163) - Function
  - `scripts.contracts.permission-vocabulary-render.renderPermissionVocabulary.pairRows.map() callback.list` (L181-L181) - Class
  - `scripts.contracts.permission-vocabulary-render.renderPermissionVocabulary.pairRows.map() callback.list.actions.map() callback` (L181-L181) - Function
- `scripts/contracts/shared-rules/browser-storage.ts`
  - `scripts.contracts.shared-rules.browser-storage.InventoryRow` (L21-L36) - Interface
  - `scripts.contracts.shared-rules.browser-storage.BrowserStorageDocument` (L42-L47) - Interface
  - `scripts.contracts.shared-rules.browser-storage.buildBrowserStorage` (L58-L112) - Class
  - `scripts.contracts.shared-rules.browser-storage.buildBrowserStorage.map() callback` (L86-L95) - Function
  - `scripts.contracts.shared-rules.browser-storage.buildBrowserStorage.names.map() callback` (L100-L100) - Function
  - `scripts.contracts.shared-rules.browser-storage.buildBrowserStorage.items.toSorted() callback` (L106-L106) - Function
  - `scripts.contracts.shared-rules.browser-storage.buildBrowserStorage.items.map() callback` (L107-L107) - Function
  - `scripts.contracts.shared-rules.browser-storage.buildBrowserStorage.names.items.map() callback` (L110-L110) - Function
- `scripts/contracts/shared-rules/render.ts`
  - `scripts.contracts.shared-rules.render.withNumericSeparators` (L75-L78) - Class
  - `scripts.contracts.shared-rules.render.withNumericSeparators.json.replaceAll() callback` (L76-L77) - Function
- `scripts/contracts/shared-rules/rules.ts`
  - `scripts.contracts.shared-rules.rules.buildStaticPages.twice` (L101-L101) - Class
  - `scripts.contracts.shared-rules.rules.buildStaticPages.twice.pages.find() callback` (L101-L101) - Function
  - `scripts.contracts.shared-rules.rules.SharedRule` (L164-L178) - Interface
  - `scripts.contracts.shared-rules.rules.SHARED_RULES.'browser-storage'.derive` (L190-L200) - Method
- `scripts/demo/run-backend.ts`
  - `scripts.demo.run-backend.boot` (L41-L98) - Class
  - `scripts.demo.run-backend.boot.process.on() callback` (L89-L91) - Function
  - `scripts.demo.run-backend.boot.child.on('close') callback` (L93-L97) - Function
- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames.declaredOn` (L47-L47) - Class
  - `scripts.design-policy.themeColorNames.declaredOn.filter() callback` (L47-L47) - Function
- `scripts/module-manifest.ts`
  - `scripts.module-manifest.ModuleManifest` (L45-L50) - Interface
  - `scripts.module-manifest.stringList` (L65-L66) - Class
  - `scripts.module-manifest.stringList.value.filter() callback` (L66-L66) - Function
  - `scripts.module-manifest.loadModuleManifest` (L75-L118) - Class
  - `scripts.module-manifest.loadModuleManifest.fields.tags.every() callback` (L100-L100) - Function
  - `scripts.module-manifest.loadModuleManifest.claims` (L105-L105) - Class
  - `scripts.module-manifest.loadModuleManifest.claims.filter() callback` (L105-L105) - Function
  - `scripts.module-manifest.loadModuleManifest.MODULE_TIER_NAMES.map() callback` (L109-L109) - Function
- `scripts/module-registry.ts`
  - `scripts.module-registry.renderModuleRegistry` (L23-L46) - Class
  - `scripts.module-registry.renderModuleRegistry.identifiers.names.map() callback` (L25-L26) - Function
  - `scripts.module-registry.renderModuleRegistry.identifiers` (L25-L27) - Class
  - `scripts.module-registry.renderModuleRegistry.identifiers.names.map() callback.name.replaceAll() callback` (L26-L26) - Function
  - `scripts.module-registry.renderModuleRegistry.names.map() callback` (L37-L37) - Function
  - `scripts.module-registry.renderModuleRegistry.identifiers.map() callback` (L43-L43) - Function
  - `scripts.module-registry.moduleRegistryFor` (L53-L58) - Class
  - `scripts.module-registry.moduleRegistryFor.folders.filter() callback` (L55-L56) - Function
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.scoresFromReport.killed` (L111-L111) - Class
  - `scripts.mutation.baseline.scoresFromReport.killed.scored.filter() callback` (L111-L111) - Function
  - `scripts.mutation.baseline.formatUnrecorded.lines` (L227-L227) - Class
  - `scripts.mutation.baseline.formatUnrecorded.lines.unrecorded.map() callback` (L227-L227) - Function
  - `scripts.mutation.baseline.formatRegressions.regressed` (L240-L240) - Class
  - `scripts.mutation.baseline.formatRegressions.regressed.comparisons.filter() callback` (L240-L240) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.files` (L80-L96) - Class
  - `scripts.mutation.overlay.files.map() callback` (L83-L83) - Function
- `scripts/mutation/run-tests.ts`
  - `scripts.mutation.run-tests.strykerArguments` (L132-L138) - Class
  - `scripts.mutation.run-tests.strykerArguments.passthrough.some() callback` (L134-L134) - Function
- `scripts/spec-headers.ts`
  - `scripts.spec-headers.requiredModules` (L27-L35) - Class
  - `scripts.spec-headers.requiredModules.map() callback` (L33-L33) - Function
  - `scripts.spec-headers.requiredModules.filter() callback` (L34-L34) - Function
  - `scripts.spec-headers.headerProblems` (L66-L79) - Class
  - `scripts.spec-headers.headerProblems.flatMap() callback` (L67-L79) - Function
  - `scripts.spec-headers.headerProblems.flatMap() callback.required.filter() callback` (L77-L77) - Function
  - `scripts.spec-headers.headerProblems.flatMap() callback.map() callback` (L78-L78) - Function
