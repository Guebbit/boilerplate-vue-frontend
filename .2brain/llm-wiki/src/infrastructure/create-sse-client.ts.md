---
source: src/infrastructure/create-sse-client.ts
source_sha256: 2128c515644d2e40f94620c34500382b77929cc83c419f3fa71466ca92080aab
context_sha256: 96796b21dfb2efa9cbf76092c1647e1ea8b42903b13fd469d758a8928232b6ff
generated_at: 2026-12-14T09:55:58.983356+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/create-sse-client.ts

## Purpose
A thin wrapper around the browser's `EventSource`. It opens one SSE connection, registers a listener per typed event name, JSON-parses each frame, and drops frames that fail to parse. With contract validation on, it also drops frames that don't match the AsyncAPI payload schema declared for their event. It is the SSE counterpart of `orvalMutator`'s response validation and sits behind the same `VITE_VALIDATE_RESPONSES` flag. It also reopens the stream after the browser gives up on it.

## Key elements
- `createSseClient(url, eventNames, callbacks?)`: opens the connection with `withCredentials: true` so the auth cookie travels. It adds one listener per event name and returns an `SseClient`. `eventNames` and `callbacks` are generic over `TEventName`, which narrows what `onEvent` can receive.
- `SseClientCallbacks<TEventName>`: optional `onOpen`, `onError(Event)` and `onEvent(eventName, payload)`. `payload` is typed as `SseEventPayload<TName>`.
- `SseClient`: handle exposing `close()`. It sets a closed flag, clears any pending reopen timer and closes the current `EventSource`.
- `payloadSchemaFor` (internal): converts the generated JSON Schema (`SSE_EVENT_PAYLOAD_SCHEMAS[eventName]`) to a Zod schema with `zod.fromJSONSchema`. Results are cached per event name in a map, built on first use, so builds with validation off never pay for the conversion.
- `passesContract` (internal): returns `true` immediately when `shouldValidateResponses()` is false. Otherwise it runs `safeParse`. On a mismatch it logs `[contract] SSE frame ... ` via `logger.error` and returns `isReportOnly()`.
- `REOPEN_DELAYS_MS`: backoff of 1s, 2s, 4s, 8s, 16s, then 30s, where the last value repeats.

## Relationships
- Documented in `docs/reference/src-infrastructure.md`, the reference page for the infrastructure layer. That is its only graph neighbor.
- Its other imports (`@types`, the HTTP validation helpers, `logger` and `parseJsonSafe`) are not graph neighbors of this page.

## Notes
- **Reconnect behavior:** the browser reconnects itself after a dropped connection. After a refused one (e.g. 401, 429 or 503 on reconnect) it closes the source for good, with `readyState === 2`. Only then does the `error` handler call `scheduleReopen`, which opens a fresh `EventSource` after the next delay. A source still `CONNECTING` is left to the browser.
- The failure counter resets on the `open` event. `close()` clears the pending reopen timer, and nothing is reopened once `closed` is set.
- **Dev vs. production:** in dev, unit and e2e, a contract-mismatched frame is dropped. In production (`isReportOnly()`) it is only logged and still forwarded, so additive backend drift doesn't silence a stream. The e2e build opts out of report-only with `VITE_CONTRACT_THROW`.
- `parseJsonSafe` returns `undefined` on failure, so only `undefined` is treated as malformed. `null`, `0`, `false` and `""` are valid payloads and are forwarded.
- `onEvent` receives the payload cast to `SseEventPayload`. The cast is not checked at runtime unless validation is on.
- `onError` fires on every error event, including ones the browser retries itself.
