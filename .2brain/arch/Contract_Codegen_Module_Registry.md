---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Contract_Codegen_Module_Registry
---

```mermaid
graph LR
    OpenAPI_Contract_Generators["OpenAPI Contract Generators"]
    Module_Registry_Manifest_Loader["Module Registry & Manifest Loader"]
    Module_Coupling_Enforcement_Spec_Header_Lint["Module Coupling Enforcement & Spec-Header Lint"]
    OpenAPI_Contract_Generators -- "sibling producers over the same contract inputs (openapi.yaml / asyncapi.yaml) with no direct call edge" --> Module_Registry_Manifest_Loader
    OpenAPI_Contract_Generators -- "supplies design-policy vocabulary and the operation→module ownership map consumed by the lint layer" --> Module_Coupling_Enforcement_Spec_Header_Lint
    Module_Registry_Manifest_Loader -- "provides the module-identity vocabulary (folder names, tiers, dependsOn, manifest problems) that the enforcement layer validates against" --> Module_Coupling_Enforcement_Spec_Header_Lint
```

## Details

The contract-first generation pipeline and the module-tree manifest. It reads the synced backend contract (openapi.yaml / asyncapi.yaml) and the src/modules/*/module.yaml files, then emits the generated artifacts the rest of the repo depends on: the operation→module ownership map, the module registry, the route table, the shared-rules spec, the permission vocabulary, the error codes, the upload types, and the AsyncAPI types. It also owns the module-manifest loader and the acyclicity assertion that the module-coupling lint relies on.

### OpenAPI Contract Generators
The OpenAPI-driven half of the pipeline. It parses the synced openapi.yaml document and renders the contract-derived artifacts that are keyed to HTTP operations and media types: the operation→module ownership map, the upload types, and the permission vocabulary. It also carries the design-policy vocabulary (theme color names, restricted/ambiguous utility classes) that the generated design config consumes. This is the 'contract → typed artifact' transform for the synchronous REST surface.

**Related Classes/Methods**:

- `scripts.contracts.generate-operation-modules.rows`:95-97
- `scripts.contracts.generate-upload-types.types`
- `scripts.design-policy.themeColorNames`:37-49

**Source Files:**

- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.sseMessageNames` (L397-L406) - Class
  - `scripts.contracts.generate-asyncapi-types.sseMessageNames.filter() callback` (L398-L398) - Function
  - `scripts.contracts.generate-asyncapi-types.sseMessageNames.map() callback` (L399-L405) - Function
  - `scripts.contracts.generate-asyncapi-types.sseMessageNames.toSorted() callback` (L406-L406) - Function
  - `scripts.contracts.generate-asyncapi-types.then() callback.modelBlocks` (L476-L481) - Class
  - `scripts.contracts.generate-asyncapi-types.then() callback.modelBlocks.models.filter() callback` (L477-L477) - Function
  - `scripts.contracts.generate-asyncapi-types.then() callback.modelBlocks.map() callback` (L479-L480) - Function
- `scripts/contracts/generate-operation-modules.ts`
  - `scripts.contracts.generate-operation-modules.OpenApiOperation` (L27-L31) - Interface
  - `scripts.contracts.generate-operation-modules.OpenApiDocument` (L34-L36) - Interface
  - `scripts.contracts.generate-operation-modules.entries.sort() callback` (L92-L92) - Function
  - `scripts.contracts.generate-operation-modules.rows` (L95-L97) - Class
  - `scripts.contracts.generate-operation-modules.rows.entries.map() callback` (L96-L96) - Function
- `scripts/contracts/generate-upload-types.ts`
  - `scripts.contracts.generate-upload-types.MediaType` (L24-L26) - Interface
  - `scripts.contracts.generate-upload-types.OpenApiDocument` (L29-L34) - Interface
  - `scripts.contracts.generate-upload-types.map() callback` (L69-L69) - Function
  - `scripts.contracts.generate-upload-types.types` (L78-L78) - Class
  - `scripts.contracts.generate-upload-types.types.map() callback` (L78-L78) - Function
- `scripts/contracts/permission-vocabulary-render.ts`
  - `scripts.contracts.permission-vocabulary-render.readPermissionVocabulary.carried` (L145-L145) - Class
  - `scripts.contracts.permission-vocabulary-render.readPermissionVocabulary.carried.actions.filter() callback` (L145-L145) - Function
  - `scripts.contracts.permission-vocabulary-render.renderPermissionVocabulary.pairRows.map() callback.list` (L181-L181) - Class
  - `scripts.contracts.permission-vocabulary-render.renderPermissionVocabulary.pairRows.map() callback.list.actions.map() callback` (L181-L181) - Function
- `scripts/contracts/shared-rules/render.ts`
  - `scripts.contracts.shared-rules.render.withNumericSeparators` (L75-L78) - Class
  - `scripts.contracts.shared-rules.render.withNumericSeparators.json.replaceAll() callback` (L76-L77) - Function
- `scripts/contracts/shared-rules/rules.ts`
  - `scripts.contracts.shared-rules.rules.staticPagesSchema.pages.refine() callback` (L77-L77) - Function
  - `scripts.contracts.shared-rules.rules.pages` (L95-L100) - Class
  - `scripts.contracts.shared-rules.rules.buildStaticPages.pages.flatMap() callback` (L98-L98) - Function
  - `scripts.contracts.shared-rules.rules.terms.refine() callback` (L116-L116) - Function
  - `scripts.contracts.shared-rules.rules.copyTermsSchema.terms.refine() callback` (L117-L117) - Function
  - `scripts.contracts.shared-rules.rules.copyTermsSchema.terms.refine() callback.every() callback` (L117-L117) - Function
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.declared.sources.flatMap() callback` (L148-L151) - Function
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.declared` (L148-L152) - Class
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.declared.sources.flatMap() callback.flatMap() callback` (L149-L150) - Function
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.declared.sources.flatMap() callback.flatMap() callback.map() callback` (L150-L150) - Function
  - `scripts.contracts.shared-rules.rules.SHARED_RULES.'browser-storage'.derive.map() callback` (L194-L197) - Function
- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames` (L37-L49) - Class
  - `scripts.design-policy.themeColorNames.steps.flatMap() callback` (L42-L43) - Function
  - `scripts.design-policy.themeColorNames.steps` (L42-L44) - Class
  - `scripts.design-policy.themeColorNames.steps.flatMap() callback.Array.from() callback` (L43-L43) - Function
  - `scripts.design-policy.themeColorNames.declaredOn` (L47-L47) - Class
  - `scripts.design-policy.themeColorNames.declaredOn.filter() callback` (L47-L47) - Function
  - `scripts.design-policy.themeColorNames.map() callback` (L48-L48) - Function
  - `scripts.design-policy.AmbiguousUtility` (L55-L62) - Interface
  - `scripts.design-policy.RestrictedClass` (L68-L73) - Interface
- `scripts/eslint/design-config.ts`
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses` (L63-L72) - Class
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses.DESIGN_POLICY.ambiguousUtilities.filter() callback` (L66-L66) - Function
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses.map() callback` (L67-L71) - Function
- `scripts/eslint/field-autofill.ts`
  - `scripts.eslint.field-autofill.append` (L80-L91) - Class
  - `scripts.eslint.field-autofill.append.fix` (L89-L89) - Method
  - `scripts.eslint.field-autofill.fieldAutofill.ESLintUtils.RuleCreator() callback` (L94-L94) - Function
  - `scripts.eslint.field-autofill.fieldAutofill` (L94-L187) - Class
  - `scripts.eslint.field-autofill.fieldAutofill.create` (L122-L186) - Method
- `scripts/eslint/img-dimensions.ts`
  - `scripts.eslint.img-dimensions.imgDimensions.ESLintUtils.RuleCreator() callback` (L29-L29) - Function
  - `scripts.eslint.img-dimensions.imgDimensions` (L29-L60) - Class
  - `scripts.eslint.img-dimensions.imgDimensions.create` (L46-L59) - Method
- `scripts/eslint/navigation-is-a-link.ts`
  - `scripts.eslint.navigation-is-a-link.Navigation` (L32-L37) - Interface
  - `scripts.eslint.navigation-is-a-link.navigationIsALink` (L119-L195) - Class
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.ESLintUtils.RuleCreator() callback` (L120-L120) - Function
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.create` (L137-L194) - Method
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.create.checkElement.suggest.fix` (L183-L187) - Method
- `scripts/eslint/no-number-input.ts`
  - `scripts.eslint.no-number-input.noNumberInput.ESLintUtils.RuleCreator() callback` (L34-L34) - Function
  - `scripts.eslint.no-number-input.noNumberInput` (L34-L77) - Class
  - `scripts.eslint.no-number-input.noNumberInput.create` (L53-L76) - Method
  - `scripts.eslint.no-number-input.noNumberInput.create.checkElement.suggest.fix` (L66-L70) - Method
- `scripts/eslint/stylesheet-classes.ts`
  - `scripts.eslint.stylesheet-classes.StylesheetClasses` (L15-L20) - Interface
  - `scripts.eslint.stylesheet-classes.classesOfCss` (L31-L40) - Class
  - `scripts.eslint.stylesheet-classes.classesOfCss.walkRules() callback` (L34-L38) - Function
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
- `scripts/eslint/ui-guidelines-config.ts`
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations` (L42-L51) - Class
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations.flatMap() callback` (L45-L50) - Function
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations.flatMap() callback.map() callback` (L46-L50) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax` (L98-L110) - Class
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax.LOCALE_FORMATTING.intl.map() callback` (L99-L102) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax.LOCALE_FORMATTING.methods.flatMap() callback` (L103-L109) - Function
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.formatUnrecorded.lines` (L227-L227) - Class
  - `scripts.mutation.baseline.formatUnrecorded.lines.unrecorded.map() callback` (L227-L227) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.overlayReport.kept` (L77-L77) - Class
  - `scripts.mutation.overlay.overlayReport.kept.filter() callback` (L77-L77) - Function
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.formatSharedFileProblems.lines` (L262-L278) - Class
  - `scripts.pairing.spec-identity.formatSharedFileProblems.lines.problems.map() callback` (L262-L278) - Function

### Module Registry & Manifest Loader
The heart of the subsystem and the single source of truth for module identity. loadModuleManifest reads every src/modules/*/module.yaml, validates tier tags and dependsOn edges, and reports problems; assertAcyclicModuleEdges is the DFS acyclicity assertion the module-coupling lint relies on; renderModuleRegistry/moduleRegistryFor emit src/modules.generated.ts (imports + enabledModules). It also hosts the AsyncAPI-side generators (channel/message type extraction, channelNamespaceBlocks, collectChannelMessageEntries), the error-codes generator, the route-table generator, and the shared-rules spec renderer — i.e., the manifest-driven and AsyncAPI-driven artifact emission.

**Related Classes/Methods**:

- `scripts.module-manifest.loadModuleManifest`:75-118
- `scripts.module-registry.renderModuleRegistry`:23-46

**Source Files:**

- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.AsyncApiChannel` (L42-L52) - Interface
  - `scripts.contracts.generate-asyncapi-types.AsyncApiMessage` (L55-L57) - Interface
  - `scripts.contracts.generate-asyncapi-types.JsonSchema` (L60-L71) - Interface
  - `scripts.contracts.generate-asyncapi-types.AsyncApiDocument` (L74-L80) - Interface
  - `scripts.contracts.generate-asyncapi-types.toPascalCase` (L97-L104) - Class
  - `scripts.contracts.generate-asyncapi-types.toPascalCase.map() callback` (L103-L103) - Function
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries` (L154-L171) - Class
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.filter() callback` (L160-L160) - Function
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.map() callback` (L161-L170) - Function
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.toSorted() callback` (L171-L171) - Function
  - `scripts.contracts.generate-asyncapi-types.renderLiteralArray.lines` (L233-L233) - Class
  - `scripts.contracts.generate-asyncapi-types.renderLiteralArray.lines.values.map() callback` (L233-L233) - Function
  - `scripts.contracts.generate-asyncapi-types.renderPayloadMap.rows` (L248-L252) - Class
  - `scripts.contracts.generate-asyncapi-types.renderPayloadMap.rows.entries.map() callback` (L250-L250) - Function
  - `scripts.contracts.generate-asyncapi-types.renderChannelNamespace.entries` (L283-L285) - Class
  - `scripts.contracts.generate-asyncapi-types.renderChannelNamespace.entries.channelNames.map() callback` (L284-L284) - Function
  - `scripts.contracts.generate-asyncapi-types.modelNameConstraints` (L320-L322) - Class
  - `scripts.contracts.generate-asyncapi-types.modelNameConstraints.NAMING_FORMATTER` (L321-L321) - Method
  - `scripts.contracts.generate-asyncapi-types.channelNamespaceBlocks` (L409-L411) - Class
  - `scripts.contracts.generate-asyncapi-types.channelNamespaceBlocks.map() callback` (L410-L410) - Function
  - `scripts.contracts.generate-asyncapi-types.messageTypeBlocks` (L414-L422) - Class
  - `scripts.contracts.generate-asyncapi-types.messageTypeBlocks.map() callback` (L415-L421) - Function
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
  - `scripts.contracts.generate-route-table.Row` (L127-L135) - Interface
  - `scripts.contracts.generate-route-table.paramCount.filter() callback` (L167-L167) - Function
  - `scripts.contracts.generate-route-table.rows.sort() callback` (L184-L187) - Function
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
  - `scripts.contracts.permission-vocabulary-render.fieldOfEach` (L75-L85) - Class
  - `scripts.contracts.permission-vocabulary-render.fieldOfEach.entries.map() callback` (L79-L84) - Function
  - `scripts.contracts.permission-vocabulary-render.renderPermissionVocabulary.pairRows` (L179-L184) - Class
  - `scripts.contracts.permission-vocabulary-render.renderPermissionVocabulary.pairRows.map() callback` (L180-L183) - Function
- `scripts/contracts/shared-rules/render.ts`
  - `scripts.contracts.shared-rules.render.renderKeyed.keys` (L59-L59) - Class
  - `scripts.contracts.shared-rules.render.renderKeyed.keys.entries.map() callback` (L59-L59) - Function
  - `scripts.contracts.shared-rules.render.renderGenerated` (L104-L108) - Class
  - `scripts.contracts.shared-rules.render.renderGenerated.spec.exports.map() callback` (L107-L107) - Function
- `scripts/contracts/shared-rules/rules.ts`
  - `scripts.contracts.shared-rules.rules.buildStaticPages.twice` (L101-L101) - Class
  - `scripts.contracts.shared-rules.rules.buildStaticPages.twice.pages.find() callback` (L101-L101) - Function
- `scripts/lighthouse/analytics-sink.ts`
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server` (L37-L55) - Class
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.createServer() callback` (L37-L55) - Function
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.createServer() callback.request.on('end') callback` (L52-L54) - Function
  - `scripts.lighthouse.analytics-sink.startAnalyticsSink.<function>.server.listen('127.0.0.1') callback` (L58-L60) - Function
- `scripts/lighthouse/chrome.ts`
  - `scripts.lighthouse.chrome.AuditBrowser` (L40-L47) - Interface
  - `scripts.lighthouse.chrome.launchAuditBrowser` (L52-L71) - Class
  - `scripts.lighthouse.chrome.launchAuditBrowser.then() callback` (L55-L70) - Function
  - `scripts.lighthouse.chrome.launchAuditBrowser.then() callback.then() callback` (L66-L70) - Function
  - `scripts.lighthouse.chrome.launchAuditBrowser.then() callback.then() callback.close` (L69-L69) - Method
  - `scripts.lighthouse.chrome.launchAuditBrowser.then() callback.then() callback.close.then() callback` (L69-L69) - Function
- `scripts/lighthouse/run.ts`
  - `scripts.lighthouse.run.map() callback` (L46-L46) - Function
  - `scripts.lighthouse.run.collectAll.runs.measured.map() callback` (L103-L103) - Function
  - `scripts.lighthouse.run.then() callback` (L110-L151) - Function
  - `scripts.lighthouse.run.then() callback.then() callback` (L112-L149) - Function
  - `scripts.lighthouse.run.then() callback.then() callback.finally() callback` (L149-L149) - Function
  - `scripts.lighthouse.run.then() callback.finally() callback` (L151-L151) - Function
  - `scripts.lighthouse.run.catch() callback` (L153-L156) - Function
- `scripts/lighthouse/summary.ts`
  - `scripts.lighthouse.summary.row.cells.TIMING.map() callback` (L18-L21) - Function
  - `scripts.lighthouse.summary.row.cells` (L18-L22) - Class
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
  - `scripts.module-registry.renderModuleRegistry.names.map() callback` (L37-L37) - Function
  - `scripts.module-registry.moduleRegistryFor` (L53-L58) - Class
  - `scripts.module-registry.moduleRegistryFor.folders.filter() callback` (L55-L56) - Function
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.scoresFromReport.scored` (L101-L101) - Class
  - `scripts.mutation.baseline.scoresFromReport.scored.mutants.filter() callback` (L101-L101) - Function
  - `scripts.mutation.baseline.formatRegressions.lines` (L243-L246) - Class
  - `scripts.mutation.baseline.formatRegressions.lines.regressed.map() callback` (L244-L245) - Function
- `scripts/pairing/audit-twin.ts`
  - `scripts.pairing.audit-twin.formatAuditTwinProblems` (L70-L79) - Class
  - `scripts.pairing.audit-twin.formatAuditTwinProblems.problems.map() callback` (L77-L77) - Function
- `scripts/pairing/paired-backend-path.ts`
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand` (L94-L101) - Class
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand.command.replaceAll('{backend}') callback` (L98-L98) - Function
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand.replaceAll('{describeTo}') callback` (L99-L99) - Function

### Module Coupling Enforcement & Spec-Header Lint
The enforcement layer that keeps the generated ownership and module boundaries honest at lint time. It owns the // requires-module: spec-header checker (headerProblems/walkTypeScript) that cross-references e2e specs against the known module set, the shared-rules browser-storage rule, and the custom ESLint rules that police module coupling and depth (max-depth-through-closures, comment-links, mobile-strategy). It also includes the demo backend boot used to exercise the generated contract end-to-end. This sub-component consumes the manifest/registry output of the Module Registry core to validate that module coupling stays acyclic and declared.

**Related Classes/Methods**:

- `scripts.spec-headers.walkTypeScript`:38-45
- `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures`:127-160
- `scripts.eslint.comment-links.commentLinks`:85-118

**Source Files:**

- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.inlineReferences` (L181-L193) - Class
  - `scripts.contracts.generate-asyncapi-types.inlineReferences.schema.map() callback` (L182-L182) - Function
  - `scripts.contracts.generate-asyncapi-types.inlineReferences.map() callback` (L191-L191) - Function
  - `scripts.contracts.generate-asyncapi-types.renderPayloadSchemas.rows` (L210-L217) - Class
  - `scripts.contracts.generate-asyncapi-types.renderPayloadSchemas.rows.entries.map() callback` (L211-L216) - Function
  - `scripts.contracts.generate-asyncapi-types.then() callback.restModels` (L475-L475) - Class
  - `scripts.contracts.generate-asyncapi-types.then() callback.restModels.models.flatMap() callback` (L475-L475) - Function
- `scripts/contracts/generate-route-table.ts`
  - `scripts.contracts.generate-route-table.bodySchemaNameFor` (L119-L124) - Class
  - `scripts.contracts.generate-route-table.bodySchemaNameFor.contentTypes.some() callback` (L121-L121) - Function
- `scripts/contracts/permission-vocabulary-render.ts`
  - `scripts.contracts.permission-vocabulary-render.PermissionVocabulary` (L13-L28) - Interface
  - `scripts.contracts.permission-vocabulary-render.stringList` (L41-L48) - Class
  - `scripts.contracts.permission-vocabulary-render.stringList.value.every() callback` (L45-L45) - Function
  - `scripts.contracts.permission-vocabulary-render.assertUnique.repeat` (L95-L95) - Class
  - `scripts.contracts.permission-vocabulary-render.assertUnique.repeat.list.find() callback` (L95-L95) - Function
  - `scripts.contracts.permission-vocabulary-render.readPermissionVocabulary.ruleIds.ruleActions.map() callback` (L135-L135) - Function
  - `scripts.contracts.permission-vocabulary-render.readPermissionVocabulary.pairs.subjects.map() callback` (L140-L140) - Function
  - `scripts.contracts.permission-vocabulary-render.renderList.rows` (L163-L163) - Class
  - `scripts.contracts.permission-vocabulary-render.renderList.rows.items.map() callback` (L163-L163) - Function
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
  - `scripts.contracts.shared-rules.render.docblock` (L26-L34) - Class
  - `scripts.contracts.shared-rules.render.docblock.lines.map() callback` (L31-L31) - Function
  - `scripts.contracts.shared-rules.render.renderKeyed.rows` (L61-L64) - Class
  - `scripts.contracts.shared-rules.render.renderKeyed.rows.entries.map() callback` (L62-L63) - Function
- `scripts/contracts/shared-rules/rules.ts`
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.sources` (L142-L147) - Class
  - `scripts.contracts.shared-rules.rules.buildCopyTerms.sources.map() callback` (L144-L145) - Function
  - `scripts.contracts.shared-rules.rules.SharedRule` (L164-L178) - Interface
  - `scripts.contracts.shared-rules.rules.SHARED_RULES.'browser-storage'.derive` (L190-L200) - Method
- `scripts/demo/run-backend.ts`
  - `scripts.demo.run-backend.boot` (L41-L98) - Class
  - `scripts.demo.run-backend.boot.process.on() callback` (L89-L91) - Function
  - `scripts.demo.run-backend.boot.child.on('close') callback` (L93-L97) - Function
  - `scripts.demo.run-backend.setInterval() callback` (L116-L116) - Function
- `scripts/eslint/comment-links.ts`
  - `scripts.eslint.comment-links.commentLinks` (L85-L118) - Class
  - `scripts.eslint.comment-links.commentLinks.create` (L100-L117) - Method
  - `scripts.eslint.comment-links.commentLinks.create.Program` (L102-L115) - Method
- `scripts/eslint/design-config.ts`
  - `scripts.eslint.design-config.designLintConfig` (L53-L121) - Class
  - `scripts.eslint.design-config.designLintConfig.map() callback` (L111-L119) - Function
- `scripts/eslint/field-autofill.ts`
  - `scripts.eslint.field-autofill.fieldAutofill.create.checkField` (L126-L183) - Class
  - `scripts.eslint.field-autofill.fieldAutofill.create.checkField.some() callback` (L172-L172) - Function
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
- `scripts/eslint/stylesheet-classes.ts`
  - `scripts.eslint.stylesheet-classes.ignorePatterns` (L103-L104) - Class
  - `scripts.eslint.stylesheet-classes.ignorePatterns.map() callback` (L104-L104) - Function
- `scripts/eslint/theme-token.ts`
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor` (L112-L121) - Class
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor.Literal` (L113-L115) - Method
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor.TemplateElement` (L116-L120) - Method
  - `scripts.eslint.theme-token.themeToken.create.templateVisitor` (L143-L150) - Class
  - `scripts.eslint.theme-token.themeToken.create.templateVisitor.VAttribute` (L145-L149) - Method
- `scripts/eslint/ui-guidelines-config.ts`
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties` (L88-L95) - Class
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties.LOCALE_FORMATTING.intl.map() callback` (L89-L93) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties.LOCALE_FORMATTING.methods.map() callback` (L94-L94) - Function
- `scripts/lighthouse/run.ts`
  - `scripts.lighthouse.run.discoverCases` (L43-L53) - Class
  - `scripts.lighthouse.run.discoverCases.filter() callback` (L47-L47) - Function
  - `scripts.lighthouse.run.discoverCases.map() callback` (L48-L51) - Function
  - `scripts.lighthouse.run.discoverCases.map() callback.then() callback` (L49-L51) - Function
  - `scripts.lighthouse.run.discoverCases.then() callback` (L53-L53) - Function
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.missingFromReport` (L185-L191) - Class
  - `scripts.mutation.baseline.missingFromReport.filter() callback` (L190-L190) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.renderHtml.at` (L111-L111) - Class
  - `scripts.mutation.overlay.renderHtml.at.lines.findIndex() callback` (L111-L111) - Function
- `scripts/spec-headers.ts`
  - `scripts.spec-headers.walkTypeScript` (L38-L45) - Class
  - `scripts.spec-headers.walkTypeScript.flatMap() callback` (L40-L44) - Function
