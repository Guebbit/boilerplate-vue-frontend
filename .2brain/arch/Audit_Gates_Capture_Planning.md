---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Audit_Gates_Capture_Planning
---

```mermaid
graph LR
    Docs_Reference_Citation_Integrity_Checks["Docs Reference & Citation Integrity Checks"]
    Lighthouse_Measurement_Evaluation_Harness["Lighthouse Measurement & Evaluation Harness"]
    Clean_Check_Tripwire_Shallow_Code_Candidates_Design_Manual_Capture_Planning["Clean-Check Tripwire, Shallow-Code Candidates & Design-Manual Capture Planning"]
    Docs_Reference_Citation_Integrity_Checks -- "Consumes the shared CSS-source model to feed PostCSS-based invasive-CSS checks" --> Lighthouse_Measurement_Evaluation_Harness
    Docs_Reference_Citation_Integrity_Checks -- "Reuses the sandboxed git-environment helper to safely diff tier branches" --> Clean_Check_Tripwire_Shallow_Code_Candidates_Design_Manual_Capture_Planning
```

## Details

The tripwire and planning layer for the audit suite. It owns the clean-check gate (snapshot the repo's git views + content hashes before/after an audit and fail if anything outside the report folder changed), the shallow-code candidate generator (TypeScript-checker-based counts of small/rare functions, pass-throughs, speculative optionals, lazy files), and the design-manual capture planning (the pure expandCase shot matrix, capture-scope, capture-task, check-report, and the bands/stitch arithmetic). It also hosts the docs reference/citation checks. These are the 'did we stay clean / what should we shoot' gates that CI and the audit agents consume.

### Docs Reference & Citation Integrity Checks
The documentation-truth band of the audit suite. It owns the reference/citation checks that verify docs actually point at real code and contracts: check-references (Claim/Finding/Scan model for resolving doc references), code-citations (detecting dead code citations), and document-facts (extracting exported names, fenced contract imports, front-matter facts and fact findings from doc pages). It also carries the tier-parity gate and the scan/report pair used by the css-invasive and unused-locale-keys audits.

**Related Classes/Methods**:

- `scripts.docs.code-citations.deadCodeCitations`:84-118
- `scripts.docs.document-facts.exportedNames`:147-154
- `scripts.docs.document-facts.fencedContractImports`:99-118
- `scripts.docs.document-facts.missingFrontMatter`:200-225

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
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scriptOf.lines` (L57-L57) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scriptOf.lines.map() callback` (L57-L57) - Function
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
  - `scripts.audit.code-shape.scripts.shallow-candidates.projectFiles` (L231-L238) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.projectFiles.filter() callback` (L235-L237) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.isSelfCall` (L313-L322) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.isSelfCall.some() callback` (L314-L322) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.collectUsage.record` (L337-L359) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.collectUsage.record.symbol.declarations.some() callback` (L344-L344) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.Published` (L547-L552) - Interface
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.inScope` (L750-L752) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.inScope.scope.some() callback` (L752-L752) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.smallAndRare.functions.filter() callback` (L794-L794) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.passThroughs.functions.filter() callback` (L796-L796) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.optionalNeverPassed.functions.filter() callback` (L798-L798) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.lazyFiles.files.filter() callback` (L802-L805) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.findShallowCandidates.lazyFiles.toSorted() callback` (L808-L808) - Function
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
- `scripts/audit/unused-locale-keys/scan.ts`
  - `scripts.audit.unused-locale-keys.scan.Dictionary` (L16-L18) - Interface
  - `scripts.audit.unused-locale-keys.scan.leafPathsOf` (L28-L34) - Class
  - `scripts.audit.unused-locale-keys.scan.leafPathsOf.flatMap() callback` (L29-L34) - Function
  - `scripts.audit.unused-locale-keys.scan.dynamicPrefixesOf` (L43-L47) - Class
  - `scripts.audit.unused-locale-keys.scan.dynamicPrefixesOf.map() callback` (L47-L47) - Function
  - `scripts.audit.unused-locale-keys.scan.unusedPaths` (L57-L64) - Class
  - `scripts.audit.unused-locale-keys.scan.unusedPaths.filter() callback` (L63-L63) - Function
  - `scripts.audit.unused-locale-keys.scan.unusedPaths.filter() callback.prefixes.every() callback` (L63-L63) - Function
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.haystack.dictionaries.map() callback` (L87-L87) - Function
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.haystack` (L87-L89) - Class
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.unused.dictionaries.flatMap() callback` (L91-L92) - Function
  - `scripts.audit.unused-locale-keys.scan.scanLocaleKeys.unused.dictionaries.flatMap() callback.map() callback` (L92-L92) - Function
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
  - `scripts.docs.repo-references.allowed` (L110-L117) - Class
  - `scripts.docs.repo-references.allowed.GENERATED_SUFFIXES.some() callback` (L111-L111) - Function
  - `scripts.docs.repo-references.allowed.ALLOWED.some() callback` (L113-L116) - Function
  - `scripts.docs.repo-references.readAliases` (L125-L134) - Class
  - `scripts.docs.repo-references.readAliases.map() callback` (L130-L133) - Function
  - `scripts.docs.repo-references.trackedTargets.files` (L144-L156) - Class
  - `scripts.docs.repo-references.files.filter() callback` (L154-L154) - Function
  - `scripts.docs.repo-references.trackedTargets.files.filter() callback` (L156-L156) - Function
  - `scripts.docs.repo-references.trackedTargets.roots.files.map() callback` (L162-L162) - Function
  - `scripts.docs.repo-references.throughAliases.alias.aliases.find() callback` (L215-L216) - Function
  - `scripts.docs.repo-references.throughAliases.alias` (L215-L217) - Class
  - `scripts.docs.repo-references.resolves` (L236-L237) - Class
  - `scripts.docs.repo-references.resolves.SPELLINGS.some() callback` (L237-L237) - Function
- `scripts/git-base.ts`
  - `scripts.git-base.gitEnvironment` (L16-L17) - Class
  - `scripts.git-base.gitEnvironment.filter() callback` (L17-L17) - Function

### Lighthouse Measurement & Evaluation Harness
The performance/anti-bot measurement harness. It collects real Lighthouse runs (collectCase, measureCase, measureOnce, answerChallenge, signIn, MeasuredRun) and evaluates them against thresholds (auditFailures, failsMostly). It is backed by the CSS-source model, the route/module-manifest resolution, the test runner, and the paired-backend/twin plumbing. This is the measure-the-running-app-and-decide-pass/fail gate that the audit agents consume.

**Related Classes/Methods**:

- `scripts.lighthouse.collect.collectCase`:180-191
- `scripts.lighthouse.collect.measureCase`:149-170
- `scripts.lighthouse.collect.answerChallenge`:38-47
- `scripts.lighthouse.evaluate.auditFailures`:204-220
- `scripts.lighthouse.evaluate.failsMostly`:152-153
- `scripts.css-sources.documentCssSources`:87-96

**Source Files:**

- `scripts/css-sources.ts`
  - `scripts.css-sources.CssSource` (L23-L34) - Interface
  - `scripts.css-sources.documentCssSources` (L87-L96) - Class
  - `scripts.css-sources.documentCssSources.map() callback` (L89-L95) - Function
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
  - `scripts.lighthouse.evaluate.weighted` (L137-L140) - Class
  - `scripts.lighthouse.evaluate.weighted.filter() callback` (L139-L139) - Function
  - `scripts.lighthouse.evaluate.weighted.map() callback` (L140-L140) - Function
  - `scripts.lighthouse.evaluate.failsMostly` (L152-L153) - Class
  - `scripts.lighthouse.evaluate.failsMostly.runs.filter() callback` (L153-L153) - Function
  - `scripts.lighthouse.evaluate.auditFailures` (L204-L220) - Class
  - `scripts.lighthouse.evaluate.auditFailures.runs.every() callback` (L217-L217) - Function
  - `scripts.lighthouse.evaluate.insightWarnings` (L269-L272) - Class
  - `scripts.lighthouse.evaluate.insightWarnings.REPORT_ONLY_AUDITS.filter() callback` (L270-L270) - Function
  - `scripts.lighthouse.evaluate.insightWarnings.map() callback` (L271-L271) - Function
- `scripts/lighthouse/route.ts`
  - `scripts.lighthouse.route.resolveRoute` (L17-L26) - Class
  - `scripts.lighthouse.route.resolveRoute.route.replaceAll() callback` (L18-L26) - Function
- `scripts/module-manifest.ts`
  - `scripts.module-manifest.loadModuleManifest.folders` (L77-L80) - Class
  - `scripts.module-manifest.loadModuleManifest.folders.filter() callback` (L78-L78) - Function
  - `scripts.module-manifest.loadModuleManifest.folders.map() callback` (L79-L79) - Function
- `scripts/mutation/run-tests.ts`
  - `scripts.mutation.run-tests.partial` (L167-L169) - Class
  - `scripts.mutation.run-tests.partial.passthrough.some() callback` (L168-L168) - Function
- `scripts/pairing/audit-twin.ts`
  - `scripts.pairing.audit-twin.AuditTwinProblem` (L22-L27) - Interface
  - `scripts.pairing.audit-twin.comparableText` (L35-L39) - Class
  - `scripts.pairing.audit-twin.comparableText.filter() callback` (L38-L38) - Function
  - `scripts.pairing.audit-twin.compareAuditTwin` (L48-L61) - Class
  - `scripts.pairing.audit-twin.compareAuditTwin.AUDIT_TWIN_FILES.flatMap() callback` (L52-L61) - Function
- `scripts/pairing/paired-backend-path.ts`
  - `scripts.pairing.paired-backend-path.resolveBackendDemoCommand` (L120-L125) - Class
  - `scripts.pairing.paired-backend-path.resolveBackendDemoCommand.command.replaceAll('{backend}') callback` (L123-L123) - Function
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.normalise` (L163-L175) - Class
  - `scripts.pairing.spec-identity.normalise.value.map() callback` (L164-L164) - Function
- `scripts/tailwind-build.ts`
  - `scripts.tailwind-build.tailwindBuilder.compiler` (L26-L37) - Class
  - `scripts.tailwind-build.tailwindBuilder.compiler.loadStylesheet` (L29-L36) - Method

### Clean-Check Tripwire, Shallow-Code Candidates & Design-Manual Capture Planning
The core spine of the subsystem. It owns three coupled gates: (a) the clean-check tripwire (snapshot git views + content hashes before/after an audit and fail if anything outside the report folder changed), (b) the shallow-code candidate generator (TypeScript-checker-based counts of small/rare functions, pass-throughs, speculative optionals, lazy files), and (c) the design-manual capture planning (scope → matrix → task → citation check). This is the did-we-stay-clean / what-should-we-shoot planning-and-gate core that CI and the audit agents consume.

**Related Classes/Methods**:

- `scripts.audit.check-clean.diffSnapshots`:137-150
- `scripts.audit.design-manual.scripts.capture-matrix.expandCase`:113-152
- `scripts.audit.design-manual.scripts.capture-scope.scopeToSpecs`:69-102
- `scripts.audit.design-manual.scripts.capture-task.stitchDesignCapture`:57-84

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
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scopeArguments` (L39-L41) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scopeArguments.filter() callback` (L41-L41) - Function
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.virtualFiles` (L70-L75) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.virtualFiles.map() callback` (L71-L74) - Function
- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.own.declared.parameters.map() callback` (L410-L413) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.own` (L410-L414) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.optionalNeverPassed` (L432-L443) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.optionalNeverPassed.declared.parameters.filter() callback` (L437-L440) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.optionalNeverPassed.map() callback` (L442-L442) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.reExportedBy` (L479-L490) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.reExportedBy.clause.elements.filter() callback` (L486-L486) - Function
  - `scripts.audit.code-shape.scripts.shallow-candidates.reExportedBy.map() callback` (L488-L488) - Function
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
  - `scripts.audit.design-manual.scripts.capture.sweptModules` (L41-L44) - Class
  - `scripts.audit.design-manual.scripts.capture.sweptModules.filter() callback` (L42-L43) - Function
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
  - `scripts.audit.design-manual.scripts.capture.then() callback.tiles` (L146-L149) - Class
  - `scripts.audit.design-manual.scripts.capture.then() callback.tiles.manifest.shots.reduce() callback` (L147-L147) - Function
  - `scripts.audit.design-manual.scripts.capture.catch() callback` (L154-L159) - Function
- `scripts/audit/design-manual/scripts/check-report.ts`
  - `scripts.audit.design-manual.scripts.check-report.CitationSources` (L14-L21) - Interface
  - `scripts.audit.design-manual.scripts.check-report.CitationFailure` (L26-L33) - Interface
  - `scripts.audit.design-manual.scripts.check-report.CheckResult` (L38-L43) - Interface
  - `scripts.audit.design-manual.scripts.check-report.cellsOf` (L58-L64) - Class
  - `scripts.audit.design-manual.scripts.check-report.cellsOf.map() callback` (L64-L64) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.find.index` (L75-L75) - Class
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.find.index.header.findIndex() callback` (L75-L75) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.id.find() callback` (L79-L79) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.item.find() callback` (L80-L80) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.tile.find() callback` (L81-L81) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.source.find() callback` (L82-L82) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.severity.find() callback` (L83-L83) - Function
  - `scripts.audit.design-manual.scripts.check-report.columnsOf.fix.find() callback` (L84-L84) - Function
  - `scripts.audit.design-manual.scripts.check-report.checkReport` (L148-L187) - Class
  - `scripts.audit.design-manual.scripts.check-report.checkReport.cells.every() callback` (L171-L171) - Function
- `scripts/audit/design-manual/scripts/plan.ts`
  - `scripts.audit.design-manual.scripts.plan.shots` (L29-L31) - Class
  - `scripts.audit.design-manual.scripts.plan.shots.manifest.shots.filter() callback` (L30-L30) - Function
- `scripts/spec-headers.ts`
  - `scripts.spec-headers.requiredModules` (L27-L35) - Class
  - `scripts.spec-headers.requiredModules.map() callback` (L33-L33) - Function
  - `scripts.spec-headers.requiredModules.filter() callback` (L34-L34) - Function
  - `scripts.spec-headers.headerProblems` (L66-L79) - Class
  - `scripts.spec-headers.headerProblems.flatMap() callback` (L67-L79) - Function
  - `scripts.spec-headers.headerProblems.flatMap() callback.required.filter() callback` (L77-L77) - Function
  - `scripts.spec-headers.headerProblems.flatMap() callback.map() callback` (L78-L78) - Function
