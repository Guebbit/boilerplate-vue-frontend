---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Audit_Quality_Gates
---

```mermaid
graph LR
    Audit_Infrastructure_Contract_Type_Primitives["Audit Infrastructure & Contract Type Primitives"]
    Design_Capture_Code_Shape_Analysis_Pipeline["Design Capture & Code-Shape Analysis Pipeline"]
    Quality_Gate_Evaluation_Reporting["Quality Gate Evaluation & Reporting"]
    click Audit_Infrastructure_Contract_Type_Primitives href "./Audit_Infrastructure_Contract_Type_Primitives.md" "Details"
    click Quality_Gate_Evaluation_Reporting href "./Quality_Gate_Evaluation_Reporting.md" "Details"
```

## Details

Cross-cutting CI quality gates that verify repository hygiene (clean-diff snapshots, git environment checks), capture and validate the design-manual compliance matrix (bands, scope, task, matrix), check documentation reference integrity, and provide the internal type-manipulation utilities (channel message collection, reference inlining, PascalCase naming) that the contract generator depends on.

### Audit Infrastructure & Contract Type Primitives [[Expand]](./Audit_Infrastructure_Contract_Type_Primitives.md)
The foundational layer of the audit subsystem. Provides git environment sanitization (stripping GIT_* variables for safe nested invocations), repository snapshot primitives (content hashing, git view capture), design-manual band arithmetic (scroll offset computation, fixed-element classification, PNG stitching), the design-manual manifest type system (DesignShot, DesignTile, PageGeometry, DesignCaptureManifest), tier-parity verification, documentation reference models (Claim, Finding, Scan, DocumentPage, deadCodeCitations), and the core type-manipulation utilities the contract generator depends on (toPascalCase, messageTypeBlocks, modelNameConstraints). This group is the shared vocabulary of the audit subsystem — pure functions and type definitions that the scanning and evaluation stages consume.

**Related Classes/Methods**:

- `scripts.git-base.gitEnvironment`:16-17
- `scripts.audit.check-clean.hashContent`:78-100
- `scripts.contracts.generate-asyncapi-types.toPascalCase`:97-104

**Source Files:**

- `scripts/audit/check-clean.ts`
  - `scripts.audit.check-clean.git` (L41-L51) - Class
  - `scripts.audit.check-clean.git.filter() callback` (L51-L51) - Function
  - `scripts.audit.check-clean.hashContent` (L78-L100) - Class
  - `scripts.audit.check-clean.hashContent.map() callback` (L93-L99) - Function
  - `scripts.audit.check-clean.flatMap() callback.filter() callback` (L147-L147) - Function
  - `scripts.audit.check-clean.flatMap() callback.map() callback` (L147-L147) - Function
  - `scripts.audit.check-clean.parseArguments.repos.repos.map() callback` (L187-L187) - Function
  - `scripts.audit.check-clean.main.roots` (L202-L202) - Class
  - `scripts.audit.check-clean.main.roots.repos.map() callback` (L202-L202) - Function
- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scopeArguments` (L39-L41) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scopeArguments.filter() callback` (L41-L41) - Function
- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.passed` (L415-L420) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.passed.call.arguments.map() callback` (L415-L420) - Function
- `scripts/audit/design-manual/scripts/bands.ts`
  - `scripts.audit.design-manual.scripts.bands.FixedBox` (L43-L52) - Interface
- `scripts/audit/design-manual/scripts/manifest.ts`
  - `scripts.audit.design-manual.scripts.manifest.InputFact` (L24-L35) - Interface
  - `scripts.audit.design-manual.scripts.manifest.PageGeometry` (L40-L53) - Interface
  - `scripts.audit.design-manual.scripts.manifest.DesignTile` (L58-L69) - Interface
  - `scripts.audit.design-manual.scripts.manifest.DesignShot` (L74-L109) - Interface
  - `scripts.audit.design-manual.scripts.manifest.DesignCaptureManifest` (L114-L131) - Interface
  - `scripts.audit.design-manual.scripts.manifest.mergeManifests.shots.parts.flatMap() callback` (L147-L147) - Function
  - `scripts.audit.design-manual.scripts.manifest.mergeManifests.viewports.parts.flatMap() callback` (L155-L155) - Function
  - `scripts.audit.design-manual.scripts.manifest.mergeManifests.chromeSources.parts.flatMap() callback` (L156-L156) - Function
- `scripts/audit/design-manual/scripts/stitch.ts`
  - `scripts.audit.design-manual.scripts.stitch.Segment` (L35-L40) - Interface
  - `scripts.audit.design-manual.scripts.stitch.StitchInput` (L45-L54) - Interface
  - `scripts.audit.design-manual.scripts.stitch.Tile` (L59-L64) - Interface
- `scripts/audit/tier-parity/tier-parity.ts`
  - `scripts.audit.tier-parity.tier-parity.PairReport` (L35-L48) - Interface
  - `scripts.audit.tier-parity.tier-parity.differingFiles` (L69-L79) - Class
  - `scripts.audit.tier-parity.tier-parity.differingFiles.filter() callback` (L78-L78) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity` (L98-L124) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback` (L99-L124) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.inScope.files.filter() callback` (L103-L104) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.inScope` (L103-L105) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.inScope.files.filter() callback.config.counted.every() callback` (L104-L104) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.entries` (L106-L108) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.entries.config.allowed.filter() callback` (L107-L107) - Function
  - `scripts.audit.tier-parity.tier-parity.map() callback.allowed` (L109-L112) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.allowed.inScope.flatMap() callback` (L109-L112) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.allowed.inScope.flatMap() callback.entry` (L110-L110) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.allowed.inScope.flatMap() callback.entry.entries.find() callback` (L110-L110) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.explained` (L113-L113) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.explained.allowed.map() callback` (L113-L113) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.unexplained.inScope.filter() callback` (L119-L119) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.staleEntries.entries.filter() callback` (L121-L121) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.staleEntries.entries.filter() callback.inScope.every() callback` (L121-L121) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.staleEntries.map() callback` (L122-L122) - Function
  - `scripts.audit.tier-parity.tier-parity.formatReport` (L132-L144) - Class
  - `scripts.audit.tier-parity.tier-parity.formatReport.reports.map() callback` (L134-L142) - Function
  - `scripts.audit.tier-parity.tier-parity.formatReport.reports.map() callback.report.unexplained.map() callback` (L138-L138) - Function
  - `scripts.audit.tier-parity.tier-parity.formatReport.reports.map() callback.report.staleEntries.map() callback` (L141-L141) - Function
- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.toPascalCase` (L97-L104) - Class
  - `scripts.contracts.generate-asyncapi-types.toPascalCase.map() callback` (L103-L103) - Function
  - `scripts.contracts.generate-asyncapi-types.modelNameConstraints` (L320-L322) - Class
  - `scripts.contracts.generate-asyncapi-types.modelNameConstraints.NAMING_FORMATTER` (L321-L321) - Method
  - `scripts.contracts.generate-asyncapi-types.messageTypeBlocks` (L414-L422) - Class
  - `scripts.contracts.generate-asyncapi-types.messageTypeBlocks.map() callback` (L415-L421) - Function
- `scripts/demo/run-backend.ts`
  - `scripts.demo.run-backend.setInterval() callback` (L116-L116) - Function
- `scripts/docs/check-references.ts`
  - `scripts.docs.check-references.Finding` (L93-L96) - Interface
  - `scripts.docs.check-references.Scan` (L172-L175) - Interface
  - `scripts.docs.check-references.Claim` (L178-L181) - Interface
  - `scripts.docs.check-references.factFindings.byPath` (L309-L309) - Class
  - `scripts.docs.check-references.factFindings.byPath.pages.map() callback` (L309-L309) - Function
  - `scripts.docs.check-references.run.roots` (L333-L333) - Class
  - `scripts.docs.check-references.run.roots.ALLOWED.map() callback` (L333-L333) - Function
  - `scripts.docs.check-references.run.pages` (L341-L347) - Class
  - `scripts.docs.check-references.run.pages.filter() callback` (L347-L347) - Function
  - `scripts.docs.check-references.run.documentPages` (L366-L369) - Class
  - `scripts.docs.check-references.run.documentPages.pages.map() callback` (L366-L369) - Function
- `scripts/docs/code-citations.ts`
  - `scripts.docs.code-citations.deadCodeCitations` (L84-L118) - Class
  - `scripts.docs.code-citations.deadCodeCitations.pages` (L86-L93) - Class
  - `scripts.docs.code-citations.deadCodeCitations.pages.files.filter() callback` (L88-L91) - Function
  - `scripts.docs.code-citations.deadCodeCitations.files.filter() callback` (L105-L105) - Function
- `scripts/docs/document-facts.ts`
  - `scripts.docs.document-facts.DocumentPage` (L21-L26) - Interface
  - `scripts.docs.document-facts.FactFinding` (L31-L36) - Interface
  - `scripts.docs.document-facts.npmScriptsCited` (L45-L47) - Class
  - `scripts.docs.document-facts.npmScriptsCited.map() callback` (L46-L46) - Function
  - `scripts.docs.document-facts.missingScripts` (L56-L61) - Class
  - `scripts.docs.document-facts.missingScripts.pages.flatMap() callback` (L57-L60) - Function
  - `scripts.docs.document-facts.missingScripts.pages.flatMap() callback.filter() callback` (L59-L59) - Function
  - `scripts.docs.document-facts.missingScripts.pages.flatMap() callback.map() callback` (L60-L60) - Function
  - `scripts.docs.document-facts.staleListings` (L88-L91) - Class
  - `scripts.docs.document-facts.staleListings.filter() callback` (L90-L90) - Function
  - `scripts.docs.document-facts.staleListings.map() callback` (L91-L91) - Function
  - `scripts.docs.document-facts.fencedContractImports` (L99-L118) - Class
  - `scripts.docs.document-facts.fencedContractImports.fences` (L100-L100) - Class
  - `scripts.docs.document-facts.fencedContractImports.fences.map() callback` (L100-L100) - Function
  - `scripts.docs.document-facts.fencedContractImports.fences.flatMap() callback` (L101-L116) - Function
  - `scripts.docs.document-facts.fencedContractImports.fences.flatMap() callback.flatMap() callback` (L104-L115) - Function
  - `scripts.docs.document-facts.fences.flatMap() callback.flatMap() callback.map() callback` (L108-L112) - Function
  - `scripts.docs.document-facts.fencedContractImports.fences.flatMap() callback.flatMap() callback.map() callback` (L115-L115) - Function
  - `scripts.docs.document-facts.unknownContractImports` (L127-L138) - Class
  - `scripts.docs.document-facts.unknownContractImports.pages.flatMap() callback` (L131-L137) - Function
  - `scripts.docs.document-facts.unknownContractImports.pages.flatMap() callback.filter() callback` (L133-L133) - Function
  - `scripts.docs.document-facts.unknownContractImports.pages.flatMap() callback.map() callback` (L134-L137) - Function
  - `scripts.docs.document-facts.exportedNames` (L147-L154) - Class
  - `scripts.docs.document-facts.exportedNames.map() callback` (L153-L153) - Function
  - `scripts.docs.document-facts.missingFrontMatter` (L200-L225) - Class
  - `scripts.docs.document-facts.missingFrontMatter.pages.filter() callback` (L202-L202) - Function
  - `scripts.docs.document-facts.missingFrontMatter.flatMap() callback` (L203-L225) - Function
  - `scripts.docs.document-facts.missingFrontMatter.flatMap() callback.valid` (L215-L218) - Class
  - `scripts.docs.document-facts.missingFrontMatter.flatMap() callback.valid.audience.every() callback` (L218-L218) - Function
- `scripts/docs/repo-references.ts`
  - `scripts.docs.repo-references.readAliases` (L125-L134) - Class
  - `scripts.docs.repo-references.readAliases.map() callback` (L130-L133) - Function
  - `scripts.docs.repo-references.trackedTargets.files` (L144-L156) - Class
  - `scripts.docs.repo-references.files.filter() callback` (L154-L154) - Function
  - `scripts.docs.repo-references.trackedTargets.files.filter() callback` (L156-L156) - Function
  - `scripts.docs.repo-references.trackedTargets.roots.files.map() callback` (L162-L162) - Function
  - `scripts.docs.repo-references.throughAliases.alias.aliases.find() callback` (L215-L216) - Function
  - `scripts.docs.repo-references.throughAliases.alias` (L215-L217) - Class
- `scripts/git-base.ts`
  - `scripts.git-base.gitEnvironment` (L16-L17) - Class
  - `scripts.git-base.gitEnvironment.filter() callback` (L17-L17) - Function
- `scripts/lighthouse/baseline.ts`
  - `scripts.lighthouse.baseline.CaseMetrics` (L19-L32) - Interface
  - `scripts.lighthouse.baseline.BaselineEnvironment` (L35-L42) - Interface
  - `scripts.lighthouse.baseline.LighthouseBaseline` (L45-L52) - Interface
  - `scripts.lighthouse.baseline.RatchetResult` (L58-L67) - Interface
  - `scripts.lighthouse.baseline.dropped` (L111-L111) - Class
  - `scripts.lighthouse.baseline.ratchet.dropped.filter() callback` (L111-L111) - Function

### Design Capture & Code-Shape Analysis Pipeline
The active scanning and capture pipeline. Resolves the capture scope (which modules, which specs, which viewports), expands each sweep case into a concrete shot matrix (viewport × theme × locale combinations), plans reviewer batches within token/tile budgets, executes the capture run (spawning e2e in capture mode), and performs code-shape analysis (shallow candidate detection, function usage tracking, self-call identification, published API surface extraction). Also includes spec-identity normalization for pairing checks. This group transforms the static type definitions from Group 1 into concrete capture artifacts (manifest.json, batches.json, PNG tiles) and code-shape reports.

**Related Classes/Methods**:

- `scripts.audit.design-manual.scripts.capture-matrix.expandCase`:113-152
- `scripts.audit.design-manual.scripts.plan-batches.planBatches`:99-141
- `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs`:69-102
- `scripts.pairing.spec-identity.normalise`:163-175

**Source Files:**

- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.readConfig.raw.ts.readConfigFile() callback` (L79-L80) - Function
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.readConfig.raw` (L79-L81) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.fileExists` (L98-L98) - Function
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.getSourceFile` (L99-L104) - Function
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.resolveModuleNameLiterals` (L110-L129) - Function
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.resolveModuleNameLiterals.literals.map() callback` (L111-L129) - Function
- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.FunctionFacts` (L51-L69) - Interface
  - `scripts.audit.code-shape.scripts.shallow-candidates.FileFacts` (L74-L83) - Interface
  - `scripts.audit.code-shape.scripts.shallow-candidates.ShallowReport` (L88-L97) - Interface
  - `scripts.audit.code-shape.scripts.shallow-candidates.Usage` (L102-L107) - Interface
  - `scripts.audit.code-shape.scripts.shallow-candidates.NamedFunction` (L112-L117) - Interface
  - `scripts.audit.code-shape.scripts.shallow-candidates.callArgumentsOf` (L212-L223) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.callArgumentsOf.call.arguments.some() callback` (L220-L220) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.isSelfCall` (L313-L322) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.isSelfCall.some() callback` (L314-L322) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.collectUsage.record` (L337-L359) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.collectUsage.record.symbol.declarations.some() callback` (L344-L344) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.Published` (L547-L552) - Interface
  - `scripts.audit.code-shape.scripts.shallow-candidates.carriedFunctions.objects` (L671-L679) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.carriedFunctions.objects.sourceFile.statements.filter() callback` (L672-L672) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.carriedFunctions.objects.flatMap() callback` (L673-L673) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.carriedFunctions.objects.filter() callback` (L675-L678) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.inScope` (L750-L752) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.inScope.scope.some() callback` (L752-L752) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.smallAndRare.functions.filter() callback` (L794-L794) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.passThroughs.functions.filter() callback` (L796-L796) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.optionalNeverPassed.functions.filter() callback` (L798-L798) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.lazyFiles.files.filter() callback` (L802-L805) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.lazyFiles.toSorted() callback` (L808-L808) - Function
- `scripts/audit/design-manual/scripts/capture-matrix.ts`
  - `scripts.audit.design-manual.scripts.capture-matrix.CaptureCaseShape` (L14-L25) - Interface
  - `scripts.audit.design-manual.scripts.capture-matrix.PlannedShot` (L30-L39) - Interface
  - `scripts.audit.design-manual.scripts.capture-matrix.withLocale` (L91-L94) - Class
  - `scripts.audit.design-manual.scripts.capture-matrix.withLocale.route.replace() callback` (L94-L94) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase` (L113-L152) - Class
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase.sizes` (L134-L136) - Class
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase.sizes.PREPARED_SIZES.filter() callback` (L136-L136) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase.sizes.flatMap() callback` (L137-L140) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase.extra` (L145-L145) - Class
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase.extra.locales.filter() callback` (L145-L145) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase.PLAIN_SHOTS.filter() callback` (L147-L147) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase.map() callback` (L147-L148) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCase.extra.map() callback` (L150-L150) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCaptureCases` (L162-L175) - Class
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCaptureCases.expanded` (L167-L167) - Class
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCaptureCases.expanded.shapes.map() callback` (L167-L167) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandCaptureCases.expanded.flatMap() callback` (L170-L170) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.ActionRowShape` (L186-L193) - Interface
  - `scripts.audit.design-manual.scripts.capture-matrix.PlannedActionShot` (L198-L201) - Interface
  - `scripts.audit.design-manual.scripts.capture-matrix.expandActionRow` (L234-L245) - Class
  - `scripts.audit.design-manual.scripts.capture-matrix.expandActionRow.flatMap() callback` (L236-L243) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandActionRow.flatMap() callback.PREPARED_SIZES.map() callback` (L237-L243) - Function
  - `scripts.audit.design-manual.scripts.capture-matrix.expandActionRows.expanded` (L258-L258) - Class
  - `scripts.audit.design-manual.scripts.capture-matrix.expandActionRows.expanded.rows.map() callback` (L258-L258) - Function
- `scripts/audit/design-manual/scripts/capture-scope.ts`
  - `scripts.audit.design-manual.scripts.capture-scope.ScopeInput` (L24-L33) - Interface
  - `scripts.audit.design-manual.scripts.capture-scope.ScopeResult` (L38-L43) - Interface
  - `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs` (L69-L102) - Class
  - `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs.collect.specs.names.flatMap() callback` (L73-L73) - Function
  - `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs.changedFiles.some() callback.SHARED_PREFIXES.some() callback` (L80-L80) - Function
  - `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs.touched` (L82-L89) - Class
  - `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs.touched.changedFiles.filter() callback` (L85-L85) - Function
  - `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs.touched.map() callback` (L86-L86) - Function
  - `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs.touched.filter() callback` (L87-L87) - Function
- `scripts/audit/design-manual/scripts/capture-task.ts`
  - `scripts.audit.design-manual.scripts.capture-task.StitchSegmentRequest` (L18-L23) - Interface
  - `scripts.audit.design-manual.scripts.capture-task.StitchRequest` (L28-L39) - Interface
  - `scripts.audit.design-manual.scripts.capture-task.stitchDesignCapture` (L57-L84) - Class
  - `scripts.audit.design-manual.scripts.capture-task.stitchDesignCapture.segments` (L58-L61) - Class
  - `scripts.audit.design-manual.scripts.capture-task.stitchDesignCapture.segments.request.segments.map() callback` (L58-L61) - Function
  - `scripts.audit.design-manual.scripts.capture-task.stitchDesignCapture.map() callback` (L73-L83) - Function
  - `scripts.audit.design-manual.scripts.capture-task.RecordShotRequest` (L89-L94) - Interface
  - `scripts.audit.design-manual.scripts.capture-task.recordDesignShot.kept` (L109-L114) - Class
  - `scripts.audit.design-manual.scripts.capture-task.kept.filter() callback` (L112-L112) - Function
  - `scripts.audit.design-manual.scripts.capture-task.recordDesignShot.kept.filter() callback` (L113-L113) - Function
- `scripts/audit/design-manual/scripts/capture.ts`
  - `scripts.audit.design-manual.scripts.capture.changedFiles` (L47-L52) - Class
  - `scripts.audit.design-manual.scripts.capture.changedFiles.filter() callback` (L51-L51) - Function
  - `scripts.audit.design-manual.scripts.capture.changedFiles.map() callback` (L52-L52) - Function
  - `scripts.audit.design-manual.scripts.capture.runCapture` (L60-L80) - Class
  - `scripts.audit.design-manual.scripts.capture.runCapture.<function>` (L61-L80) - Function
  - `scripts.audit.design-manual.scripts.capture.runCapture.<function>.child.on('close') callback` (L76-L79) - Function
  - `scripts.audit.design-manual.scripts.capture.readParts` (L83-L94) - Class
  - `scripts.audit.design-manual.scripts.capture.readParts.filter() callback` (L87-L87) - Function
  - `scripts.audit.design-manual.scripts.capture.readParts.map() callback` (L88-L92) - Function
  - `scripts.audit.design-manual.scripts.capture.readParts.map() callback.filter() callback` (L91-L91) - Function
  - `scripts.audit.design-manual.scripts.capture.readParts.map() callback.map() callback` (L92-L92) - Function
  - `scripts.audit.design-manual.scripts.capture.viewportsOf` (L101-L107) - Class
  - `scripts.audit.design-manual.scripts.capture.viewportsOf.shots.map() callback` (L103-L103) - Function
  - `scripts.audit.design-manual.scripts.capture.viewportsOf.map() callback` (L103-L106) - Function
  - `scripts.audit.design-manual.scripts.capture.then() callback` (L135-L153) - Function
  - `scripts.audit.design-manual.scripts.capture.then() callback.parts` (L136-L140) - Class
  - `scripts.audit.design-manual.scripts.capture.then() callback.parts.map() callback` (L136-L140) - Function
  - `scripts.audit.design-manual.scripts.capture.catch() callback` (L154-L159) - Function
- `scripts/audit/design-manual/scripts/check-report.ts`
  - `scripts.audit.design-manual.scripts.check-report.CitationSources` (L14-L21) - Interface
  - `scripts.audit.design-manual.scripts.check-report.CitationFailure` (L26-L33) - Interface
  - `scripts.audit.design-manual.scripts.check-report.CheckResult` (L38-L43) - Interface
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.find.index` (L75-L75) - Class
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.find.index.header.findIndex() callback` (L75-L75) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.id.find() callback` (L79-L79) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.item.find() callback` (L80-L80) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.tile.find() callback` (L81-L81) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.source.find() callback` (L82-L82) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.severity.find() callback` (L83-L83) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.fix.find() callback` (L84-L84) - Function
- `scripts/audit/design-manual/scripts/plan-batches.ts`
  - `scripts.audit.design-manual.scripts.plan-batches.groupByCase` (L75-L93) - Class
  - `scripts.audit.design-manual.scripts.plan-batches.groupByCase.shot.tiles.reduce() callback` (L88-L88) - Function
  - `scripts.audit.design-manual.scripts.plan-batches.planBatches` (L99-L141) - Class
  - `scripts.audit.design-manual.scripts.plan-batches.planBatches.group.shots.map() callback` (L126-L126) - Function
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.normalise` (L163-L175) - Class
  - `scripts.pairing.spec-identity.normalise.value.map() callback` (L164-L164) - Function

### Quality Gate Evaluation & Reporting [[Expand]](./Quality_Gate_Evaluation_Reporting.md)
The evaluation and reporting layer that consumes the artifacts produced by the capture pipeline. Performs clean-diff comparison (diffing before/after repository snapshots to detect unintended changes), Lighthouse audit evaluation (scoring audit failures, foreign requests, insight warnings with weighted severity), Lighthouse run orchestration (spawning Chrome, collecting reports, writing summaries), CSS-invasive scanning, shared-rules rendering, and the AsyncAPI channel message collection with recursive reference inlining (resolving #/components/schemas/... refs to self-contained JSON Schema for the contract generator). This group is the gate — it makes pass/fail decisions and produces the final reports.

**Related Classes/Methods**:

- `scripts.audit.check-clean.diffSnapshots`:137-150
- `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries`:154-171
- `scripts.contracts.generate-asyncapi-types.inlineReferences`:181-193
- `scripts.lighthouse.evaluate.auditFailures`:204-220
- `scripts.lighthouse.summary.renderSummary`:32-51

**Source Files:**

- `scripts/audit/check-clean.ts`
  - `scripts.audit.check-clean.diffSnapshots` (L137-L150) - Class
  - `scripts.audit.check-clean.diffSnapshots.flatMap() callback` (L143-L150) - Function
  - `scripts.audit.check-clean.diffSnapshots.flatMap() callback.map() callback` (L148-L148) - Function
  - `scripts.audit.check-clean.diffSnapshots.flatMap() callback.filter() callback` (L149-L149) - Function
  - `scripts.audit.check-clean.main.changed` (L211-L217) - Class
  - `scripts.audit.check-clean.main.changed.roots.flatMap() callback` (L211-L217) - Function
  - `scripts.audit.check-clean.main.changed.roots.flatMap() callback.map() callback` (L216-L216) - Function
- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scriptOf.lines` (L57-L57) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scriptOf.lines.map() callback` (L57-L57) - Function
- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.projectFiles` (L231-L238) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.projectFiles.filter() callback` (L235-L237) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.optionalNeverPassed` (L432-L443) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.optionalNeverPassed.declared.parameters.filter() callback` (L437-L440) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.optionalNeverPassed.map() callback` (L442-L442) - Function
- `scripts/audit/unused-locale-keys/scan.ts`
  - `scripts.audit.unused-locale-keys.scan.Dictionary` (L16-L18) - Interface
  - `scripts.audit.unused-locale-keys.scan.leafPathsOf` (L28-L34) - Class
  - `scripts.audit.unused-locale-keys.scan.leafPathsOf.flatMap() callback` (L29-L34) - Function
  - `scripts.audit.unused-locale-keys.scan.dynamicPrefixesOf` (L43-L47) - Class
  - `scripts.audit.unused-locale-keys.scan.dynamicPrefixesOf.map() callback` (L47-L47) - Function
  - `scripts.audit.unused-locale-keys.scan.unusedPaths` (L57-L64) - Class
  - `scripts.audit.unused-locale-keys.scan.unusedPaths.filter() callback` (L63-L63) - Function
  - `scripts.audit.unused-locale-keys.scan.unusedPaths.filter() callback.prefixes.every() callback` (L63-L63) - Function
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.unused.dictionaries.flatMap() callback` (L91-L92) - Function
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.unused.dictionaries.flatMap() callback.map() callback` (L92-L92) - Function
- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries` (L154-L171) - Class
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.filter() callback` (L160-L160) - Function
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.map() callback` (L161-L170) - Function
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.toSorted() callback` (L171-L171) - Function
  - `scripts.contracts.generate-asyncapi-types.inlineReferences` (L181-L193) - Class
  - `scripts.contracts.generate-asyncapi-types.inlineReferences.schema.map() callback` (L182-L182) - Function
  - `scripts.contracts.generate-asyncapi-types.inlineReferences.map() callback` (L191-L191) - Function
  - `scripts.contracts.generate-asyncapi-types.renderPayloadSchemas.rows` (L210-L217) - Class
  - `scripts.contracts.generate-asyncapi-types.renderPayloadSchemas.rows.entries.map() callback` (L211-L216) - Function
- `scripts/contracts/shared-rules/render.ts`
  - `scripts.contracts.shared-rules.render.renderKeyed.keys` (L59-L59) - Class
  - `scripts.contracts.shared-rules.render.renderKeyed.keys.entries.map() callback` (L59-L59) - Function
- `scripts/lighthouse/evaluate.ts`
  - `scripts.lighthouse.evaluate.weighted` (L137-L140) - Class
  - `scripts.lighthouse.evaluate.weighted.filter() callback` (L139-L139) - Function
  - `scripts.lighthouse.evaluate.weighted.map() callback` (L140-L140) - Function
  - `scripts.lighthouse.evaluate.failsMostly` (L152-L153) - Class
  - `scripts.lighthouse.evaluate.failsMostly.runs.filter() callback` (L153-L153) - Function
  - `scripts.lighthouse.evaluate.foreignRequests` (L165-L173) - Class
  - `scripts.lighthouse.evaluate.foreignRequests.map() callback` (L167-L167) - Function
  - `scripts.lighthouse.evaluate.foreignRequests.filter() callback` (L168-L173) - Function
  - `scripts.lighthouse.evaluate.auditFailures` (L204-L220) - Class
  - `scripts.lighthouse.evaluate.auditFailures.runs.every() callback` (L217-L217) - Function
  - `scripts.lighthouse.evaluate.timingWarnings.warnings` (L238-L243) - Class
  - `scripts.lighthouse.evaluate.timingWarnings.warnings.filter() callback` (L239-L239) - Function
  - `scripts.lighthouse.evaluate.timingWarnings.warnings.map() callback` (L241-L242) - Function
  - `scripts.lighthouse.evaluate.insightWarnings` (L269-L272) - Class
  - `scripts.lighthouse.evaluate.insightWarnings.REPORT_ONLY_AUDITS.filter() callback` (L270-L270) - Function
  - `scripts.lighthouse.evaluate.insightWarnings.map() callback` (L271-L271) - Function
- `scripts/lighthouse/run.ts`
  - `scripts.lighthouse.run.map() callback` (L46-L46) - Function
  - `scripts.lighthouse.run.writeReports` (L78-L90) - Class
  - `scripts.lighthouse.run.writeReports.measured.map() callback` (L88-L88) - Function
  - `scripts.lighthouse.run.collectAll.runs.measured.map() callback` (L103-L103) - Function
  - `scripts.lighthouse.run.then() callback.then() callback` (L112-L149) - Function
  - `scripts.lighthouse.run.then() callback.then() callback.then() callback` (L114-L148) - Function
  - `scripts.lighthouse.run.then() callback.then() callback.finally() callback` (L149-L149) - Function
  - `scripts.lighthouse.run.then() callback.finally() callback` (L151-L151) - Function
  - `scripts.lighthouse.run.catch() callback` (L153-L156) - Function
- `scripts/lighthouse/summary.ts`
  - `scripts.lighthouse.summary.renderSummary` (L32-L51) - Class
  - `scripts.lighthouse.summary.renderSummary.map() callback` (L43-L43) - Function
  - `scripts.lighthouse.summary.renderSummary.evaluation.failures.map() callback` (L46-L46) - Function
  - `scripts.lighthouse.summary.renderSummary.evaluation.warnings.map() callback` (L49-L49) - Function
- `scripts/module-manifest.ts`
  - `scripts.module-manifest.loadModuleManifest.folders` (L77-L80) - Class
  - `scripts.module-manifest.loadModuleManifest.folders.filter() callback` (L78-L78) - Function
  - `scripts.module-manifest.loadModuleManifest.folders.map() callback` (L79-L79) - Function
- `scripts/pairing/audit-twin.ts`
  - `scripts.pairing.audit-twin.AuditTwinProblem` (L22-L27) - Interface
  - `scripts.pairing.audit-twin.comparableText` (L35-L39) - Class
  - `scripts.pairing.audit-twin.comparableText.filter() callback` (L38-L38) - Function
  - `scripts.pairing.audit-twin.compareAuditTwin` (L48-L61) - Class
  - `scripts.pairing.audit-twin.compareAuditTwin.AUDIT_TWIN_FILES.flatMap() callback` (L52-L61) - Function
  - `scripts.pairing.audit-twin.formatAuditTwinProblems` (L70-L79) - Class
  - `scripts.pairing.audit-twin.formatAuditTwinProblems.problems.map() callback` (L77-L77) - Function
- `scripts/pairing/paired-backend-path.ts`
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand` (L94-L101) - Class
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand.command.replaceAll('{backend}') callback` (L98-L98) - Function
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand.replaceAll('{describeTo}') callback` (L99-L99) - Function
  - `scripts.pairing.paired-backend-path.resolveBackendDemoCommand` (L120-L125) - Class
  - `scripts.pairing.paired-backend-path.resolveBackendDemoCommand.command.replaceAll('{backend}') callback` (L123-L123) - Function
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.compareSharedFiles` (L211-L241) - Class
  - `scripts.pairing.spec-identity.compareSharedFiles.SHARED_FILES.map() callback` (L216-L241) - Function
