---
source: src/infrastructure/create-sse-client.ts
source_sha256: 2128c515644d2e40f94620c34500382b77929cc83c419f3fa71466ca92080aab
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:51:07.260061+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/create-sse-client.ts

## Purpose
A thin wrapper around the browser's `EventSource`. It opens one SSE connection and registers a listener per typed event name. It JSON-parses each frame and drops frames that fail to parse. When contract validation is on, it also drops frames that don't match the AsyncAPI payload schema declared for their event. It is the SSE counterpart of `orvalMutator`'s response validation and sits behind the same `VITE_VALIDATE_RESPONSES` flag. It also reopens the source after a refused reconnect, which the browser doesn't retry.

## Key elements
- **`createSseClient(url, eventNames, callbacks?)`**: the main export.
  - It opens an `EventSource` with `withCredentials: true`, so the session cookie is sent.
  - It registers one listener per event name.
  - It returns an `SseClient`.
- **`SseClient`**: handle with a single `close()` method. `close()` marks the client closed, clears any pending reopen timer and closes the current source.
- **`SseClientCallbacks<TEventName>`**: optional `onOpen`, `onError(Event)` and `onEvent(eventName, payload)`. `onEvent` is generic, so `payload` is typed as `SseEventPayload<TName>` for the subscribed event names.
- **`passesContract(eventName, payload)`** (internal): decides whether a parsed frame may be forwarded.
  - With validation off, it always returns `true`.
  - With validation on, it checks the payload against the event's Zod schema.
  - On a mismatch it logs an error via `logger.error`, then returns `isReportOnly()`.
- **`payloadSchemaFor(eventName)`** (internal): builds a Zod schema with `zod.fromJSONSchema(SSE_EVENT_PAYLOAD_SCHEMAS[eventName])` on first use and caches it in a `Map`. Builds with validation off never pay for the conversion.
- **`REOPEN_DELAYS_MS`**: reopen backoff of 1s, 2s, 4s, 8s, 16s, then 30s, which is held for later attempts.

## Relationships
The graph lists no neighbors, but the file imports from these modules:
- `@types`: `SSE_EVENT_PAYLOAD_SCHEMAS`, `SseEventName` and `SseEventPayload`. The schemas are generated from `asyncapi.yaml` via `npm run gen:asyncapi`.
- `@/infrastructure/http/validate.ts`: `shouldValidateResponses`, `isReportOnly` and `formatContractIssues`.
- `@/infrastructure/http/contract-mismatch-text.ts`: `CONTRACT_MISMATCH_TEXT`, used in the log message.
- `@/infrastructure/utils/logger.ts`: `logger`.
- `@/infrastructure/utils/safe-storage.ts`: `parseJsonSafe`.

## Notes
- **Parse failures:** `parseJsonSafe` returns `undefined` when parsing fails, and that is the signal to drop the frame. `null`, `0`, `false` and `""` are valid payloads and are forwarded.
- **Mismatch behavior:** in dev, unit and e2e builds a contract mismatch drops the frame. In production (`isReportOnly()`) it is logged but still forwarded, so additive backend drift doesn't silence the stream. The e2e build opts out of report-only with `VITE_CONTRACT_THROW`.
- **Reopen logic:**
  - The browser retries dropped connections on its own, but a refused reconnect (such as a 401, 429 or 503) leaves `readyState === 2` (closed) for good.
  - In that case the error handler schedules a new `open()` after the next delay.
  - The `failures` counter resets only when a source fires `open`.
  - Nothing is reopened once the caller has closed the client.
- **Error callback:** `onError` is called on every error event, including those the browser retries on its own.
