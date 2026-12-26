<script setup lang="ts">
/**
 * @module
 * The one page shell the router mounts once, for every route under `/:locale` — skip link,
 * health banner, nav, page hero, footer, confirmation dialog host, toast stack and loading
 * indicators, with `<RouterView />` in the middle for whichever page actually matched. Preloads
 * nothing domain-specific — see the note near the end of this block.
 *
 * Being mounted once, not per view, is what moved the focus handoff out of here: `onMounted`
 * would now fire only on the very first navigation, never again. `router/index.ts`'s `afterEach`
 * is the sole place that still runs it, on every page change.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import { useLocale } from 'vuetify';
import { localeDirections } from '@/i18n';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { STATIC_PAGES, staticPageRouteName } from '@/infrastructure/static-pages.ts';
import AppNavigation from '@/app/components/AppNavigation.vue';
import AppHealthBanner from '@/app/components/AppHealthBanner.vue';
import AppAnalyticsConsentBanner from '@/app/components/AppAnalyticsConsentBanner.vue';
import {
    isAnalyticsConsentEnabled,
    useAnalyticsConsentStore
} from '@/infrastructure/analytics-consent.ts';
import DialogHost from '@/ui/organisms/DialogHost.vue';
import AppTourHost from '@/app/tours/AppTourHost.vue';
import PageHeader from '@/ui/molecules/PageHeader.vue';
import { useCoreStore, useIsLoading, useNotificationsStore } from '@guebbit/vue-toolkit';
import { MAIN_CONTENT } from '@/app/router/announcer.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { useSlot } from '@/kernel/slots.ts';
import { linkIfRouted } from '@/kernel/route-link.ts';
import { hideFormNotice } from '@/ui/composables/use-form-notice.ts';
import { enforceRouteAccess } from '@/app/guards/authentications.ts';
import { collectModuleLoadingKeys } from '@/kernel/registry';
import { enabledModules } from '@/modules';

/**
 * The active route, read for `meta.title`/`meta.customHero`/`meta.centered` — the three things a
 * view declares on its route, since a layout has no slot or prop a view could fill.
 */
const route = useRoute();

/**
 * Translation function and the active locale, the latter watched below to keep Vuetify in sync.
 */
const { t, locale } = useI18n();

/**
 * The hero's own title, translated from the matched route's own `meta.title` — absent on the
 * redirect shells that never render a page, and on a route that opted out entirely
 * (see `customHero` below).
 */
const heroTitle = computed(() => (route.meta.title ? t(route.meta.title) : ''));

/**
 * Whether this route renders its own hero (a dynamic title, or richer markup) instead of the
 * generic one below — `RouteMeta.customHero`.
 */
const customHero = computed(() => route.meta.customHero === true);

/**
 * Whether this route's content column centers instead of the ordinary left-aligned flow —
 * `RouteMeta.centered`, `Error.vue`'s own case.
 */
const centered = computed(() => route.meta.centered === true);

/**
 * What a centered route's content column adds: the column fills most of the viewport and centers
 * its content. `dvh`, not `vh`, so the mobile URL bar does not push the content off-screen.
 */
// eslint-disable-next-line better-tailwindcss/no-restricted-classes -- a share of the viewport, not a scale step; used here only
const CENTERED_CLASSES = 'flex min-h-[60dvh] flex-col items-center justify-center text-center';

/**
 * The skip link, by hand: a bare `href` is a hash navigation to the router, which
 * does not move focus — and focus is the whole point of the link.
 */
const skipToContent = () =>
    document.querySelector<HTMLElement>(MAIN_CONTENT)?.focus({ preventScroll: false });

/**
 * Keep Vuetify's internal strings (data-table, pagination, aria-labels…)
 * in sync with the app locale.
 *
 * Explicitly `en` for a language Vuetify has no messages for — a locale the API added at runtime,
 * say. Vuetify does fall back on its own, but only per key and with a console warning for each,
 * and pointing `current` at a locale it does not know leaves its `aria-label`s half-resolved.
 * Saying so here keeps the fallback a decision rather than a side effect.
 */
const { current: vuetifyLocale, messages: vuetifyMessages, rtl: vuetifyRtl } = useLocale();

/**
 * Applies the fallback rule above whenever the app locale changes, and once immediately
 * on mount so the very first render is already in sync.
 *
 * Also tells Vuetify's own components (text alignment, icon mirroring, `VNavigationDrawer`'s
 * side…) which way the new locale reads. `<html dir>` alone only affects plain CSS; Vuetify reads
 * its OWN `rtl` map instead, and it is empty until this fills it in. `localeDirections` only has
 * an entry once the manifest has been fetched — a right-to-left language is `ltr` here until then,
 * same as {@link applyHtmlLocaleAttributes} in `@/i18n` already assumes.
 */
watch(
    locale,
    (newLocale) => {
        vuetifyLocale.value = newLocale in vuetifyMessages.value ? newLocale : 'en';
        vuetifyRtl.value = {
            ...vuetifyRtl.value,
            [newLocale]: localeDirections[newLocale] === 'rtl'
        };
    },
    { immediate: true } // run the callback once on mount, not just on future changes
);

/**
 * The router: the footer asks which prose pages it routes, and a dead session re-enters the
 * current route through it below.
 */
const router = useRouter();

/**
 * The site's prose pages, cross-linked from the footer so a `contentinfo` landmark exists on every
 * page. Same pages the modules and the shell declare, the names computed the same way; a page whose
 * module this build does not ship is left out.
 */
const legalLinks = STATIC_PAGES.flatMap((page) => {
    const location = linkIfRouted(router, staticPageRouteName(page));
    return location ? [{ page, to: routerLinkI18n(location) }] : [];
});

/**
 * Loading keys the full-page overlay answers to — the one thing allowed to block the whole
 * screen. No module sets `core` by default; one that must block the whole screen sets it by hand
 * with `setLoading('core', …)`. App bootstrap has its own, necessarily earlier, cover —
 * `index.html`'s static splash, shown before Vue (and this layout) exists at all to render an
 * overlay.
 */
const MAIN_LOADING_KEYS = ['core'];

/**
 * Loading keys the discreet corner indicator answers to — each enabled module's own `loadingKeys`
 * prefixes. A key nobody declares is deliberately invisible: opting in is what separates "the app
 * is doing something the visitor asked for" from "a request exists".
 */
const SIDE_LOADING_KEYS = collectModuleLoadingKeys(enabledModules);

/**
 * Reads `core`'s own manual flag — a hand-set one, so this stays on `useCoreStore` rather than
 * the shared `QueryClient` below.
 */
const { isLoading } = useCoreStore();

/**
 * Whether the app is still booting — the overlay's flag.
 */
const isMainLoading = computed(() => isLoading(MAIN_LOADING_KEYS));

/**
 * Whether a domain store is working — the corner indicator's flag. Every domain store's
 * `resourceKey` (`'cart'`, `'account-profile'`, …) lives on the app's one shared `QueryClient`,
 * so this reads that rather than `useCoreStore`'s dictionary, which no toolkit composable
 * writes to.
 */
const isSideLoading = useIsLoading(SIDE_LOADING_KEYS, queryClient);

/**
 * The indicator's own visibility. `useIsLoading` reads an empty prefix list as "every resource",
 * so a build whose modules declare no `loadingKeys` must not light it for all traffic.
 */
const showSideLoading = computed(
    () => SIDE_LOADING_KEYS.length > 0 && isSideLoading.value && !isMainLoading.value
);

/**
 * Whether the footer offers "Privacy choices" — only when Umami or Faro is configured, same as the banner.
 */
const analyticsConsentEnabled = isAnalyticsConsentEnabled();

/**
 * The guest consent store, whose `reopen()` the footer link calls.
 */
const analyticsConsent = useAnalyticsConsentStore();

/**
 * What modules contribute above the page hero (`account`'s verification and staff-enrollment banners).
 */
const appBanners = useSlot('app-banners');

/**
 * What modules contribute beside the dialog host (`account`'s step-up and idle-session dialogs).
 */
const appDialogs = useSlot('app-dialogs');

/**
 * What modules contribute under the footer links (`site`'s operator line).
 */
const appFooter = useSlot('app-footer');

/**
 * Reactive toast queue, rendered below as one `v-alert` per visible message.
 */
const { messages } = storeToRefs(useNotificationsStore());

/**
 * Dismisses a toast by id, wired to each alert's close button.
 */
const { hideMessage } = useNotificationsStore();

/**
 * The toast stack's box, measured, so the footer can reserve its height.
 * The stack is `fixed`: without room below the footer, a toast stands on the last links of a
 * page that has no more scroll left (WCAG 2.4.11, focus not obscured).
 */
const toastRegion = ref<HTMLElement>();

/**
 * Height of the toast stack in px; 0 while no toast shows.
 */
const toastHeight = ref(0);

/**
 * ResizeObserver: calls back whenever the observed box changes size.
 * https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver
 */
const toastObserver = new ResizeObserver(([entry]) => {
    toastHeight.value = entry.contentRect.height;
});

onMounted(() => {
    if (toastRegion.value) toastObserver.observe(toastRegion.value);
});

/**
 * Publishes the stack's height as `--toast-reserve`, the room to keep free for it: the page's scroll
 * stops above it (`scroll-padding-bottom` in `main.css`), the footer grows by it, and below `sm`
 * every dialog does too (`.dialog-content`). With the stack raised under the app bar, the scroll
 * also stops below it (`scroll-padding-top`); the room kept at the bottom is then unused.
 */
watch(toastHeight, (height) => {
    // No toast: drop the property, so the page is back to its default scroll-padding.
    if (height === 0) document.documentElement.style.removeProperty('--toast-reserve');
    else document.documentElement.style.setProperty('--toast-reserve', `calc(${height}px + 2rem)`);
});

/**
 * The "fix the errors" notice goes when any form is sent again (`capture`: before the form's own
 * handler, which raises a fresh one if it is still wrong) and when the page is left. `beforeEach`, not a
 * route watch: it runs before a language switch changes the notice's own words.
 */
const stopNoticeGuard = router.beforeEach(() => {
    hideFormNotice();
});

document.addEventListener('submit', hideFormNotice, { capture: true });

onBeforeUnmount(() => {
    toastObserver.disconnect();
    stopNoticeGuard();
    document.removeEventListener('submit', hideFormNotice, { capture: true });
});

/**
 * Coerces free-form message types into what `v-alert` accepts.
 *
 * @param type - Type carried by the notification, possibly unset or unknown.
 * @returns The matching alert type, or `'info'` as a neutral fallback.
 */
const normalizeAlertType = (type?: string): 'success' | 'info' | 'warning' | 'error' =>
    type === 'success' || type === 'warning' || type === 'error' ? type : 'info';

/**
 * The session store: who is signed in, read by the replacement watch below.
 */
const session = useSessionStore();

/**
 * The session store's own counter, bumped only when a session died on its own (a refresh the
 * server definitively refused) and never on an explicit logout.
 */
const { expiredSignal, abilitiesSignal } = storeToRefs(session);

/**
 * A session that died on its own: say so, then re-enter the current route. A forced `replace` to
 * the same address runs the route guard again, which sends a protected page to login with `?continue=` and
 * leaves a public one where it is, so the visitor is never left on a signed-in-looking page whose
 * every request fails.
 */
watch(expiredSignal, () => {
    useNotificationsStore().addMessage(t('session-expired.message'));
    /**
     * `force`: a navigation to the address already shown is otherwise dropped as a duplicate,
     * and the guard is exactly what has to run again.
     */
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
    void router.replace({ path: route.path, query: route.query, hash: route.hash, force: true });
});

/**
 * The rules were re-read under a live session (a 403, a token refresh): re-run the page on screen
 * through the same access check the router uses. If it is no longer allowed, turn back with the
 * notice the guard gives; if it is, nothing moves.
 */
watch(abilitiesSignal, () => {
    const verdict = enforceRouteAccess(router.currentRoute.value, router);
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
    if (verdict) void router.replace(verdict);
});

/**
 * Bumped when one person straightforwardly replaces another, and bound as the page's `key`: the
 * page remounts, so nothing the first person typed, or was shown once (a TOTP secret, an API key),
 * is still in a component when the second one is looking.
 */
const pageOwner = ref(0);

/**
 * True for one tick while a page the new person may not be on is taken off the screen.
 */
const pageLeft = ref(false);

/**
 * A question asked of the person who left is declined while its page is still there. Registered
 * before the remount watch below, so it runs first.
 */
useResetOnViewerChange(useDialogStore().declineAll);

/**
 * Leaves a page the person may no longer be on. Unmounted first: its leave guard would otherwise
 * ask the new person about values that are not theirs.
 *
 * @returns `true` when the page is being left.
 */
const leaveForbiddenPage = (): boolean => {
    const verdict = enforceRouteAccess(router.currentRoute.value, router);
    if (!verdict) return false;
    pageLeft.value = true;
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
    void nextTick()
        .then(() => router.replace(verdict))
        .finally(() => {
            pageLeft.value = false;
        });
    return true;
};

/**
 * One person replaced another with no sign-out in between (a sign-in in another tab): the page is
 * left if the new person may not be on it, else remounted, and focus goes back to the main region
 * if the removed page held it. A sign-out or a first sign-in is not a replacement.
 */
watch(
    () => session.viewer?.id,
    (current, previous) => {
        if (current === undefined || previous === undefined || leaveForbiddenPage()) return;
        pageOwner.value += 1;
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick never rejects
        void nextTick().then(() => {
            if (document.activeElement === document.body)
                document.querySelector<HTMLElement>(MAIN_CONTENT)?.focus();
        });
    }
);

/*
 * The layout preloads nothing.
 *
 * The session's `viewer` projection is loaded by `tryRestoreAuth` on the very first navigation,
 * before any component mounts, so the shell already has what it needs to render a name — and the
 * *editable* user record is fetched by the account module's own view, when someone actually opens
 * it. Fetching it here would cost a request on every page load for a signed-in visitor, and would
 * be the one reason for the app shell to know what a `User` is.
 */
</script>

<template>
    <v-app class="page-end">
        <!--
            Skip link (WCAG 2.4.1): the first focusable thing on every page, visible only while it
            has focus (utilities on the anchor, `z-skip-link` above everything). Lands on `<v-main>` below, which is focusable
            for exactly this reason.
        -->
        <a
            href="#main"
            data-test="skip-link"
            class="fixed inset-s-2 -top-20 z-skip-link rounded-lg bg-surface px-4 py-2 font-semibold text-on-surface focus-visible:top-2"
            @click.prevent="skipToContent"
            >{{ t('navigation.skip-to-content') }}</a
        >

        <AppHealthBanner />

        <!-- Rides every page too, same reasoning as the verification banner: a guest who never
             saw this outside checkout has never actually been asked. Renders nothing unless
             Umami is configured. -->
        <AppAnalyticsConsentBanner />

        <AppNavigation />

        <!--
            `tabindex="-1"` makes the main region focusable by script and the skip link without
            adding it to the tab order; the router moves focus here after every page change.
            An id here, not `data-main-content` fed by `$attrs`: this element no longer changes
            per view, so the CURRENT page's own id lives on ITS OWN root instead.
        -->
        <v-main tabindex="-1" data-main-content>
            <!--
                Rides every page on purpose: the checkout is too late to learn the address is
                unproved, and a staff menu that is missing for want of an authenticator app needs
                saying so on whatever page the person is on. Inside `<v-main>`, not beside the app
                bar: a plain alert is not part of Vuetify's layout, so up there it sat underneath
                the fixed bar, unseen and unclickable.
            -->
            <component :is="banner" v-for="(banner, index) in appBanners" :key="index" />

            <!-- Page hero: every view gets a consistent, accessible title area, unless its own
                 route opted out (`meta.customHero`) to render `ui/molecules/PageHeader.vue`
                 itself, further down in its own body. -->
            <PageHeader v-if="!customHero && heroTitle" :title="heroTitle" />

            <div class="mx-auto w-full max-w-7xl px-4 pb-12" :class="centered && CENTERED_CLASSES">
                <RouterView v-if="!pageLeft" :key="pageOwner" />
            </div>
        </v-main>

        <!--
            Minimal footer, so every page has a `contentinfo` landmark to jump to. The links are
            the prose pages listed in `static-pages.yaml` (those this build routes), plus what modules contribute under them; nothing else belongs here.
        -->
        <v-footer
            tag="footer"
            border="t"
            class="flex-none flex-col justify-center gap-2 py-4 text-sm"
            :style="toastHeight ? { paddingBottom: 'var(--toast-reserve)' } : undefined"
        >
            <nav
                class="flex flex-wrap justify-center gap-x-4"
                :aria-label="t('navigation.label-legal')"
            >
                <RouterLink
                    v-for="link in legalLinks"
                    :key="'footer-' + link.page"
                    class="inline-flex min-h-11 items-center text-link underline sm:min-h-0"
                    :to="link.to"
                >
                    {{ t(`static-pages.${link.page}.title`) }}
                </RouterLink>
                <!-- Reopens the consent banner, so a visitor can withdraw as easily as they agreed. -->
                <button
                    v-if="analyticsConsentEnabled"
                    type="button"
                    class="inline-flex min-h-11 cursor-pointer items-center border-0 bg-transparent p-0 text-link underline sm:min-h-0"
                    data-test="privacy-choices-link"
                    @click="analyticsConsent.reopen()"
                >
                    {{ t('analytics-consent.privacy-choices') }}
                </button>
            </nav>
            <!-- Whatever modules contribute: the operator line, on every page (e-Commerce Directive Art. 5). -->
            <component :is="line" v-for="(line, index) in appFooter" :key="index" />
        </v-footer>

        <!-- The one confirmation dialog, fed by `useDialogStore().confirm(...)` -->
        <DialogHost />

        <!-- The step-up prompt and the idle-session warning: whatever modules contribute. -->
        <component :is="dialog" v-for="(dialog, index) in appDialogs" :key="index" />
        <AppTourHost />

        <!--
            Toast stack. The wrapper is a named region, NOT a live region: each alert announces
            itself — `alert` for an error, which interrupts, `status` for the rest, which waits.
            A single `aria-live` wrapper would read every toast at the same urgency and, because a
            hidden node is still in the DOM, would announce nothing when one was shown again.
            `v-if` rather than `v-show` for the same reason: a re-shown alert has to be re-inserted
            to be re-announced.
        -->
        <div
            ref="toastRegion"
            class="toast-stack fixed right-4 flex w-toast flex-col gap-2"
            role="region"
            :aria-label="t('generic.notifications')"
        >
            <template v-for="alert in messages" :key="'alert-' + alert.id">
                <v-alert
                    v-if="alert.visible"
                    :role="alert.type === 'error' ? 'alert' : 'status'"
                    :type="normalizeAlertType(alert.type)"
                    closable
                    density="comfortable"
                    elevation="4"
                    class="bg-surface"
                    :text="alert.message"
                    @click:close="hideMessage(alert.id)"
                />
            </template>
        </div>

        <!-- Full-page loader (core bootstrapping) -->
        <v-overlay :model-value="isMainLoading" persistent class="flex items-center justify-center">
            <!--
                The label is required, not decorative: this renders role="progressbar", and a
                progressbar with no accessible name is announced as an unlabelled control. It is
                also the only thing on screen while the app boots, so without it a screen-reader
                user is told nothing at all is happening.
            -->
            <v-progress-circular
                indeterminate
                size="64"
                width="5"
                color="primary"
                :aria-label="t('generic.loading-state')"
            />
        </v-overlay>

        <!-- Discreet corner loader (background activity) -->
        <v-fade-transition>
            <div
                v-show="showSideLoading"
                class="fixed bottom-4 left-4 z-activity"
                role="status"
                data-test="activity-indicator"
                :aria-label="t('generic.loading-state')"
            >
                <!--
                    Labelled even though the wrapper above carries role="status" and the same
                    label: the wrapper names the live region, while this element is a separate
                    role="progressbar" node that needs its own name.
                -->
                <v-progress-circular
                    indeterminate
                    size="40"
                    width="4"
                    color="secondary"
                    :aria-label="t('generic.loading-state')"
                />
            </div>
        </v-fade-transition>
    </v-app>
</template>
