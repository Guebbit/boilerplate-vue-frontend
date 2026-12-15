---
source: scripts/lighthouse/chrome.ts
source_sha256: 77472339ad11d9ad59bdba5ee2102f2998130576f7cca152eefe49d79c0dc66f
context_sha256: 80be0c3d133739bc2c54efcc4e4752793c6342bf14d99b858965db6bc8d5a3a4
generated_at: 2026-12-14T09:42:55.827883+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/chrome.ts

## Purpose
Launches the Chrome instance used for Lighthouse audits with an "egress lock" so nothing leaves the machine during an audit. It combines `chrome-launcher`'s default flags with two extra flags that block all non-loopback hostnames and addresses, then attaches Puppeteer to the running browser.

## Key elements
- `LOOPBACK_HOSTS` — constant tuple `['localhost', '127.0.0.1', '[::1]']`: hosts a request may name and still count as local.
- `chromeFlags({ root })` — returns the Chrome flag list:
  - `--headless=new`.
  - `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1`: every hostname except loopback fails to resolve.
  - `--proxy-server=127.0.0.1:9`: everything else, including IP literals, goes to a closed port. Chrome bypasses the proxy for loopback by default.
  - When `root` is true, adds `--no-sandbox` and `--disable-dev-shm-usage`.
- `AuditBrowser` — interface with `port` (the DevTools port Lighthouse connects to), `browser` (the Puppeteer `Browser`) and `close()` (disconnects Puppeteer, then kills Chrome).
- `launchAuditBrowser()` — launches Chrome via `chrome-launcher` and passes `root` as `process.getuid?.() === 0`. It uses `CHROME_PATH` if set, otherwise `chrome-launcher`'s own search. It then calls `puppeteer.connect` against `http://127.0.0.1:<port>` with `defaultViewport: null`, and resolves to an `AuditBrowser`.

## Relationships
- `scripts/lighthouse/evaluate.ts` — the module header says the runner also checks the `network-requests` audit there, as a second layer of egress enforcement on top of these flags.
- `scripts/lighthouse/collect.ts` and `scripts/lighthouse/run.ts` — neighbors in the dependency graph. The file's content doesn't show how they use it. The `AuditBrowser` `port` and `browser` fields are the natural hand-off to Lighthouse.
- `tests/unit/scripts/lighthouse/chrome.spec.ts` — the unit test for this module.

## Notes
- The flags are one of two layers. Flags block egress at launch, and the `network-requests` audit verifies it afterwards.
- The code uses `connect`, not `launch`, because `puppeteer.launch` would start a second Chrome.
- `defaultViewport: null` leaves sizing to Lighthouse's own emulation.
- The root check exists because the CI container runs as root, and Chrome can't sandbox as root. The container's `/dev/shm` is also too small.
