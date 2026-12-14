---
source: scripts/lighthouse/chrome.ts
source_sha256: 77472339ad11d9ad59bdba5ee2102f2998130576f7cca152eefe49d79c0dc66f
context_sha256: 80be0c3d133739bc2c54efcc4e4752793c6342bf14d99b858965db6bc8d5a3a4
generated_at: 2026-12-14T07:54:58.633237+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/chrome.ts

## Purpose
Launches the Chrome instance used for Lighthouse audits with an "egress lock": nothing may leave the machine during an audit. It combines `chrome-launcher`'s default flags (no background networking, component updates, sync, or phishing checks) with extra flags that refuse non-loopback hostnames and addresses, then attaches Puppeteer to the running browser.

## Key elements
- `LOOPBACK_HOSTS` – `['localhost', '127.0.0.1', '[::1]']`, the hosts a request may name and still count as local.
- `chromeFlags({ root })` – builds the Chrome flag list:
  - `--headless=new`.
  - `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1`, so any non-loopback hostname fails to resolve.
  - `--proxy-server=127.0.0.1:9`, so everything else (IP literals included) goes to a closed port.
  - When `root` is true, also `--no-sandbox` and `--disable-dev-shm-usage`.
- `AuditBrowser` – interface with `port` (the DevTools port Lighthouse connects to), `browser` (the Puppeteer `Browser`), and `close()` (disconnects Puppeteer, then kills Chrome).
- `launchAuditBrowser()` – launches Chrome through `chrome-launcher` (`CHROME_PATH`, else its own search). It passes `root: process.getuid?.() === 0`, then attaches via `puppeteer.connect` to `http://127.0.0.1:<port>` with `defaultViewport: null`. It resolves to an `AuditBrowser`.

## Relationships
- The module header says the runner also checks the `network-requests` audit in `evaluate.ts`, as a second layer on top of these flags.
- `collect.ts` and `run.ts` are graph neighbors of this file. `launchAuditBrowser`'s `port` and `browser` are the handles they would use to run Lighthouse. The file itself does not show how they call it.
- `tests/unit/scripts/lighthouse/chrome.spec.ts` is the unit test file for this module.

## Notes
- Puppeteer uses `connect`, not `launch`, because `launch` would start a second Chrome.
- `defaultViewport: null` leaves viewport sizing to Lighthouse's own emulation.
- Chrome refuses to sandbox as root (the CI container runs as root), and a container's `/dev/shm` is too small, hence the root-only flags.
- Chrome bypasses the proxy for loopback by default, which is why the closed-port proxy blocks only non-local traffic.
