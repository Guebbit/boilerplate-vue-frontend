---
source: src/infrastructure/create-sse-client.ts
source_sha256: 2128c515644d2e40f94620c34500382b77929cc83c419f3fa71466ca92080aab
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:07:59.389928+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/create-sse-client.ts

## Purpose
A thin wrapper around the browser `EventSource`. It opens one SSE connection, registers a listener for each typed event name, JSON-parses each frame, and forwards the payload to a callback. When contract validation is on, it also checks each payload against the AsyncAPI schema for its event. It is the SSE counterpart to `orvalMutator`'s response validation and uses the same `VITE_VALIDATE_RESPONSES` switch. It also reopens the connection after the browser gives up on it.

## Key elements
- **`createSseClient(url, eventNames, callbacks?)`**: the main export.
  - It opens an `EventSource` with `withCredentials: true`, so the session cookie is sent.
  - It adds one listener per event name.
  - It returns an `SseClient`.
- **`SseClientCallbacks<TEventName>`**: optional `onOpen`, `onError(Event)` and `onEvent(eventName, payload)`. The generic narrows the payload type to `SseEventPayload<TName>`.
- **`SseClient`**: a handle with a single `close()` method. `close()` marks the client closed, clears any pending reopen timer and closes the current source.
- **`passesContract(eventName, payload)`** (internal): returns `true` immediately when `shouldValidateResponses()` is off. Otherwise it safe-parses the payload against the event's schema. On a mismatch it logs an error through `logger`, then returns `isReportOnly()`.
- **`payloadSchemaFor(eventName)`** (internal): builds a Zod schema with `zod.fromJSONSchema(SSE_EVENT_PAYLOAD_SCHEMAS[eventName])` the first time an event is seen, then caches it in a `Map`. A build with validation off never pays for the conversion.
- **`REOPEN_DELAYS_MS`**: reopen delays of 1s, 2s, 4s, 8s, 16s and 30s. The delay stays at 30s once it gets there.
- **`SOURCE_CLOSED`**: the constant `2`, the value of `EventSource.readyState` for a closed source.

## Relationships
This file has no graph neighbors. It imports `zod`, the `@types` module (`SSE_EVENT_PAYLOAD_SCHEMAS`, `SseEventName`, `SseEventPayload`) and a few shared infrastructure helpers (validation switches, the contract-mismatch text, a logger and a safe JSON parser), but none of these is tracked as a dependency-graph neighbor.

## Notes
- **Schema source.** The payload schemas in `SSE_EVENT_PAYLOAD_SCHEMAS` are generated from `asyncapi.yaml` by `npm run gen:asyncapi`.
- **Parse failure.** `parseJsonSafe` returns `undefined` when parsing fails, and that frame is dropped. `null`, `0`, `false` and `""` are valid payloads and are forwarded.
- **Mismatch handling.**
  - In dev, unit and e2e, a mismatching frame is dropped. The e2e build opts into this with `VITE_CONTRACT_THROW`.
  - In production (report-only mode) a mismatch is logged but the frame is still forwarded. This is so one additive backend field does not silence the stream for every deployed frontend.
- **Reopening.**
  - The browser retries a dropped connection by itself, but a refused reconnect (such as a 401, 429 or 503) leaves the source closed for good.
  - On an `error` event with `readyState === CLOSED` (and the client not closed by the caller), the client schedules a new source after the next delay.
  - The failure counter resets to 0 when an `open` event fires.
- **Callback timing.** `onError` is called for every error event, including those the browser retries by itself.
- **Type cast.** The payload is cast to `SseEventPayload` after validation. When validation is off, the type is not checked at runtime.
