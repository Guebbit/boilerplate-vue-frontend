---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Quality_Gate_Evaluation_Reporting
---

```mermaid
graph LR
    Clean_Diff_Gate_Cross_Repo_Consistency_Check["Clean-Diff Gate & Cross-Repo Consistency Check"]
    Lighthouse_Performance_Gate_Report_Orchestration["Lighthouse Performance Gate & Report Orchestration"]
    Static_Scan_Contract_Schema_Inlining["Static Scan & Contract Schema Inlining"]
    Clean_Diff_Gate_Cross_Repo_Consistency_Check -- "Provides backend pairing configuration for audit target discovery" --> Lighthouse_Performance_Gate_Report_Orchestration
    Clean_Diff_Gate_Cross_Repo_Consistency_Check -- "Supplies audit-twin problem type and formatter for cross-repo spec-identity validation" --> Static_Scan_Contract_Schema_Inlining
    Static_Scan_Contract_Schema_Inlining -- "Transforms collected channel/message entries into self-contained generated TypeScript contract artifacts" --> Clean_Diff_Gate_Cross_Repo_Consistency_Check
```

## Details

The evaluation and reporting layer that consumes the artifacts produced by the capture pipeline. Performs clean-diff comparison (diffing before/after repository snapshots to detect unintended changes), Lighthouse audit evaluation (scoring audit failures, foreign requests, insight warnings with weighted severity), Lighthouse run orchestration (spawning Chrome, collecting reports, writing summaries), CSS-invasive scanning, shared-rules rendering, and the AsyncAPI channel message collection with recursive reference inlining (resolving #/components/schemas/... refs to self-contained JSON Schema for the contract generator). This group is the gate — it makes pass/fail decisions and produces the final reports.

### Clean-Diff Gate & Cross-Repo Consistency Check
The pass/fail gate that ensures no unintended repository mutations occurred during an audit run and that audit rules remain in sync across paired frontend/backend checkouts. It captures multi-view git snapshots (HEAD, refs, stash, status, index, content hashes), diffs them to surface added/removed lines outside the sanctioned run folder, and reports drift. It also verifies that the audit twin files (RULES.md, check-clean.ts) are byte-identical (modulo per-repo markers) between sibling repos, and collects ordered channel-to-message-type entries from the AsyncAPI document for downstream contract generation. This component is the tripwire — if it fires, the build fails.

**Related Classes/Methods**:

- `scripts.audit.check-clean.diffSnapshots`:137-150
- `scripts.pairing.audit-twin.compareAuditTwin`:48-61
- `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries`:154-171
- `scripts.pairing.paired-backend-path.resolveBackendDemoCommand`:120-125

**Source Files:**

- `scripts/audit/check-clean.ts`
  - `scripts.audit.check-clean.diffSnapshots` (L137-L150) - Class
  - `scripts.audit.check-clean.diffSnapshots.flatMap() callback` (L143-L150) - Function
  - `scripts.audit.check-clean.diffSnapshots.flatMap() callback.map() callback` (L148-L148) - Function
  - `scripts.audit.check-clean.diffSnapshots.flatMap() callback.filter() callback` (L149-L149) - Function
  - `scripts.audit.check-clean.main.changed` (L211-L217) - Class
  - `scripts.audit.check-clean.main.changed.roots.flatMap() callback` (L211-L217) - Function
  - `scripts.audit.check-clean.main.changed.roots.flatMap() callback.map() callback` (L216-L216) - Function
- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.shallow-candidates.projectFiles` (L231-L238) - Class
  - `scripts.audit.code-shape.scripts.shallow-candidates.projectFiles.filter() callback` (L235-L237) - Function
- `scripts/contracts/generate-asyncapi-types.ts`
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries` (L154-L171) - Class
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.filter() callback` (L160-L160) - Function
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.map() callback` (L161-L170) - Function
  - `scripts.contracts.generate-asyncapi-types.collectChannelMessageEntries.toSorted() callback` (L171-L171) - Function
- `scripts/contracts/shared-rules/render.ts`
  - `scripts.contracts.shared-rules.render.renderKeyed.keys` (L59-L59) - Class
  - `scripts.contracts.shared-rules.render.renderKeyed.keys.entries.map() callback` (L59-L59) - Function
- `scripts/pairing/audit-twin.ts`
  - `scripts.pairing.audit-twin.comparableText` (L35-L39) - Class
  - `scripts.pairing.audit-twin.comparableText.filter() callback` (L38-L38) - Function
  - `scripts.pairing.audit-twin.compareAuditTwin` (L48-L61) - Class
  - `scripts.pairing.audit-twin.compareAuditTwin.AUDIT_TWIN_FILES.flatMap() callback` (L52-L61) - Function
- `scripts/pairing/paired-backend-path.ts`
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand` (L94-L101) - Class
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand.command.replaceAll('{backend}') callback` (L98-L98) - Function
  - `scripts.pairing.paired-backend-path.resolveLiveResetCommand.replaceAll('{describeTo}') callback` (L99-L99) - Function
  - `scripts.pairing.paired-backend-path.resolveBackendDemoCommand` (L120-L125) - Class
  - `scripts.pairing.paired-backend-path.resolveBackendDemoCommand.command.replaceAll('{backend}') callback` (L123-L123) - Function

### Lighthouse Performance Gate & Report Orchestration
The Lighthouse audit evaluation engine that orchestrates end-to-end performance testing and produces the final pass/fail verdict with human-readable reports. It discovers test cases from module directories, launches a headless Chrome instance, collects multiple runs per case, then evaluates results through a layered scoring model: structural failures (HTTP status, login-page detection, foreign network requests), hard audit failures (weighted by majority-vote across runs, with exception handling and stale-exception detection), and soft warnings (CLS, timing regressions vs. baseline, benchmark drift). The renderSummary function produces the Markdown table consumed by CI step summaries and the report folder. This component owns the measure → evaluate → report flow.

**Related Classes/Methods**:

- `scripts.lighthouse.evaluate.auditFailures`:204-220
- `scripts.lighthouse.evaluate.foreignRequests`:165-173
- `scripts.lighthouse.run.writeReports`:78-90
- `scripts.lighthouse.summary.renderSummary`:32-51

**Source Files:**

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
- `scripts/pairing/spec-identity.ts`
  - `scripts.pairing.spec-identity.compareSharedFiles` (L211-L241) - Class
  - `scripts.pairing.spec-identity.compareSharedFiles.SHARED_FILES.map() callback` (L216-L241) - Function

### Static Scan & Contract Schema Inlining
The static-analysis and contract-rendering layer that performs source-level scans (CSS-invasive pattern detection via shallow-candidate generation, unused locale key detection via dictionary leaf-path analysis) and transforms AsyncAPI schema references into self-contained JSON Schema for the contract generator. It also loads the module manifest (tier tags, dependsOn edges) from module.yaml files to validate architectural invariants (tier parity, coupling rules), and formats audit-twin problems into actionable failure messages. This component is the lens — it inspects source artifacts and produces the normalized, self-contained data structures that downstream generators and gates consume.

**Related Classes/Methods**:

- `scripts.contracts.generate-asyncapi-types.inlineReferences`:181-193
- `scripts.audit.unused-locale-keys.scan.unusedPaths`:57-64
- `scripts.pairing.audit-twin.formatAuditTwinProblems`:70-79

**Source Files:**

- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts`
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scriptOf.lines` (L57-L57) - Class
  - `scripts.audit.code-shape.scripts.generate-shallow-candidates.scriptOf.lines.map() callback` (L57-L57) - Function
- `scripts/audit/code-shape/scripts/shallow-candidates.ts`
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
  - `scripts.contracts.generate-asyncapi-types.inlineReferences` (L181-L193) - Class
  - `scripts.contracts.generate-asyncapi-types.inlineReferences.schema.map() callback` (L182-L182) - Function
  - `scripts.contracts.generate-asyncapi-types.inlineReferences.map() callback` (L191-L191) - Function
  - `scripts.contracts.generate-asyncapi-types.renderPayloadSchemas.rows` (L210-L217) - Class
  - `scripts.contracts.generate-asyncapi-types.renderPayloadSchemas.rows.entries.map() callback` (L211-L216) - Function
- `scripts/module-manifest.ts`
  - `scripts.module-manifest.loadModuleManifest.folders` (L77-L80) - Class
  - `scripts.module-manifest.loadModuleManifest.folders.filter() callback` (L78-L78) - Function
  - `scripts.module-manifest.loadModuleManifest.folders.map() callback` (L79-L79) - Function
- `scripts/pairing/audit-twin.ts`
  - `scripts.pairing.audit-twin.AuditTwinProblem` (L22-L27) - Interface
  - `scripts.pairing.audit-twin.formatAuditTwinProblems` (L70-L79) - Class
  - `scripts.pairing.audit-twin.formatAuditTwinProblems.problems.map() callback` (L77-L77) - Function
