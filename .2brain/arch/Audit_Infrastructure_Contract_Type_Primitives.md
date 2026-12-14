---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Audit_Infrastructure_Contract_Type_Primitives
---

```mermaid
graph LR
    Audit_Infrastructure_Repository_Snapshot_Primitives["Audit Infrastructure & Repository Snapshot Primitives"]
    Documentation_Reference_Model_Fact_Verification["Documentation Reference Model & Fact Verification"]
    Contract_Type_Primitives_Design_Capture_Manifest["Contract Type Primitives & Design Capture Manifest"]
    Documentation_Reference_Model_Fact_Verification -- "Consumes the sanctioned git-spawning primitive for tracked-file resolution" --> Audit_Infrastructure_Repository_Snapshot_Primitives
    Contract_Type_Primitives_Design_Capture_Manifest -- "Consumes band-arithmetic primitives and git-spawning for design-capture manifest computation and HEAD stamping" --> Audit_Infrastructure_Repository_Snapshot_Primitives
```

## Details

The foundational layer of the audit subsystem. Provides git environment sanitization (stripping GIT_* variables for safe nested invocations), repository snapshot primitives (content hashing, git view capture), design-manual band arithmetic (scroll offset computation, fixed-element classification, PNG stitching), the design-manual manifest type system (DesignShot, DesignTile, PageGeometry, DesignCaptureManifest), tier-parity verification, documentation reference models (Claim, Finding, Scan, DocumentPage, deadCodeCitations), and the core type-manipulation utilities the contract generator depends on (toPascalCase, messageTypeBlocks, modelNameConstraints). This group is the shared vocabulary of the audit subsystem — pure functions and type definitions that the scanning and evaluation stages consume.

### Audit Infrastructure & Repository Snapshot Primitives
The foundational execution layer that every audit script depends on. Provides git environment sanitization (gitEnvironment strips GIT_* variables), repository snapshot primitives (snapshotRepo captures five git views plus content-hash layer, enabling diffSnapshots to detect mutations), design-capture band arithmetic (stepsFor, classifyFixed, bandsOf compute scroll offsets and classify fixed-position elements), tier-parity verification (tierParity, differingFiles, PairReport diffs neighbouring fork tiers), and shallow-candidate generation for the code-shape audit. All are pure, side-effect-free primitives that higher-level audit scripts compose.

**Related Classes/Methods**:

- `scripts.git-base.gitEnvironment`:16-17
- `scripts.audit.check-clean.hashContent`:78-100
- `scripts.audit.tier-parity.tier-parity.tierParity`:98-124

**Source Files:**

- `scripts/audit/check-clean.ts`
  - `scripts.audit.check-clean.git` (L41-L51) - Class
  - `scripts.audit.check-clean.git.filter() callback` (L51-L51) - Function
  - `scripts.audit.check-clean.hashContent` (L78-L100) - Class
  - `scripts.audit.check-clean.hashContent.map() callback` (L93-L99) - Function
  - `scripts.audit.check-clean.parseArguments.repos.repos.map() callback` (L187-L187) - Function
  - `scripts.audit.check-clean.main.roots` (L202-L202) - Class
  - `scripts.audit.check-clean.main.roots.repos.map() callback` (L202-L202) - Function
- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.passed` (L415-L420) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.forwardTarget.passed.call.arguments.map() callback` (L415-L420) - Function
- `scripts/audit/design-manual/scripts/bands.ts`
  - `scripts.audit.design-manual.scripts.bands.FixedBox` (L43-L52) - Interface
- `scripts/audit/tier-parity/tier-parity.ts`
  - `scripts.audit.tier-parity.tier-parity.PairReport` (L35-L48) - Interface
  - `scripts.audit.tier-parity.tier-parity.differingFiles` (L69-L79) - Class
  - `scripts.audit.tier-parity.tier-parity.differingFiles.filter() callback` (L78-L78) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity` (L98-L124) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback` (L99-L124) - Function
  - `scripts.audit.tier-parity.tier-parity.map() callback.allowed` (L109-L112) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.allowed.inScope.flatMap() callback` (L109-L112) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.unexplained.inScope.filter() callback` (L119-L119) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.staleEntries.entries.filter() callback` (L121-L121) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.staleEntries.entries.filter() callback.inScope.every() callback` (L121-L121) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.staleEntries.map() callback` (L122-L122) - Function
  - `scripts.audit.tier-parity.tier-parity.formatReport` (L132-L144) - Class
  - `scripts.audit.tier-parity.tier-parity.formatReport.reports.map() callback` (L134-L142) - Function
  - `scripts.audit.tier-parity.tier-parity.formatReport.reports.map() callback.report.unexplained.map() callback` (L138-L138) - Function
  - `scripts.audit.tier-parity.tier-parity.formatReport.reports.map() callback.report.staleEntries.map() callback` (L141-L141) - Function
- `scripts/demo/run-backend.ts`
  - `scripts.demo.run-backend.setInterval() callback` (L116-L116) - Function
- `scripts/docs/check-references.ts`
  - `scripts.docs.check-references.run.roots` (L333-L333) - Class
  - `scripts.docs.check-references.run.roots.ALLOWED.map() callback` (L333-L333) - Function
  - `scripts.docs.check-references.run.pages` (L341-L347) - Class
  - `scripts.docs.check-references.run.pages.filter() callback` (L347-L347) - Function
  - `scripts.docs.check-references.run.documentPages` (L366-L369) - Class
  - `scripts.docs.check-references.run.documentPages.pages.map() callback` (L366-L369) - Function
- `scripts/docs/code-citations.ts`
  - `scripts.docs.code-citations.deadCodeCitations.pages` (L86-L93) - Class
  - `scripts.docs.code-citations.deadCodeCitations.pages.files.filter() callback` (L88-L91) - Function
- `scripts/docs/repo-references.ts`
  - `scripts.docs.repo-references.readAliases` (L125-L134) - Class
  - `scripts.docs.repo-references.readAliases.map() callback` (L130-L133) - Function
  - `scripts.docs.repo-references.trackedTargets.files` (L144-L156) - Class
  - `scripts.docs.repo-references.files.filter() callback` (L154-L154) - Function
  - `scripts.docs.repo-references.trackedTargets.files.filter() callback` (L156-L156) - Function
  - `scripts.docs.repo-references.trackedTargets.roots.files.map() callback` (L162-L162) - Function
- `scripts/git-base.ts`
  - `scripts.git-base.gitEnvironment` (L16-L17) - Class
  - `scripts.git-base.gitEnvironment.filter() callback` (L17-L17) - Function

### Documentation Reference Model & Fact Verification
The type system and pure text-analysis functions that define what a documentation claim is and how to verify it against the live repository. Defines core record types (Claim, Finding, Scan, DocumentPage, FactFinding) and provides pure extraction functions: npmScriptsCited, missingScripts, listedPackages, staleListings, fencedContractImports, exportedNames, missingFrontMatter, deadCodeCitations, headingSlugs, and the repo-references resolution model (readAliases, resolves, throughAliases, trackedTargets, claimsAPath). Functions are deliberately pure — they take text and known names, return findings — so they can be unit-tested without touching the filesystem.

**Related Classes/Methods**:

- `scripts.docs.check-references.Finding`:93-96
- `scripts.docs.document-facts.DocumentPage`:21-26
- `scripts.docs.document-facts.FactFinding`:31-36
- `scripts.docs.code-citations.deadCodeCitations`:84-118

**Source Files:**

- `scripts/docs/check-references.ts`
  - `scripts.docs.check-references.Finding` (L93-L96) - Interface
  - `scripts.docs.check-references.Scan` (L172-L175) - Interface
  - `scripts.docs.check-references.Claim` (L178-L181) - Interface
  - `scripts.docs.check-references.factFindings.byPath` (L309-L309) - Class
  - `scripts.docs.check-references.factFindings.byPath.pages.map() callback` (L309-L309) - Function
- `scripts/docs/code-citations.ts`
  - `scripts.docs.code-citations.deadCodeCitations` (L84-L118) - Class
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
  - `scripts.docs.repo-references.throughAliases.alias.aliases.find() callback` (L215-L216) - Function
  - `scripts.docs.repo-references.throughAliases.alias` (L215-L217) - Class

### Contract Type Primitives & Design Capture Manifest
Two tightly-coupled type systems: the AsyncAPI type-manipulation primitives (toPascalCase, messageTypeBlocks, modelNameConstraints) that the generate-asyncapi-types.ts generator calls to transform AsyncAPI 3.0 documents into TypeScript type declarations, and the design-capture manifest type system (DesignShot, DesignTile, PageGeometry, DesignCaptureManifest) that defines the serialization contract between the Cypress capture and the batch planner/citation checker. Also includes stitch.ts PNG-composition logic, LighthouseBaseline/CaseMetrics/RatchetResult types for performance regression tracking, and generate-shallow-candidates.ts for the code-shape audit. All are pure type definitions and pure functions with no I/O or side effects.

**Related Classes/Methods**:

- `scripts.contracts.generate-asyncapi-types.toPascalCase`:97-104
- `scripts.contracts.generate-asyncapi-types.messageTypeBlocks`:414-422
- `scripts.audit.design-manual.scripts.manifest.DesignShot`:74-109
- `scripts.audit.design-manual.scripts.manifest.DesignCaptureManifest`:114-131
- `scripts.lighthouse.baseline.LighthouseBaseline`:45-52

**Source Files:**

- `scripts/audit/check-clean.ts`
  - `scripts.audit.check-clean.flatMap() callback.filter() callback` (L147-L147) - Function
  - `scripts.audit.check-clean.flatMap() callback.map() callback` (L147-L147) - Function
- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scopeArguments` (L39-L41) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scopeArguments.filter() callback` (L41-L41) - Function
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
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.inScope.files.filter() callback` (L103-L104) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.inScope` (L103-L105) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.inScope.files.filter() callback.config.counted.every() callback` (L104-L104) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.entries` (L106-L108) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.entries.config.allowed.filter() callback` (L107-L107) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.allowed.inScope.flatMap() callback.entry` (L110-L110) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.allowed.inScope.flatMap() callback.entry.entries.find() callback` (L110-L110) - Function
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.explained` (L113-L113) - Class
  - `scripts.audit.tier-parity.tier-parity.tierParity.map() callback.explained.allowed.map() callback` (L113-L113) - Function
- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.toPascalCase` (L97-L104) - Class
  - `scripts.contracts.generate-asyncapi-types.toPascalCase.map() callback` (L103-L103) - Function
  - `scripts.contracts.generate-asyncapi-types.modelNameConstraints` (L320-L322) - Class
  - `scripts.contracts.generate-asyncapi-types.modelNameConstraints.NAMING_FORMATTER` (L321-L321) - Method
  - `scripts.contracts.generate-asyncapi-types.messageTypeBlocks` (L414-L422) - Class
  - `scripts.contracts.generate-asyncapi-types.messageTypeBlocks.map() callback` (L415-L421) - Function
- `scripts/lighthouse/baseline.ts`
  - `scripts.lighthouse.baseline.CaseMetrics` (L19-L32) - Interface
  - `scripts.lighthouse.baseline.BaselineEnvironment` (L35-L42) - Interface
  - `scripts.lighthouse.baseline.LighthouseBaseline` (L45-L52) - Interface
  - `scripts.lighthouse.baseline.RatchetResult` (L58-L67) - Interface
  - `scripts.lighthouse.baseline.dropped` (L111-L111) - Class
  - `scripts.lighthouse.baseline.ratchet.dropped.filter() callback` (L111-L111) - Function
