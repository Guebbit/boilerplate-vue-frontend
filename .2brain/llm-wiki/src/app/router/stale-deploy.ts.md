---
source: src/app/router/stale-deploy.ts
source_sha256: 15bef9c3e160f7502a9ba6b0e3f65e62dc78bd023717861663b4a59526bcd478
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:52:50.863823+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/stale-deploy.ts

## Purpose
Recovers from a stale deployed build: an open tab whose asset manifest was replaced by a newer deploy, so its next lazily-imported route chunk 404s. Vite reports this as a `vite:preloadError` event. The fix is to reload the page once. The retry is capped at one so a genuinely broken build still reaches the error page instead of reloading forever.

## Key elements
- `PreloadErrorSource` (interface): the minimal target shape needed, an `addEventListener('vite:preloadError', listener)` method. It is kept simpler than `globalThis`'s DOM-typed overload so tests can pass a plain object.
- `registerStaleDeployRecovery(target)`: listens for `vite:preloadError`. The listener calls `preventDefault()`, which suppresses Vite's default rethrow as an unhandled rejection. It then sets a module-level `sawPreloadError` flag. In production `target` is `globalThis`.
- `recoverFromStaleDeploy(fullPath, navigate, storage)`: reads and clears `sawPreloadError`. If the flag was set and the `sessionStorage` retry key is not already set, it sets the key to `'1'`, calls `navigate(fullPath)` and returns `true`. Otherwise it returns `false`. A `true` return tells the caller to skip the generic error-page redirect.
- `clearStaleDeployMark(storage)`: removes the storage key, re-arming the one-shot retry.

## Relationships
This file has no graph neighbors. Its doc comments describe a router error handler calling `recoverFromStaleDeploy` and a successful route load calling `clearStaleDeployMark`, but those callers are not part of the dependency graph.

## Notes
- The retry marker lives in `sessionStorage` rather than a module variable because a full page load resets module state but keeps `sessionStorage`.
- `sawPreloadError` is module-level state shared between the browser event and the router error handler, which have no common caller.
- The flag is cleared on every `recoverFromStaleDeploy` call, whether or not a reload happens.
- Reloading to `fullPath`, the failed navigation's target, sends the visitor where they were headed, not to the current URL.
- `clearStaleDeployMark` lets a tab left open across two deploys recover from both.
- `navigate` and `storage` are injected (`location.assign` and `sessionStorage` in production, stubs in tests).
