/**
 * @module
 * The composition root's entry point: wires infrastructure (pinia, router, i18n, vuetify) to the
 * enabled modules' contributed data (response schemas, locale dictionaries), then boots the app
 * as one promise chain — remote-locale merge, mount, observability init, readiness signal — so
 * no step can race the one after it. The response-schema contract loads lazily, after mount,
 * instead of joining that chain.
 */
import { createApp, watch } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { i18n, loadBundledDictionary } from '@/i18n';
import {
    mergeRemoteLocales,
    registerLocaleOverrides,
    withLocaleOverrides
} from '@/infrastructure/locale-overrides.ts';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { queryClient } from '@/infrastructure/query-client.ts';

import App from './App.vue';
import router from '@/app/router';
import { handleUncaughtVueError } from '@/app/vue-error-handler.ts';
import { forgetQueriesOnViewerChange } from '@/app/forget-viewer-queries.ts';
import { loadFreshPageWhenNobody } from '@/app/router/fresh-page.ts';

/**
 * Global CSS
 * main.css must come first: it declares the @layer order for the whole app
 * (Vuetify layers, then Tailwind utilities). Fonts are self-hosted.
 */
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import '@/styles/main.css';
import vuetify from '@/ui/vuetify/index.ts';
import { logger } from '@/infrastructure/utils/logger.ts';
import { registerSessionCredential, useSessionStore } from '@/infrastructure/session.ts';
import { loadResponseSchemas } from '@/infrastructure/http/response-schema-lookup.ts';
import { shouldValidateResponses } from '@/infrastructure/http/validate.ts';
import { installHttpInterceptors } from '@/infrastructure/http/install.ts';
import { onLocaleLoadError, registerLocaleContributors } from '@/i18n';
import {
    collectModuleLocaleOverrides,
    collectModuleLocales,
    collectModuleAuditFlags,
    collectModuleAuditTargets,
    collectModuleEventTargets,
    collectModuleResponseSchemas,
    collectModuleSession,
    collectModuleSlots,
    runModuleSetups
} from '@/kernel/registry.ts';
import { registerAuditFlags } from '@/kernel/audit-flags.ts';
import { registerAuditTargets, registerEventTargets } from '@/kernel/record-routes.ts';
import { SLOTS_KEY } from '@/kernel/slots.ts';
import { enabledModules } from '@/modules.ts';

/*
 * Close the one loop the tier rule cannot express.
 *
 * `infrastructure` owns the i18n runtime; the dictionaries are domain knowledge.
 * `infrastructure` may not import `@/modules` — it is the bottom tier — so the composition root
 * hands the data down instead of letting the bottom reach up.
 *
 * At module scope, not inside `bootstrapApplication`: the first thing bootstrap does is fetch
 * `/locales`, and the router's locale guard loads a dictionary on the very first navigation. That
 * would otherwise run before the wiring was installed.
 *
 * The response-schema rows are handed down the same way, but NOT here — see the lazy load after
 * mount below.
 */
registerLocaleContributors(collectModuleLocales(enabledModules));
onLocaleLoadError((locale, error) => {
    logger.warn(`[locales] the bundled dictionary for ${locale} failed to load`, error);
});
// The runtime-override reads, declared by the module that owns them; none means bundled languages only.
registerLocaleOverrides(collectModuleLocaleOverrides(enabledModules));
// How a session is proved: declared by the module that owns the sign-in; none means a guest-only app.
registerSessionCredential(collectModuleSession(enabledModules));
/**
 * The axios interceptors (auth, etag, download, step-up) read the session store, so the http tier
 * cannot register them itself without a cycle: this is where they are wired, before any request.
 */
installHttpInterceptors();
// Which page an audit row's target and a parked event's record open: declared by the module that owns them.
registerAuditTargets(collectModuleAuditTargets(enabledModules));
// Which flags the audit log can filter and badge by: declared by the module that raises them.
registerAuditFlags(collectModuleAuditFlags(enabledModules));
registerEventTargets(collectModuleEventTargets(enabledModules));

/**
 * Whether this build carries the pseudo-locale `en-XA`: a development server, or an e2e build
 * (`VITE_I18N_PSEUDO=true`, set by `build:e2e` so the design capture can lay the app out in it).
 * Constant at build time: a production build folds it to `false`, which drops the dynamic import
 * below, and `pseudo-localization` with it, from the bundle.
 */
const HAS_PSEUDO_LOCALE = import.meta.env.DEV || import.meta.env.VITE_I18N_PSEUDO === 'true';

/**
 * Registers `en-XA` with a copy of the English dictionary as the app shows it (bundled text plus
 * the backend's overrides). Resolves at once in a build without the pseudo-locale, and never
 * rejects: a dev tool that fails to load must not stop the app booting.
 *
 * @returns A promise resolving once `en-XA` is registered, or at once.
 */
const registerPseudoLocale = (): Promise<void> =>
    HAS_PSEUDO_LOCALE
        ? Promise.all([
              import('@/i18n/pseudo.ts'),
              loadBundledDictionary('en').then((own) => withLocaleOverrides('en', own))
          ])
              .then(([{ installPseudoLocale }, english]) => installPseudoLocale(english))
              .then(() => undefined)
              .catch((error: unknown) => {
                  logger.error('[Bootstrap] The pseudo-locale failed to load:', error);
              })
        : Promise.resolve();

/**
 * Boots the Vue application: plugin registration, mount,
 * then observability init and readiness signalling.
 *
 * @returns A promise resolving once the app is mounted, the initial navigation
 *  has resolved and `globalThis._appReady` has been set for test runners.
 */
const bootstrapApp = () =>
    Promise.resolve()
        .then(() => {
            /*
             * Pinia is created and ACTIVATED before the fetch below, and installed on the app
             * further down — the same instance, so nothing is set up twice.
             *
             * `setActivePinia` rather than `app.use(pinia)` here because the app must not be
             * created yet: everything from `createApp` to `mount` stays one synchronous block, so
             * no test or user can catch the page half-built. What the activation buys is the
             * request interceptor, which reads the session store for the access token — before
             * it, the boot fetch throws `getActivePinia() was called but there was no active
             * Pinia` into a `.catch` that reports it as "the API offered no languages". Silent,
             * shipped, and indistinguishable from an unreachable backend.
             */
            const pinia = createPinia();
            setActivePinia(pinia);

            /*
             * Ask the API which languages it offers and add any this build does not bundle, so a
             * language that exists only in the API's database still appears in the switcher.
             *
             * Sequenced BEFORE the app exists, because mounting installs the router and starts
             * the first navigation, and the locale guard reads `supportedLanguages` there — a
             * language missing from that list is redirected away before it can be offered.
             *
             * Never rejects: with the API unreachable this is a no-op and the languages
             * discovered from `src/locales/` stand on their own, which is what keeps the app
             * usable offline.
             *
             * The pseudo-locale registers first, for the same reason: the guard sends a tag it
             * does not know to the default language.
             */
            return registerPseudoLocale()
                .then(() => mergeRemoteLocales())
                .then(() => pinia);
        })
        .then((pinia) => {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- createApp(App) is TypeScript-ESLint's own documented case: it cannot fully resolve a .vue SFC's component type
            const app = createApp(App)
                .use(pinia)
                .use(router)
                .use(i18n)
                .use(vuetify)
                /**
                 * Every store passes `queryClient` (src/infrastructure/query-client.ts)
                 * explicitly rather than relying on this injection — see that file's own
                 * docblock — so this is only for a future caller that reaches for
                 * `useQueryClient()` directly.
                 */
                .use(VueQueryPlugin, { queryClient });

            /**
             * Anything a component's render/setup/watcher throws with nothing downstream to
             * catch it lands here instead of a blank page — see vue-error-handler.ts.
             */
            app.config.errorHandler = handleUncaughtVueError;

            // Extension points: what every enabled module contributes to another module's slots.
            app.provide(SLOTS_KEY, collectModuleSlots(enabledModules));

            app.mount('#app');

            /*
             * `@api/schemas` (Zod + ~1,700 generated schemas, ~350 KB) is the
             * biggest single piece the entry chunk would carry, and only response VALIDATION needs
             * it — the generated client's request/response TYPES cost nothing at runtime. Kick
             * off its chunk here, after the first paint above, not before: this call is
             * deliberately not awaited, and never joins the boot chain.
             *
             * `validateResponseAgainstContract` fails open for a route with no schema mapped
             * yet, so the handful of calls the app makes before this resolves are simply
             * unvalidated for that window, exactly like an unmapped route always is.
             */
            if (shouldValidateResponses()) {
                void loadResponseSchemas(collectModuleResponseSchemas(enabledModules)).catch(
                    (error: unknown) => {
                        logger.error(
                            '[Bootstrap] Failed to load response-validation schemas:',
                            error
                        );
                    }
                );
            }

            /**
             * Each module's own boot work (the shop's settings: currency for every price label and
             * input; account's read of the public config); fire-and-forget, and never rejects.
             */
            runModuleSetups(enabledModules);

            /**
             * The next person starts empty: the query cache and the held `ETag`s go when the viewer
             * leaves or is replaced. Registered before the watch below, so it runs first.
             */
            forgetQueriesOnViewerChange(router);

            /** A session that ends, in any tab, ends its page too: the next person gets a fresh one. */
            loadFreshPageWhenNobody(router);

            /**
             * The language manifest differs per caller (staff also see draft languages), but the
             * boot read ran before any session existed. Re-read it whenever the session changes
             * (sign-in, restore, sign-out); `isAuth` flips on all three. Never rejects.
             */
            watch(
                () => useSessionStore().isAuth,
                // eslint-disable-next-line @typescript-eslint/no-floating-promises -- mergeRemoteLocales never rejects (an unreachable API keeps the bundled languages)
                () => void mergeRemoteLocales()
            );

            /**
             * Grafana Faro (crash reports, tracing, web-vitals) and Umami (product analytics) both
             * load only if this visitor already said yes (the guest cookie); Umami also loads when
             * the build opts out of consent. A signed-in account's own answer arrives when the
             * account is read. Umami's pageview is tracked by the script itself.
             */
            useAnalyticsConsentStore().syncTracker();

            return router.isReady().then(() => {
                /**
                 * Signal to Cypress (or any test runner) that the app is fully ready: Vue is
                 * mounted and the initial navigation has resolved.
                 */
                (globalThis as typeof globalThis & { _appReady?: boolean })._appReady = true;
            });
        });

void bootstrapApp().catch((error) => {
    logger.error('[Bootstrap] Fatal error during application initialization:', error);
    /**
     * Boot failed before the app mounted, so the splash from `index.html` is still on screen and
     * would spin for good. Swap it for a way out. English only, like the `<noscript>` text: no
     * dictionary is guaranteed to have loaded. DOM APIs, never `innerHTML`.
     */
    const splash = document.querySelector('.app-splash');
    if (!splash) return;
    const reload = document.createElement('a');
    reload.href = location.href;
    reload.textContent = 'Reload the page';
    const message = document.createElement('p');
    message.className = 'app-boot-failure';
    message.setAttribute('role', 'alert');
    message.append('The app could not start. ', reload);
    splash.replaceWith(message);
});
