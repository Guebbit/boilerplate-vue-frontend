<script setup lang="ts">
/**
 * @module
 * The analytics-consent banner, pinned to the bottom edge, only when Umami or Faro is configured.
 * It asks while the choice is `unknown` or after the footer's "privacy choices" link reopens it;
 * else it may say that this browser still says yes while the account says no. It names usage
 * statistics always and crash reports when Faro is configured: one answer covers them all.
 * `useAnalyticsConsentStore` keeps the answer, which the http layer reads for `Analytics-Consent`.
 */
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { readFaroConfig } from '@/infrastructure/observability/config.ts';
import {
    useAnalyticsConsentStore,
    isAnalyticsConsentEnabled
} from '@/infrastructure/analytics-consent.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * The consent store — its `promptOpen` and `disagreementOpen` decide whether this banner shows, and
 * what it says. Read directly rather than through `storeToRefs`: the template's own reactive access
 * to a Pinia store's state is enough.
 */
const consent = useAnalyticsConsentStore();

/**
 * The two buttons' size: a finger's 44 px on a phone, `small` with a mouse.
 */
const buttonSize = useTouchFriendlySize();

/**
 * The banner's box, there only while it shows.
 */
const banner = ref<HTMLElement>();

/**
 * Publishes the banner's height as `--consent-reserve`, the room to keep free for it: the page's
 * scroll and its focus stop above it, the page gets longer by it and the phone drawer's list ends
 * above it (`main.css`), so nothing stays under it (WCAG 2.4.11).
 *
 * ResizeObserver: calls back whenever the observed box changes size.
 * https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver
 */
const bannerObserver = new ResizeObserver(([entry]) => {
    document.documentElement.style.setProperty(
        '--consent-reserve',
        `${entry.contentRect.height}px`
    );
});

/**
 * Gives the room back once the banner is gone.
 */
const releaseRoom = () => {
    bannerObserver.disconnect();
    document.documentElement.style.removeProperty('--consent-reserve');
};

watch(banner, (element) => {
    if (element) bannerObserver.observe(element);
    else releaseRoom();
});

onBeforeUnmount(releaseRoom);

/**
 * The box holding what the banner says.
 */
const text = ref<HTMLElement>();

/**
 * The line's id: the box that takes the focus points at it, so the sentence itself is read out.
 */
const lineId = useId();

/**
 * Whether the focus was in the banner when the question last closed, and has not been used since:
 * it ends when the line takes it, or as soon as the person focuses anything else.
 */
let heldFocus = false;

/**
 * Ends {@link heldFocus}, and stops waiting for the next focus.
 */
const forgetFocus = () => {
    heldFocus = false;
    document.removeEventListener('focusin', forgetFocus);
};

onBeforeUnmount(forgetFocus);

/**
 * A press that closes the question removes the pressed button, and a signed-in answer brings the
 * line only once it is saved. The focus, lost to `<body>` meanwhile, goes to the line, which is then
 * read out; one the person moved stays. A banner that appears by itself takes none. Runs before the
 * redraw, while the button still holds the focus.
 */
watch(
    [() => consent.promptOpen, () => consent.disagreementOpen],
    ([asking, disagrees], [wasAsking]) => {
        if (wasAsking && !asking) {
            heldFocus = banner.value?.contains(document.activeElement) ?? false;
            // focusin: fires on the document whenever any element takes the focus.
            // https://developer.mozilla.org/en-US/docs/Web/API/Element/focusin_event
            document.addEventListener('focusin', forgetFocus, { once: true });
        }
        if (asking || !disagrees || !heldFocus) return;
        forgetFocus();
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick only rejects if its callback throws, and this one cannot
        void nextTick(() => {
            if (document.activeElement === document.body) text.value?.focus();
        });
    }
);
</script>

<template>
    <!--
        Pinned to the bottom edge, not placed in the page flow: a `v-alert` in the flow slides
        under the fixed app bar, and the footer's "Privacy choices" link has to show the banner
        wherever on the page the visitor clicked it. The opaque wrapper keeps the tonal alert
        readable over whatever scrolls beneath.
    -->
    <div
        v-if="isAnalyticsConsentEnabled() && (consent.promptOpen || consent.disagreementOpen)"
        ref="banner"
        class="consent-banner bg-surface elevation-8 fixed inset-x-0 bottom-0 z-banner"
    >
        <v-alert
            type="info"
            variant="tonal"
            density="compact"
            tile
            role="region"
            :aria-label="t('analytics-consent.banner-label')"
            data-test="analytics-consent-banner"
        >
            <!-- Below `sm` the choices sit under the text, which scrolls past its height: the
                 banner never takes the whole phone, and both choices are always on screen. -->
            <div class="flex flex-col gap-3 sm:flex-row sm:items-start">
                <!-- `tabindex`: a box that scrolls must scroll from the keyboard too (WCAG 2.1.1). -->
                <div
                    ref="text"
                    class="max-h-consent overflow-y-auto sm:flex-1"
                    role="group"
                    tabindex="0"
                    :aria-label="t('analytics-consent.banner-label')"
                    :aria-describedby="consent.promptOpen ? undefined : lineId"
                    data-test="analytics-consent-text"
                >
                    <template v-if="consent.promptOpen">
                        {{ t('analytics-consent.message') }}
                        <!-- How far the answer reaches, said before it is given. -->
                        <template v-if="consent.accountRead">
                            {{ t('analytics-consent.account-scope') }}
                        </template>
                        <!-- Said whenever the banner asks: the yes also reaches the server, whose
                             own statistics this page cannot see. -->
                        {{ t('analytics-consent.usage') }}
                        <!-- Crash reports and performance timing follow the same consent: said only
                             when a receiver is configured, since otherwise there are none. -->
                        <template v-if="readFaroConfig() !== undefined">
                            {{ t('analytics-consent.crash-reports') }}
                        </template>
                    </template>
                    <span v-else :id="lineId">{{ t('analytics-consent.account-says-no') }}</span>
                </div>
                <!-- Both choices share one look and one width: a refusal that is visibly weaker than
                     the agreement is not a freely given consent (CNIL, EDPB cookie-banner taskforce).
                     The line's longer labels would be cut side by side on a phone: stacked there. -->
                <div
                    class="grid shrink-0 gap-2"
                    :class="consent.promptOpen ? 'grid-cols-2' : 'sm:grid-cols-2'"
                >
                    <template v-if="consent.promptOpen">
                        <v-btn
                            variant="tonal"
                            :size="buttonSize"
                            data-test="analytics-consent-decline"
                            @click="consent.deny()"
                        >
                            {{ t('analytics-consent.button-decline') }}
                        </v-btn>
                        <v-btn
                            variant="tonal"
                            :size="buttonSize"
                            data-test="analytics-consent-accept"
                            @click="consent.grant()"
                        >
                            {{ t('analytics-consent.button-accept') }}
                        </v-btn>
                    </template>
                    <template v-else>
                        <v-btn
                            variant="tonal"
                            :size="buttonSize"
                            data-test="analytics-consent-deny-browser"
                            @click="consent.denyBrowserToo()"
                        >
                            {{ t('analytics-consent.button-deny-browser') }}
                        </v-btn>
                        <v-btn
                            variant="tonal"
                            :size="buttonSize"
                            data-test="analytics-consent-leave-browser"
                            @click="consent.keepBrowserYes()"
                        >
                            {{ t('analytics-consent.button-leave-browser') }}
                        </v-btn>
                    </template>
                </div>
            </div>
        </v-alert>
    </div>
</template>
