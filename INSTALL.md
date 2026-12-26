# Install checklist

What this frontend needs from outside the code before it is yours: a domain, a certificate, a brand,
a legal review, a hands-on check. One line each; the linked page is the real guide. Nothing here
lists settings: `.env-example` is that list.

If you pair it with the Node backend, that repository has its own `INSTALL.md`.

## Required to run

- [ ] Where the API is, and the backend allowing this origin: [API and realtime](docs/operate/environment.md#api-and-realtime)
- [ ] TLS, HSTS and a Content-Security-Policy at the proxy in front: [TLS, HSTS and the CSP](docs/build/docker-and-podman.md#tls-hsts-and-the-csp)

## Make it yours

- [ ] Name, logo, favicons and the web manifest still say "Guebbit": [Branding](docs/operate/environment.md#branding)
- [ ] The licence holder, and the AGPL section 13 source offer (the app has no place to show the link): [License](README.md#license)
- [ ] The accepted licences include copyleft ones (GPL, AGPL, LGPL, MPL), so a project that ships them may have to offer its own code under compatible terms: check before choosing the project's licence.
- [ ] `robots.txt` and indexing: off by default; `VITE_ROBOTS_INDEX`, and `VITE_SITEMAP_URL` with a shop backend: [Robots](docs/operate/environment.md#robots-and-indexing)
- [ ] Replace `<LegalPlaceholder>` (the red LEGAL TEXT MISSING box and the Latin text) in `src/modules/site/views/PrivacyPage.vue`, and in the Terms page of the sign-in module you add, with your lawyer's text, in every language you serve, written in the template (not in locale keys: the admin dictionary can change those at runtime). Bump the Terms version your sign-in module keeps in the same deploy. The cookies-and-storage table is generated: add only what it cannot know (a third party you added)
- [ ] The operator's name, address, VAT number and trade register come from the backend's `NODE_LEGAL_*` variables (set once there; the backend boots without them). They show in the footer, on Terms, on Privacy and on the Legal notice page; until they are set there is no footer line and the Legal page opens with the red LEGAL TEXT MISSING box

## Features, each off until you act

- [ ] Error and performance reporting: [Grafana Faro](docs/operate/observability.md#grafana-faro)
- [ ] Analytics, and a legal review of the consent banner's wording: [Umami consent](docs/operate/umami.md#consent)
- [ ] A disclosure contact at `/.well-known/security.txt`: [security.txt](docs/operate/environment.md#security-txt)

## Once per new project

- [ ] GitHub settings: [After you clone](docs/build/run-locally.md#after-you-clone-the-github-settings)
- [ ] What the workflows lean on (Actions opening PRs, GHCR, the paired backend's repo and token): [Workflow settings](docs/build/run-locally.md#workflow-settings)
