<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'BrowserStorageTable'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The "Cookies and storage" section of the privacy page (`#cookies`): every cookie and storage key
 * the app leaves in the browser, one row each, rendered from `infrastructure/browser-storage.ts`.
 * It is real content generated from code, not placeholder text, so it stays when the operator
 * replaces the placeholder above it. The purpose and lifetime cells are translation keys, which
 * admins can override at runtime like any other text.
 *
 * Owns the shell's own rows. Every other row belongs to the module that sets it, and arrives as a
 * `<tbody>` through the `privacy-storage` slot, so a build without that module lists nothing of it.
 */
import { useI18n } from 'vue-i18n';
import { browserStorageFor, type BrowserStorageItem } from '@/infrastructure/browser-storage.ts';
import { isAnalyticsConsentEnabled } from '@/infrastructure/analytics-consent.ts';
import { readFaroConfig } from '@/infrastructure/observability/config.ts';
import { useSlot } from '@/kernel/slots.ts';
import BrowserStorageRow from '@/ui/molecules/BrowserStorageRow.vue';
import { vFocusableScroll } from '@/ui/directives/focusable-scroll';

/**
 * Translation function for the column labels and the section's own text.
 */
const { t } = useI18n();

/**
 * The ids the shell itself sets: theme, consent, tours, the stale-deploy reload guard and the two
 * tracker switches.
 */
const SHELL_ITEMS: ReadonlySet<BrowserStorageItem['id']> = new Set([
    'themePreference',
    'analyticsConsent',
    'toursSeen',
    'staleDeployReloaded',
    'umamiDisabled',
    'faroNavigation'
]);

/**
 * The shell's items this deployment can hold: an item tied to analytics or crash reports is left
 * out when the site configured neither, so the page never lists a cookie the site cannot set.
 */
const items: BrowserStorageItem[] = browserStorageFor({
    analytics: isAnalyticsConsentEnabled(),
    faro: readFaroConfig() !== undefined
}).filter((item) => SHELL_ITEMS.has(item.id));

/**
 * The rows the other modules contribute, one `<tbody>` each.
 */
const contributions = useSlot('privacy-storage');
</script>

<template>
    <section id="cookies" data-test="browser-storage" class="mt-6">
        <h2 class="mb-2 text-xl font-bold">{{ t('browser-storage.title') }}</h2>
        <p class="mb-4">{{ t('browser-storage.intro') }}</p>

        <div>
            <v-table v-focusable-scroll="t('browser-storage.title')" density="compact">
                <thead>
                    <tr>
                        <th scope="col">{{ t('browser-storage.columns.name') }}</th>
                        <th scope="col">{{ t('browser-storage.columns.kind') }}</th>
                        <th scope="col">{{ t('browser-storage.columns.setter') }}</th>
                        <th scope="col">{{ t('browser-storage.columns.party') }}</th>
                        <th scope="col">{{ t('browser-storage.columns.purpose') }}</th>
                        <th scope="col">{{ t('browser-storage.columns.lifetime') }}</th>
                        <th scope="col">{{ t('browser-storage.columns.necessity') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <BrowserStorageRow v-for="item in items" :key="item.id" :item="item" />
                </tbody>
                <component :is="rows" v-for="(rows, index) in contributions" :key="index" />
            </v-table>
        </div>
    </section>
</template>
