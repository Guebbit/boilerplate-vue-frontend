---
source: src/infrastructure/create-sse-client.ts
source_sha256: 2128c515644d2e40f94620c34500382b77929cc83c419f3fa71466ca92080aab
context_sha256: 96796b21dfb2efa9cbf76092c1647e1ea8b42903b13fd469d758a8928232b6ff
generated_at: 2026-12-24T23:29:52.393032+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/create-sse-client.ts

## Purpose
A thin wrapper around the browser's `EventSource`. It opens one SSE connection, registers a listener for each typed event name, and JSON-parses every frame. Frames that fail to parse are dropped. When contract validation is on, frames that don't match their AsyncAPI payload schema are also handled. The file also reopens the source after the browser closes it for good, for example after a 401, 429 or 503 on reconnect. Without this, the stream would stay dead until a page reload.

## Key elements
- **`createSseClient(url, eventNames, callbacks)`** is the main export. It opens the connection with `withCredentials: true` so the session cookie is sent. It returns an `SseClient`.
- **`SseClientCallbacks<TEventName>`** is the callback interface:
  - `onOpen` is called when the connection opens.
  - `onError` receives the browser's error `Event`.
  - `onEvent(eventName, payload)` is generic, so `payload` is typed as `SseEventPayload<TName>`.
- **`SseClient`** is the returned handle. It exposes only `close()`, which sets a closed flag, clears any pending reopen timer and closes the current `EventSource`.
- **`passesContract`** (internal) decides whether a parsed frame is forwarded:
  - With validation off (`shouldValidateResponses()` false), it always passes.
  - With validation on, it checks the payload against the event's Zod schema.
  - A mismatch is logged through `logger.error`. The frame is dropped, except when `isReportOnly()` is true (production), where it is still forwarded.
- **`payloadSchemaFor`** (internal) lazily builds and caches a Zod schema per event with `zod.fromJSONSchema(SSE_EVENT_PAYLOAD_SCHEMAS[eventName])`. Builds with validation off never pay for the conversion.
- **Reopen logic**:
  - `REOPEN_DELAYS_MS` is `[1000, 2000, 4000, 8000, 16000, 30000]`. The delay grows with consecutive failures and stays at 30 s.
  - `scheduleReopen` picks the next delay and calls `open` after it.
  - `failures` resets to 0 on an `open` event.

## Relationships
- `docs/reference/src-infrastructure.md` is the reference documentation for this infrastructure layer.
- Its validation helpers, logger, JSON parsing and generated SSE types come from other modules (`@/infrastructure/...` and `@types`) that are not part of this page's graph neighbors. It shares the `VITE_VALIDATE_RESPONSES` gate with `orvalMutator`'s REST response validation, and the file calls itself the "SSE twin" of that validation.

## Notes
- `parseJsonSafe` returns `undefined` on failure. Only `undefined` is treated as malformed, so `null`, `0`, `false` and `""` are valid payloads.
- A source in `CONNECTING` state is retried by the browser itself. The client reopens only when `readyState === 2` (CLOSED) and the client has not been closed by the caller.
- In production, report-only mode forwards mismatched frames. This is so additive backend drift doesn't silence the stream for deployed frontends, as with REST. The e2e build opts out of this with `VITE_CONTRACT_THROW`. In dev, unit and e2e builds, mismatched frames are dropped.
- The payload schemas are generated from the AsyncAPI contract by `npm run gen:asyncapi`.
- The `onEvent` payload is cast to `SseEventPayload`, because the type is only guaranteed by the schema check when validation is on.
- A reopen creates a fresh `EventSource` and re-registers every listener, so `eventSource` always points at the current source.
