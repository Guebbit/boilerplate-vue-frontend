---
source: src/infrastructure/create-sse-client.ts
generated_at: 2026-12-19T06:08:38.099133+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/create-sse-client.ts

## Purpose
A thin wrapper around the browser's `EventSource`. It opens one SSE connection, registers a listener for each typed event name, JSON-parses each frame, and drops frames that fail to parse. With contract validation on, it also drops frames that don't match the AsyncAPI payload schema declared for their event. It also reopens the connection when the browser closes it for good, which the browser doesn't recover from by itself.

## Key elements
- **`createSseClient(url, eventNames, callbacks?)`**: the main export.
  - It opens an `EventSource` with `withCredentials: true`, so the session cookie is sent.
  - It adds one listener per event name.
  - It returns an `SseClient`.
- **`SseClientCallbacks<TEventName>`**: optional `onOpen`, `onError(Event)` and `onEvent(eventName, payload)`. The payload type is narrowed per event name through `SseEventPayload<TName>`.
- **`SseClient`**: a handle with a single `close()` method. It marks the client closed, clears any pending reopen timer and closes the current source.
- **`payloadSchemaFor`** (internal): builds a Zod schema from `SSE_EVENT_PAYLOAD_SCHEMAS[eventName]` with `zod.fromJSONSchema`. It builds lazily on first use and caches in a `Map`, so builds with validation off never pay for the conversion.
- **`passesContract`** (internal): decides whether a parsed frame is forwarded.
  - It returns `true` when `shouldValidateResponses()` is off.
  - It returns `true` when the frame matches its schema.
  - On a mismatch it logs an error using `formatContractIssues` and `CONTRACT_MISMATCH_TEXT`, then returns `isReportOnly()`.
- **`REOPEN_DELAYS_MS`**: the backoff schedule of 1s, 2s, 4s, 8s, 16s and then 30s, which repeats at the last value.

## Relationships
The dependency graph lists no neighbors for this file. The file imports the following modules, and none of them are graph neighbors:
- `@types`: the file imports `SSE_EVENT_PAYLOAD_SCHEMAS` and the `SseEventName` and `SseEventPayload` types from it. The schemas come from the AsyncAPI contract through `npm run gen:asyncapi`.
- `@/infrastructure/http/validate.ts`: the file imports `shouldValidateResponses`, `isReportOnly` and `formatContractIssues` from it. It uses the same `VITE_VALIDATE_RESPONSES` gate as `orvalMutator`'s REST response validation.
- `@/infrastructure/http/contract-mismatch-text.ts`: the file imports the shared mismatch wording for log messages from it.
- `@/infrastructure/utils/logger.ts`: the file uses its `logger` for contract-mismatch errors.
- `@/infrastructure/utils/safe-storage.ts`: the file uses its `parseJsonSafe` to parse each frame's `data`.

## Notes
- **Parse failure signal:** `parseJsonSafe` returns `undefined` on a parse failure, and that frame is dropped. `null`, `0`, `false` and `""` are valid payloads and are forwarded.
- **Mismatch handling:** in dev, unit and e2e, a mismatching frame is dropped. In production (`isReportOnly()`) it is logged but still forwarded, so additive backend drift doesn't silence the stream. The e2e build opts out of report-only with `VITE_CONTRACT_THROW`.
- **Reconnect logic:**
  - The browser retries a dropped connection while `readyState` is `CONNECTING`.
  - Once `readyState` is `CLOSED` (2), for example after a 401, 429 or 503 on reconnect, the client schedules a new source via `scheduleReopen`.
  - The failure counter resets to 0 on a successful `open` event.
  - `onError` fires on every error event, before any reopen is scheduled.
- **Unvalidated cast:** the payload is cast to `SseEventPayload` after parsing. It is only checked against the schema when validation is on.
- **Type quirk:** the event name is copied to a plain `string` before it goes into the log template. A contract with no SSE events makes the name type `never`, which a template literal refuses.
