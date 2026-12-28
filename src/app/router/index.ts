/**
 * @module
 * The app's router. Locale-prefixed routes, with every domain route contributed by enabled
 * modules through the kernel registry — this file names no domain. Guards restore the session,
 * enforce `meta.access` and sync the i18n locale; `afterEach` sets the tab title, the a11y
 * announcement and focus.
 */
import { isAnchorHash } from '@/infrastructure/utils/use-link-token.ts';
import { nextTick } from 'vue';
import { createRouter, createWebHistory, RouterView, START_LOCATION } from 'vue-router';
import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router';
import { localeChoice } from '@/app/guards/locale-choice';
import { tryRestoreAuth, enforceRouteAccess } from '@/app/guards/authentications.ts';
import { getDefaultLocale, translate } from '@/i18n';
import { oauthCallbackLocation } from '@/app/router/oauth-callback.ts';
import { readLocaleParameter, signInLocation } from '@/app/router/navigation.ts';
import { announceRouteChange, requestMainFocus, consumeMainFocus } from '@/app/router/announcer.ts';
import { waitForAnchor } from '@/app/router/anchor.ts';
import {
    registerStaleDeployRecovery,
    recoverFromStaleDeploy,
    clearStaleDeployMark
} from '@/app/router/stale-deploy.ts';
import { GENERIC_ERROR_KEY, isKnownErrorMessage } from '@/app/utils/error-messages.ts';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { countPageChange, pageOf } from '@/infrastructure/http/interceptors.ts';
import { useReauthPromptStore } from '@/infrastructure/http/reauth-prompt.ts';
import { logger } from '@/infrastructure/utils/logger.ts';

import { assertUniqueRoutes, collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { brandName } from '@/app/utils/branding.ts';

/*
 * Every domain route in the app arrives through this one call, and this file names no domain at
 * all — which is the whole point of the registry. Enabling or dropping a domain is its folder
 * and `npm run regenerate`; nothing here changes.
 *
 * A module reaching a sibling it has no coupling rule for is checked by `eslint.config.ts`'s
 * generated `moduleCouplingRules`, so a misconfigured coupling fails on `npm run lint` rather than
 * here. `collectModuleRoutes` itself refuses two modules sharing a name or path; the check
 * below widens that to the shell's own routes, right before the router is built from both.
 */
const moduleRoutes = collectModuleRoutes(enabledModules);

/**
 * The site's own routes under `/:locale` — Home and the Error shell —
 * named separately from `moduleRoutes` so {@link assertUniqueRoutes} can check both against each
 * other below, and shared with the router spec's "app + module" duplicate-route cases.
 */
const shellChildRoutes: RouteRecordRaw[] = [
    {
        path: '',
        name: 'Home',
        meta: { title: 'home-page.page-title' },
        component: () => import('@/app/views/Home.vue')
    },
    {
        path: 'error/:status/:message?',
        name: 'Error',
        /**
         * `customHero`: the title carries the HTTP-like status beside it, richer than a plain
         * translated key — `Error.vue` renders its own `PageHeader`. `centered`: a full-height
         * centered empty state, not the ordinary left-aligned page flow.
         */
        meta: { title: 'error-page.page-title', customHero: true, centered: true },
        component: () => import('@/app/views/Error.vue'),
        props: true
    }
];

/**
 * Runs at import time, before `createRouter` below: a module colliding with a sibling OR with one
 * of the shell's own names/paths must fail the build rather than silently losing a route.
 */
assertUniqueRoutes([...shellChildRoutes, ...moduleRoutes]);

/**
 * The name that follows every page title in the browser tab, and stands alone on a route that
 * declares none. An env value so a derived project renames the tab without touching the router.
 */
const appName = brandName();

/**
 * Whether the visitor asked the OS for less motion; read per call, since the setting can change.
 */
const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Redirects for an address written without its locale (`/notes`, `/notes/42`): each page's own
 * first segment, sent to the same address under the default locale. Without them `/:locale` reads
 * `notes` as a locale, finds it unsupported, and lands on Home with the path gone. Declared
 * ahead of `/:locale`, and only for segments the app really serves, so `/nonsense` is still read
 * as an unsupported locale.
 */
const localeLessRedirects = [
    ...new Set(
        [...shellChildRoutes, ...moduleRoutes]
            .map(({ path }) => path.split('/', 1)[0])
            .filter((segment) => segment !== '' && !segment.startsWith(':'))
    )
].map((segment): RouteRecordRaw => ({
    path: `/${segment}/:rest(.*)*`,
    redirect: (to) => `/${getDefaultLocale()}${to.fullPath}`
}));

/**
 * How far below the top of the viewport an anchor lands: the page's `scroll-padding-top`
 * (`main.css`), which is the app bar's room, plus a raised notice's while one stands under the
 * bar. Vue Router's `el` scroll ignores it, so a hash link would otherwise slide its target
 * under them.
 * https://router.vuejs.org/guide/advanced/scroll-behavior.html#scrolling-to-anchors
 *
 * @returns The padding in px, `0` when none is set.
 */
const anchorOffset = (): number =>
    Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

/**
 * The application's router: locale-prefixed routes, module-contributed routes merged in via
 * the kernel registry, plus the top-level 404/redirect shells the shell owns itself.
 */
const router = createRouter({
    /**
     * Vite's own BASE_URL, derived from `vite.config.ts`'s `base` — never `VITE_APP_BASE_URL`
     * directly, which vue-router would treat as a full origin, not a path.
     */
    history: createWebHistory(import.meta.env.BASE_URL),
    /**
     * Back/forward restore where the visitor was; a new page starts at the top, or at its anchor.
     *
     * A navigation that only changes the query — a list page re-searching — keeps its position:
     * jumping to the top on every filter change would throw the visitor off the control they just
     * used. Smooth only when the OS has not asked for reduced motion (WCAG 2.3.3).
     *
     * An anchor lands below the app bar, by the page's `scroll-padding-top`.
     *
     * @param to - Route being entered.
     * @param from - Route being left.
     * @param savedPosition - Where the visitor was, on a history navigation; `null` otherwise.
     * @returns The scroll target, or `false` to leave the viewport alone; a promise of either when
     *  the anchor's element is not in the page yet.
     */
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- vue-router 5.4 deprecates `scrollBehavior` for the experimental ScrollRestoration; follow-up: move to vue-router's ScrollRestoration API
    scrollBehavior: (to, from, savedPosition) => {
        const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
        if (savedPosition) return { ...savedPosition, behavior };
        // A promise is allowed: the target may be a lazy component that renders after the route does.
        if (isAnchorHash(to.hash))
            return waitForAnchor(to.hash).then((found) =>
                found ? { el: to.hash, top: anchorOffset(), behavior } : false
            );
        if (to.path === from.path) return false;
        return { top: 0, behavior };
    },
    routes: [
        {
            path: '/',
            redirect: () => ({
                name: 'Home',
                params: {
                    locale: getDefaultLocale()
                }
            })
        },
        /*
         * The backend's OAuth callback redirects here (`NODE_FRONTEND_URL` carries no locale
         * segment — it names an origin, not a page) — so this is the one entry point into the app
         * that has to exist outside `/:locale`, same reasoning as the `/` redirect above. `query`
         * is carried through so `?error=<code>` survives into `OAuthCallback.vue`, and `?locale=` picks
         * the language the visitor started the login in (`oauth-callback.ts`).
         */
        {
            path: '/oauth/callback',
            redirect: (to) => oauthCallbackLocation(to.query)
        },
        ...localeLessRedirects,

        {
            path: '/:locale',
            component: RouterView,
            children: [
                {
                    /**
                     * Empty path: matches `/:locale` exactly, adding nothing of its own — the
                     * nested-layout pattern vue-router itself documents. `LayoutDefault` becomes
                     * the actual rendered component for every real page, mounted once
                     * rather than by each view individually, with its OWN `<RouterView />` for
                     * whichever child below actually matched. Lazy, same as every route below it:
                     * it pulls in the nav, both banners and the dialog hosts, and an eager import
                     * here would put all of that in the entry chunk instead of a route chunk
                     * (the entry-chunk budget, `entry-chunk-budget.spec.ts`).
                     */
                    path: '',
                    component: () => import('@/app/layouts/LayoutDefault.vue'),
                    children: [
                        ...shellChildRoutes,
                        ...moduleRoutes,

                        {
                            path: ':catchAll(.*)',
                            redirect: (to) => ({
                                name: 'Error',
                                params: {
                                    locale: readLocaleParameter(to) ?? getDefaultLocale(),
                                    status: 404,
                                    message: 'error-page.not-found'
                                }
                            })
                        }
                    ]
                }
            ]
        },

        {
            path: '/:catchAll(.*)',
            redirect: () => ({
                name: 'Error',
                params: {
                    locale: getDefaultLocale(),
                    status: 404,
                    message: 'error-page.not-found'
                }
            })
        }
    ]
});

/**
 * Vite: registered once, at module load, so it is armed before the very first lazy route import
 * can fail. See `stale-deploy.ts` for why the actual reload happens in `onError` below instead.
 */
registerStaleDeployRecovery(globalThis);

/**
 * Global navigation error handler: reports the failure and redirects somewhere meaningful instead
 * of leaving the visitor on a dead route.
 *
 * @param error - Error thrown by a guard, a lazy component import or a data fetch. A numeric
 *  `status`, when present, drives the redirect.
 * @param to - Route the failed navigation was heading for. This, not `router.currentRoute`: the
 *  navigation aborted before being committed, so `currentRoute` still points at the page being
 *  left — which sent people back where they already were after logging in.
 * @returns The `router.push` promise for the chosen redirect.
 */
router.onError((error: Error, to: RouteLocationNormalized) => {
    /**
     * Report unhandled router errors to Grafana Faro (if initialised) so they
     * are visible in the error dashboard rather than silently swallowed.
     */
    // eslint-disable-next-line no-restricted-syntax -- an analytics/observability failure must never abort a navigation; the catch reports and lets the route proceed
    try {
        useObservabilityStore().captureException(error);
    } catch {
        // Store may not be initialised yet in edge cases — ignore.
    }

    /**
     * A stale chunk from a deploy that has since moved on: reload once, to the SAME target, and
     * stop here — an open tab should recover silently rather than show an error a fresh load
     * would not have hit at all.
     */
    if (recoverFromStaleDeploy(to.fullPath, (url) => location.assign(url), sessionStorage))
        return Promise.resolve();

    /**
     * The aborted target first, then the route being left, then the default. The second step
     * matters when the failure came from a route that carries no `:locale` param of its own.
     */
    const locale =
        readLocaleParameter(to) ??
        readLocaleParameter(router.currentRoute.value) ??
        getDefaultLocale();
    const status =
        typeof (error as { status?: unknown }).status === 'number'
            ? ((error as { status?: number }).status ?? 500)
            : undefined;

    // 401 is the one recoverable status: logging in fixes it, so keep where they were going.
    if (status === 401) return router.push(signInLocation(router, to.fullPath, locale));

    logger.debug('router', 'page error', error);

    /**
     * 403 gets its own copy because "you may not see this" is a different thing to tell someone
     * than whatever `error.message` holds. An absent or >=500 status collapses to a plain 500.
     */
    const isClientError = status !== undefined && status < 500;

    /**
     * Only a message THIS app's own dictionary owns reaches the page, the URL and Umami's
     * pageview — anything else (a caught fetch failure's text, a stale chunk's own URL) folds
     * into the generic key instead of leaking verbatim.
     */
    const message =
        status === 403
            ? 'navigation.error-forbidden'
            : error.message && isKnownErrorMessage(error.message)
              ? error.message
              : GENERIC_ERROR_KEY;

    return router.push({
        name: 'Error',
        params: {
            locale,
            status: isClientError ? status : 500,
            message
        }
    });
});

/**
 * A whole API key (`sk_`) or personal token (`pat_`): the prefix and 8 characters, which are its
 * public name (group 1), then `_` and the 43-character secret. No word boundary: text may be glued
 * before it. The same shape as `CREDENTIAL_SHAPE` in the backend's
 * `<paired-backend>/src/infrastructure/adapters/log-scrub.ts`.
 */
const WHOLE_KEY = /((?:sk|pat)_[\w-]{8})_[\w-]{43,}/g;

/**
 * Runs before every navigation: a whole key is cut out of the address, then optional debug
 * logging, a silent auth restore, and the route's own access requirement.
 *
 * The order is load-bearing. The cut comes before anything that copies the address (the log, the
 * sign-in's `?continue=`). `tryRestoreAuth` must settle first, so that `enforceRouteAccess`
 * reads a profile that has been restored rather than bouncing a legitimately authenticated
 * visitor who has just reloaded the page. Restoring once here — rather than inside each guard —
 * is also what stops every protected navigation refetching the profile.
 *
 * @param to - Route being entered.
 * @param from - Route being left.
 * @returns A navigation verdict: `undefined` to proceed, or the location to redirect to.
 */
router.beforeEach((to, from) => {
    // `to.path` keeps the link's own spelling (`sk%5F…`), so its unreserved characters are decoded
    // first: they mean the same either way (RFC 3986 § 2.3). Any other escape, `%2F` too, stays.
    const path = to.path.replaceAll(/%([\da-f]{2})/gi, (escape, hex: string) => {
        const character = String.fromCodePoint(Number.parseInt(hex, 16));

        return /[\w.~-]/.test(character) ? character : escape;
    });
    // Written anew from the parsed parts: `to.fullPath` keeps that spelling in the query too.
    const address = router.resolve({ path, query: to.query, hash: to.hash }).fullPath;
    const withoutKeys = address.replaceAll(WHOLE_KEY, '$1');
    // `replace` only when the browser already stands on the keyed address (a fragment typed, Back):
    // pushing over it would make Back return to the key for ever. A click or a page's own
    // `router.replace` keeps what it asked for, which `replace: false` would override.
    if (withoutKeys !== address) {
        if (router.options.history.location !== to.fullPath) return withoutKeys;
        // Without the route's name and params: from those the path is rebuilt, and a `%2F` is lost.
        const { path, query, hash } = router.resolve(withoutKeys);
        return { path, query, hash, replace: true };
    }

    logger.debug('router', `Navigating from ${from.path} to ${to.path}`);
    /**
     * Silently restore token + profile on every navigation so that public pages
     * (e.g. ProductsList) render the correct admin controls after a page reload.
     */
    return tryRestoreAuth().then(() => enforceRouteAccess(to, router));
});

/**
 * Registered as `beforeResolve`, not `beforeEach`: it must run after `enforceRouteAccess` has
 * decided whether the navigation proceeds at all, so a blocked visitor never pays for a dictionary
 * load that the `beforeEach` guard above is about to discard.
 */
router.beforeResolve(localeChoice);

/**
 * After every navigation: the tab title, the announcement, and where focus goes.
 *
 * Registered AFTER `localeChoice`, and that order is load-bearing: `translate` reads the active
 * dictionary, and the guard is what loads it. Resolved here, once, rather than in each view —
 * a view that forgot would leave the previous page's title in the tab (WCAG 2.4.2).
 *
 * Focus moves to `<v-main>` on a real page change only. The initial load already starts at the
 * top, and a navigation to an anchor must leave focus alone so the anchor wins; a query-only
 * change (a list re-searching) keeps focus on the control that caused it (WCAG 2.4.3).
 *
 * A failed navigation (aborted, canceled, or a duplicate of the current route) returns early:
 * `to` was never actually reached, so writing its title over the page the visitor is still on
 * would be wrong regardless of whether the two titles happen to match.
 *
 * A landed route other than `Error` also re-arms the stale-deploy retry: it proves this load is
 * healthy. The redirect to `Error` does not count, or a broken build would reload forever.
 *
 * @param to - Route that has just been entered.
 * @param from - Route that was left; `START_LOCATION` on the initial load.
 * @param failure - Set when the navigation did not actually land on `to`.
 */
router.afterEach((to, from, failure) => {
    if (failure) return;
    if (to.name !== 'Error') clearStaleDeployMark(sessionStorage);

    const title = to.meta.title ? translate(to.meta.title) : '';
    document.title = title ? `${title} — ${appName}` : appName;
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- announceRouteChange only awaits nextTick
    void announceRouteChange(title);

    /**
     * A page behind a sign-in, or the error page, must never be listed: the route table is the one
     * source, so a route with `meta.access` is kept out and a public one is not. Google renders the
     * page and honours a `noindex` added by script; it only misses one that script later removes,
     * and this never removes it from a page that has it.
     * https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
     */
    const robots = document.head.querySelector('meta[name="robots"]');
    if (to.meta.access !== undefined || to.name === 'Error') {
        const tag = robots ?? document.createElement('meta');
        tag.setAttribute('name', 'robots');
        tag.setAttribute('content', 'noindex');
        if (!robots) document.head.append(tag);
    } else robots?.remove();

    // A password question is answered on the page that asked it, or not at all (`step-up.ts`).
    if (from !== START_LOCATION && pageOf(to.path) !== pageOf(from.path)) {
        countPageChange();
        useReauthPromptStore().rejectStepUp(new Error('REAUTH_PAGE_CHANGED'));
    }

    const isPageChange = from !== START_LOCATION && to.path !== from.path && !isAnchorHash(to.hash);
    if (!isPageChange) return;

    /**
     * `LayoutDefault` mounts once for the whole session, not per view, so its own
     * `onMounted` cannot consume this — this is the SOLE place that does, on every page
     * change. The tick waits for the new page's own content to actually be in the DOM first.
     */
    requestMainFocus();
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick only rejects if its callback throws, and this one cannot
    void nextTick(consumeMainFocus);
});

/**
 * NOTE: pageviews are tracked automatically by the Umami tracker script
 * (it hooks SPA history changes), so there is no manual page_view event here.
 */

export default router;
