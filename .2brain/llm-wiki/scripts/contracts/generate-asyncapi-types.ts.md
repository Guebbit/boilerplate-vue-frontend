---
source: scripts/contracts/generate-asyncapi-types.ts
source_sha256: 7543d5a0d9097c21e736dec2da7225fe27a981b29340012647666bd24caaa878
context_sha256: 5b37ca15d3adc7a396ba3cfad0afa5b87b4b17b5b33f1e1182abb20d5de0a1db
generated_at: 2026-12-14T09:29:37.882333+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-asyncapi-types.ts

## Purpose

A CLI script that reads the bundled root contract `asyncapi.yaml` and generates the TypeScript realtime contract types into the path given by the required `--out` argument. It is the frontend copy of a generator shared with the backend repo. This copy also emits an inlined-JSON-Schema map of SSE payloads, which the SSE client uses for runtime frame validation. The backend copy emits queue-payload Zod validators instead.

## Key elements

- **Input and output constants**: `ROOT` is the repo root, resolved via `import.meta.url` because the script runs as ESM. `INPUT` is `<root>/asyncapi.yaml`. `OUTPUT` comes from `requiredPath('out', ROOT)`.
- **Document types**: `AsyncApiChannel`, `AsyncApiMessage`, `JsonSchema` and `AsyncApiDocument` describe only the slices of AsyncAPI 3.0 that the script reads. `AsyncApiChannel` includes the `x-transport` extension, where `sse` marks a channel pushed over the SSE connection.
- **`toPascalCase` / `refToTypeName`**: sanitize names into PascalCase identifiers. They turn a `$ref` into the generated type name from the last path segment.
- **`resolveMessagePayloadType`**: returns the payload type name a message resolves to, or `'unknown'` if the message is undeclared or has no payload `$ref`. It uses `Object.hasOwn` to check declaration.
- **`collectChannelMessageEntries`**: builds sorted `{channelName, messageType}` entries for the channels a caller-supplied `select` predicate picks. It takes the first message of each channel and resolves it to its payload type.
- **`inlineReferences`**: recursively replaces `#/components/schemas/...` refs with their targets. An unknown ref becomes `{}`.
- **`renderPayloadSchemas`**: emits `Record<SseEventName, Record<string, unknown>>`, mapping each event name to its inlined payload schema. The record is typed loosely on purpose, because `as const` would make arrays `readonly` and JSON Schema consumers reject that.
- **`renderLiteralArray`**: emits a `readonly` `as const` string array.
- **`renderPayloadMap`**: emits an event-name to payload-type interface.
- **`toConstantKey`**: turns a channel name into a SCREAMING_SNAKE key with the namespace prefix stripped.
- **`renderChannelNamespace`**: renders a namespace's channel-name constant object and its union type. Namespaces are discovered from the contract, so a new prefix needs no script change.
- Imports `TypeScriptGenerator`, `typeScriptDefaultModelNameConstraints` and `OutputModel` from `@asyncapi/modelina`, and `parse` from `yaml`.
- The rest of the file is not shown.

## Relationships

- `scripts/cli.ts`: supplies `requiredPath`, which resolves the mandatory `--out` argument against the repo root.
- `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts` are graph neighbors. Nothing in the visible content shows how they interact with this file.

## Notes

- This copy has diverged from the backend's, so it is no longer byte-identical. Fixes to the shared parts, meaning the input format and the channel/message-naming logic, must be mirrored by hand in both repos.
- The backend generates from the whole contract and this repo from the public subset, so only the backend's output contains queue payloads.
- A schema carrying `x-openapi-schema: <Name>` was copied in from the REST contract. The header says it is imported from the REST models rather than redeclared, and that this marker alone decides.
- SSE channels are chosen by the declared `x-transport: sse`, never by the `observability.` name prefix.
- The `Object.hasOwn` guards are deliberate. `Record` index access looks always-present to TypeScript, so `no-unnecessary-condition` would reject a nullish check. A document may leave a referenced message undeclared.
- Usage: `tsx scripts/contracts/generate-asyncapi-types.ts --out <path>`. `--out` is required rather than defaulted, so each repo chooses its own output path. The header says this copy's caller points it next to the generated REST client.
