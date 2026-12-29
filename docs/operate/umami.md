---
type: task
audience: [operator]
---

# Umami

The _why_. Every operational rule — the event taxonomy, the env vars, the code examples, the
architecture — lives in [Observability](./observability.md), and deliberately only there: this
page does not restate them, because a copy drifts.

## Why Umami is here

Umami is the **product analytics** layer in this boilerplate. It answers "are users doing what we
expect?" from a product perspective, not an infrastructure one — the complement to Faro, which
answers "is the app healthy?".

It was chosen because it is **self-hosted and open-source**: no external SaaS account, no vendor
holding the data, and no cookies by default. Cookieless is not consent-free, though: the tracker is JavaScript that
makes the browser send information, which EDPB Guidelines 2/2023 puts inside ePrivacy Art. 5(3).
So the tracker loads only after the visitor accepts the banner (see
[Consent](#consent)). The same reasoning picked every other piece of the
observability stack here — the whole thing runs locally under Docker/Podman.

## Event flow

```mermaid
flowchart LR
    Boot[App bootstrap] --> Gate{Visitor consented?}
    Gate -->|yes| Store["useObservabilityStore\nsetUmamiConsent(true)"]
    Gate -->|no| Off[umami.disabled set\nno tag injected]
    Store -.injects the tag.-> Umami[Umami tracker\noptional]
    Nav[Route change] -.automatic pageview.-> Umami
    API[API request] --> Backend[Backend handler] -->|"business events"| Umami
    Browse[Search] -.after consent.-> Umami
```

The shape is the point: this app _injects_ the tracker, and its one custom call, `trackBrowsing`,
goes straight to Umami after consent. Pageviews are the tracker's job rather than the router's,
and every other custom event arrives at the same Umami website from the other side of the API.

## Consent

Umami waits for the visitor, the same private-by-default rule as the backend's
`NODE_ANALYTICS_REQUIRE_CONSENT`.

| Moment                        | What happens                                                                                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Boot, no answer yet           | No tag injected; `localStorage['umami.disabled']` set; the banner shows                                                                                  |
| Guest accepts                 | `analyticsConsent` cookie = `granted`, tag injected, opt-out lifted                                                                                      |
| Guest declines / withdraws    | Cookie = `denied`, `umami.disabled` set, the tag (if loaded) goes silent; every request then carries `Analytics-Consent: false`                          |
| Footer "Privacy choices" link | Reopens the banner for any visitor, so withdrawing is as easy as agreeing (GDPR Art. 7(3))                                                               |
| Account never answered        | A browser no applies and nothing is asked. Otherwise the banner asks, saying the answer is for the account, on every device                              |
| Account no, browser still yes | The banner says so: "Say no here too" writes `denied` in this browser only, "Leave it" keeps the yes, and the banner says it again at the next page load |

The two account rows need an account module to read the account's answer. A build without one never
shows them, and neither does the admin key, which has no account.

The banner and the link show whenever Umami (`VITE_UMAMI_WEBSITE_ID`) or Faro (`VITE_FARO_URL`) is
configured; there is no separate flag. Faro follows the same answer
(`setFaroConsent`): it is not loaded, so no crash report is sent, until the visitor agrees, and the banner says so. The banner always names the usage statistics, also with Faro alone: the yes travels to the server, which may count (PostHog has no browser half). `VITE_UMAMI_REQUIRE_CONSENT=false` makes the tracker load for a visitor never asked, unless the visitor said no, for a deployer
with their own legal basis. That also makes the banner's promise untrue, so change its copy too.

The tag sends the page URL, the referrer without its query and fragment (under the browser's default referrer policy), screen size and language, and no account id: the
browser never calls `identify`, and a build without accounts has none to identify. The backend writes into the same Umami website and sends no account
id either, so a signed-in visitor is not identifiable through Umami. A deployer who picks PostHog
instead gets the account id as its `distinct_id` from the backend, and must add that to the banner
copy. This repo does not claim CNIL's audience-measurement exemption for the shipped Umami (it was ruled
out on v2.14; v3 still derives a session from the visitor's IP and browser and stores the city),
so consent is the basis, not an exemption.

The legal points on this page are [engineering notes](../understand/browser-storage.md#the-legal-points): a legal expert must
confirm them.

## Who sends which event

One rule: **browsing is sent by this app, business facts by the backend.**

The backend emits every business fact — a note published, say —
from the request that performed it, where the data is authoritative and where an extension cannot
block it, a closing tab cannot lose it and a console cannot forge it.

Browsing is the exception, because the response cache (Redis, and the browser's own for searches)
answers most reads without reaching the backend, so it would under-count. A note page opened
is the tag's own pageview of `/<lang>/notes/<id>`. A search made is sent by the page straight to
Umami (`trackBrowsing` on the consent store), and only after the visitor accepts: nothing is
queued from before that.

### Browser events

Core sends no named browser event of its own: the tag's pageview is the only browsing signal here. A module that tracks one lists it in this section.

Between the yes and the tag's load, an event waits in the observability store's small queue. It is
sent when the script has loaded, and dropped if the script fails (a blocker, Umami down). The
backend's own names are not copied here; a name listed above must not reuse one of the backend's.
A fork adds its own with `trackBrowsing` and lists it here, after checking the backend cannot report
the same fact.

Its pageviews are written by the tag itself; its errors, web vitals and fetch spans go to
[Faro](./observability.md).

Emitting the same event from both sides would double-count it, and letting the frontend own the
canonical version would make the analytics depend on whether a tracker script loaded.

## External references

- [Umami tracker configuration](https://umami.is/docs/tracker-configuration)
- [Umami custom events](https://umami.is/docs/track-events)

## Related pages

- [Observability](./observability.md) — the complete reference
- [Request Flow](../understand/request-flow.md)
