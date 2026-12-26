<script setup lang="ts">
/**
 * @module
 * The guest analytics-consent banner, pinned to the bottom edge: shown while the choice is
 * `unknown`, or after the footer's "privacy choices" link reopens it, and only when Umami or Faro
 * is configured. It names usage statistics always and crash reports and page speed when Faro is
 * configured, because one answer covers them all. Accept/Decline both persist
 * through `useAnalyticsConsentStore`, which the http layer's `onRequest` interceptor reads to
 * decide whether an anonymous request carries `Analytics-Consent`.
 */
import { onBeforeUnmount, ref, watch } from 'vue';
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
 * The guest consent store — its `promptOpen` decides whether this banner shows at all. Read directly
 * rather than through `storeToRefs`: the template's own reactive access to a Pinia store's state
 * is enough, and this is the only property this component reads.
 */
const consent = useAnalyticsConsentStore();

/**
 * The two choices' size: a finger's 44 px on a phone, `small` with a mouse.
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
</script>

<template>
    <!--
        Pinned to the bottom edge, not placed in the page flow: a `v-alert` in the flow slides
        under the fixed app bar, and the footer's "Privacy choices" link has to show the banner
        wherever on the page the visitor clicked it. The opaque wrapper keeps the tonal alert
        readable over whatever scrolls beneath.
    -->
    <div
        v-if="isAnalyticsConsentEnabled() && consent.promptOpen"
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
                    class="max-h-consent overflow-y-auto sm:flex-1"
                    role="group"
                    tabindex="0"
                    :aria-label="t('analytics-consent.banner-label')"
                    data-test="analytics-consent-text"
                >
                    {{ t('analytics-consent.message') }}
                    <!-- Said whenever the banner shows: the yes also reaches the server, whose own
                         statistics this page cannot see. -->
                    {{ t('analytics-consent.usage') }}
                    <!-- Crash reports and performance timing follow the same consent: said only when
                         a receiver is configured, since otherwise there are none. -->
                    <template v-if="readFaroConfig() !== undefined">
                        {{ t('analytics-consent.crash-reports') }}
                    </template>
                </div>
                <!-- Both choices share one look and one width: a refusal that is visibly weaker than
                     the agreement is not a freely given consent (CNIL, EDPB cookie-banner taskforce). -->
                <div class="grid shrink-0 grid-cols-2 gap-2">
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
                </div>
            </div>
        </v-alert>
    </div>
</template>
