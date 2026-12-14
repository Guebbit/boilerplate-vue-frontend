---
source: scripts/contracts/generate-asyncapi-types.ts
source_sha256: 7543d5a0d9097c21e736dec2da7225fe27a981b29340012647666bd24caaa878
context_sha256: 9089c1cd4edb933817526af1a1c5068e3855322fd1e11099ef67d6d9ed3fa51e
generated_at: 2026-12-14T07:41:53.439280+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-asyncapi-types.ts

## Purpose
A `tsx` script that generates the TypeScript realtime contract types from the bundled `asyncapi.yaml` (the public subset of the contract in this repo). It emits payload interfaces, message aliases, per-namespace channel constants and unions, SSE event name/payload maps, and a map of each SSE payload's JSON Schema with every `$ref` inlined. The SSE client passes that map to Zod's `fromJSONSchema` to validate frames at runtime. It started as a byte-identical shared script with the backend repo's copy, but the two have diverged (see Notes).

## Key elements
- `OUTPUT` / `INPUT` / `ROOT`: `INPUT` is `asyncapi.yaml` at the repo root. `OUTPUT` comes from the required `--out` argument via `requiredPath('out', ROOT)`. `ROOT` is resolved from `import.meta.url`, since the script runs as ESM.
- `AsyncApiChannel`, `AsyncApiMessage`, `JsonSchema`, `AsyncApiDocument`: minimal local types for the parts of an AsyncAPI 3.0 document the script reads. `AsyncApiChannel` includes the `x-transport` vendor extension, where `sse` marks a channel pushed over EventSource.
- `toPascalCase` / `refToTypeName`: sanitize names and turn `#/components/...` refs into generated type names.
- `resolveMessagePayloadType`: returns the payload type name a message resolves to, or `'unknown'` if the message is undeclared or has no payload `$ref`. It uses `Object.hasOwn` for the lookup. The SSE payload map and the alias declarations both go through it, so neither can name a type the other dropped.
- `collectChannelMessageEntries`: builds sorted `{channelName, messageType}` entries for channels chosen by a predicate. Each channel's single message is resolved to its payload type.
- `inlineReferences`: recursively replaces `#/components/schemas/...` refs with their targets. An unknown ref becomes `{}`.
- `renderPayloadSchemas`: emits the `Record<SseEventName, Record<string, unknown>>` constant of inlined JSON Schemas, typed loosely on purpose.
- `renderLiteralArray`: emits a `readonly` `as const` string array.
- `renderPayloadMap`: emits an event-name to payload-type interface.
- `toConstantKey`: turns a channel name into a SCREAMING_SNAKE key with the namespace prefix stripped.
- `renderChannelNamespace`: renders one namespace's channel-name constant object plus its union type. Namespaces are discovered from the contract.
- Imports `TypeScriptGenerator`, `typeScriptDefaultModelNameConstraints` and `OutputModel` from `@asyncapi/modelina`, and `parse` from `yaml`, for the generation itself.

## Relationships
- `scripts/cli.ts`: supplies `requiredPath`, which parses the required `--out` argument into the absolute output path.
- `scripts/lighthouse/evaluate.ts`: no interaction is visible in this file.

## Notes
- This copy is no longer byte-identical to the backend's. It emits the inlined-JSON-Schema map for SSE frame validation. The backend copy emits queue-payload Zod validators instead. Fixes to the shared parts (input format, channel/message naming) must be mirrored by hand in both repos.
- `--out` has no default. The header comment says the caller here points it at the generated file next to the generated REST client.
- A schema carrying `x-openapi-schema: <Name>` was copied in by the bundler from the REST contract. It is imported from the REST models instead of being declared again, and only that marker decides.
- SSE channels are selected by the declared `x-transport: sse`, not by a name prefix like `observability.`.
- `resolveMessagePayloadType` checks `Object.hasOwn` rather than a nullish check on purpose. The `Record` type claims every key exists, so a nullish guard would trip `no-unnecessary-condition`, and an undeclared message name would otherwise throw a TypeError.
- Unused exports are harmless: tree-shaken at runtime and type-only here.
- Usage: `tsx scripts/contracts/generate-asyncapi-types.ts --out <path>`.
