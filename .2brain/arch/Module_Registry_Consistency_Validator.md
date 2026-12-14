---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Module_Registry_Consistency_Validator
---

```mermaid
graph LR
    Module_Manifest_Loader_Registry_Renderer["Module Manifest Loader & Registry Renderer"]
    Contract_Surface_Code_Generators["Contract Surface Code Generators"]
    Spec_Header_Validator_Consistency_Gate["Spec-Header Validator & Consistency Gate"]
    Module_Manifest_Loader_Registry_Renderer -- "Scopes code generation to the active module set" --> Contract_Surface_Code_Generators
    Module_Manifest_Loader_Registry_Renderer -- "Provides the known-module vocabulary for header validation" --> Spec_Header_Validator_Consistency_Gate
    Contract_Surface_Code_Generators -- "Generated artifacts are the subject of the mutation-testing quality ratchet" --> Spec_Header_Validator_Consistency_Gate
```

## Details

The module-level consistency layer that keeps the generated contract surface aligned with the declared module set. It comprises the module-manifest loader that reads module.yaml folders, the module-registry renderer that produces src/modules.generated.ts, the spec-header validator that scans e2e specs for requires-module headers, the error-code generator that emits ERROR_CODES constants, the upload-types generator that extracts accepted media-type lists, and the permission-vocabulary renderer. This group serves as the consistency gate ensuring that the contract-referenced modules, registry imports, and spec headers all agree.

### Module Manifest Loader & Registry Renderer
This sub-component is the source of truth for the module set. loadModuleManifest walks src/modules/, parses each module.yaml, validates tier tags (exactly one of empty | core | poc-shop), collects dependsOn edges, and accumulates human-readable problems. assertAcyclicModuleEdges then rejects any cycle in the dependency graph. Downstream, renderModuleRegistry converts the validated folder list into the text of src/modules.generated.ts (import statements + enabledModules array), and moduleRegistryFor composes the two steps for a given src/modules root. The mutation-testing helpers (baseline.ts, overlay.ts) and the demo backend boot (run-backend.ts) consume the manifest to scope their file overlays and test runs to the active module set.

**Related Classes/Methods**:

- `scripts.module-manifest.loadModuleManifest`:75-118
- `scripts.module-registry.renderModuleRegistry`:23-46
- `scripts.module-registry.moduleRegistryFor`:53-58

**Source Files:**

- `scripts/demo/run-backend.ts`
  - `scripts.demo.run-backend.boot` (L41-L98) - Class
  - `scripts.demo.run-backend.boot.process.on() callback` (L89-L91) - Function
  - `scripts.demo.run-backend.boot.child.on('close') callback` (L93-L97) - Function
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
  - `scripts.mutation.baseline.formatUnrecorded.lines` (L227-L227) - Class
  - `scripts.mutation.baseline.formatUnrecorded.lines.unrecorded.map() callback` (L227-L227) - Function
- `scripts/mutation/overlay.ts`
  - `scripts.mutation.overlay.files` (L80-L96) - Class
  - `scripts.mutation.overlay.files.map() callback` (L83-L83) - Function

### Contract Surface Code Generators
This sub-component is the contract-to-code transformation layer. It reads the OpenAPI and AsyncAPI documents (the external contract inputs) and emits the TypeScript artifacts the app imports at build time: ERROR_CODES constants (from OpenAPI response codes), accepted media-type lists for upload endpoints (from consumes/requestBody schemas), SSE channel/message type declarations (from AsyncAPI channel + message definitions), the route table (from OpenAPI path items), and the permission-vocabulary constants (from shared rules YAML). Each generator is a pure function from document to string, composed through the shared render.ts helper. rules.ts and browser-storage.ts provide the shared-rule parsing and storage-key conventions that multiple generators depend on. The output is deterministic: the same contract document always yields the same generated file, making the contract the single source of truth for the frontend's API surface.

**Related Classes/Methods**:

- `scripts.contracts.generate-asyncapi-types.channelNamespaceBlocks`:409-411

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

### Spec-Header Validator & Consistency Gate
This sub-component is the consistency gate that closes the loop between the declared module set and every artifact that references it. headerProblems scans every .ts file under tests/e2e/specs/, extracts the // requires-module: header, and fails if a journey spec lacks a header or if a header names a module that does not exist in the manifest. design-policy.ts validates that theme color names declared in the design system are coherent (no orphaned declarations). The mutation-testing orchestrator (run-tests.ts → strykerArguments) and baseline comparator (baseline.ts → scoresFromReport, formatRegressions) ensure that the mutation-testing kill-rate has not regressed after a module change, tying the consistency check to test-quality guarantees. Together these checks ensure that the contract-referenced modules, registry imports, spec headers, and design-policy declarations all agree — the adding a module is a folder, removing one is rm -rf invariant holds end-to-end.

**Related Classes/Methods**:

- `scripts.spec-headers.headerProblems`:66-79
- `scripts.spec-headers.requiredModules`:27-35
- `scripts.mutation.run-tests.strykerArguments`:132-138

**Source Files:**

- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames.declaredOn` (L47-L47) - Class
  - `scripts.design-policy.themeColorNames.declaredOn.filter() callback` (L47-L47) - Function
- `scripts/module-registry.ts`
  - `scripts.module-registry.renderModuleRegistry.identifiers.names.map() callback` (L25-L26) - Function
  - `scripts.module-registry.renderModuleRegistry.identifiers` (L25-L27) - Class
  - `scripts.module-registry.renderModuleRegistry.identifiers.names.map() callback.name.replaceAll() callback` (L26-L26) - Function
  - `scripts.module-registry.renderModuleRegistry.identifiers.map() callback` (L43-L43) - Function
- `scripts/mutation/baseline.ts`
  - `scripts.mutation.baseline.scoresFromReport.killed` (L111-L111) - Class
  - `scripts.mutation.baseline.scoresFromReport.killed.scored.filter() callback` (L111-L111) - Function
  - `scripts.mutation.baseline.formatRegressions.regressed` (L240-L240) - Class
  - `scripts.mutation.baseline.formatRegressions.regressed.comparisons.filter() callback` (L240-L240) - Function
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
