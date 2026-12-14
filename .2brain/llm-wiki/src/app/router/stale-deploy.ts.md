---
source: src/app/router/stale-deploy.ts
source_sha256: 15bef9c3e160f7502a9ba6b0e3f65e62dc78bd023717861663b4a59526bcd478
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:04:55.369621+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/stale-deploy.ts

## Purpose
Recovers from a stale deployed build: an open tab whose asset manifest was replaced by a newer deploy, so its next lazily-imported route chunk 404s. Vite reports this as a `vite:preloadError` event. The fix is to reload the page once. The retry is limited to once so that a build that is actually broken still reaches the error page instead of reloading forever.

## Key elements
- `PreloadErrorSource` (interface) — the minimal shape needed from the event target: a single `addEventListener('vite:preloadError', listener)`. It is deliberately simpler than `globalThis`'s DOM-typed `addEventListener` so test stubs are easy to write.
- `registerStaleDeployRecovery(target)` — listens for `vite:preloadError`. It calls `event.preventDefault()` to suppress Vite's default rethrow as an unhandled rejection, then sets a module-level `sawPreloadError` flag. Pass `globalThis` in production.
- `recoverFromStaleDeploy(fullPath, navigate, storage)` — reads and clears `sawPreloadError`. If the flag was set and the `sessionStorage` mark is absent, it sets the mark, calls `navigate(fullPath)` and returns `true`. Otherwise it returns `false`. In production `navigate` is `location.assign` and `storage` is `sessionStorage`.
- `clearStaleDeployMark(storage)` — removes the `sessionStorage` mark. It is called once a route has really loaded, which re-arms the one-shot retry.

## Relationships
This file has no graph neighbors. It is self-contained apart from a single import that supplies the storage key name (the `staleDeployReloaded` entry of `BROWSER_STORAGE_NAME`). Its comments describe callers in the router's error handling and route-load path, but those callers are not part of this file's dependency graph.

## Notes
- The retry guard lives in `sessionStorage`, not a module variable, because the reload resets module state while `sessionStorage` survives it.
- `sawPreloadError` is module-level because the browser event and the router error arrive at different times, with no shared caller to pass it through. It is cleared on every `recoverFromStaleDeploy` call, so a later non-preload router error is never treated as a stale deploy.
- The reload target is the failed navigation's `fullPath`, not the tab's current location.
- When `recoverFromStaleDeploy` returns `true`, the caller is expected to skip its generic error-page redirect.
- Clearing the mark after each successful route load means a tab left open across several deploys can recover each time.
- Dependencies (`navigate`, `storage`) are injected, which keeps the functions testable without a browser.
