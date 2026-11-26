<script setup lang="ts">
/**
 * @module
 * The cookies-and-storage rows this module owns: what keeps a visitor signed in (`session`,
 * `isAuth`, `rememberMe`, the device marker) and the OAuth hand-off keys. Contributed to the
 * `privacy-storage` slot as one `<tbody>`, so a build without `account` lists none of them.
 */
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import {
    BROWSER_STORAGE_ITEMS,
    type BrowserStorageItem
} from '@/infrastructure/browser-storage.ts';
import BrowserStorageRow from '@/ui/molecules/BrowserStorageRow.vue';
import { useCredentialStore } from '../stores/credential.ts';

/**
 * Translation function for the lifetime wording.
 */
const { t } = useI18n();

/**
 * The ids this module sets.
 */
const ACCOUNT_ITEMS: ReadonlySet<BrowserStorageItem['id']> = new Set([
    'session',
    'isAuth',
    'rememberMe',
    'device',
    'oauthState',
    'oauthVerifier',
    'oauthContinue',
    'oauthLocale',
    'oauthLink',
    'oauthMfaChallenge',
    'oauthDeletionChallenge'
]);

/**
 * The account's rows, in the order the shared inventory lists them.
 */
const items = BROWSER_STORAGE_ITEMS.filter((item) => ACCOUNT_ITEMS.has(item.id));

/**
 * The deployment's stated session lifetimes, which come from its public config.
 */
const { lifetimes } = storeToRefs(useCredentialStore());

onMounted(() => {
    /** The lifetimes fill in once the session config answers; a failed read leaves them blank. */
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- loadSessionMode never rejects (a failed read is dropped and retried)
    void useCredentialStore().loadSessionMode();
});

/**
 * The lifetime cell of a row that follows the "remember me" tier the server states; `undefined`
 * for every other row, which keeps its own text. Until the session config has answered the two
 * rows show a dash rather than a number of the page's own.
 *
 * @param item - The row being drawn.
 * @returns The text of its lifetime cell, or `undefined` for the row's own.
 */
const lifetimeOf = (item: BrowserStorageItem): string | undefined => {
    if (item.id !== 'session' && item.id !== 'rememberMe') return undefined;
    if (!lifetimes.value) return '—';
    const days = Math.ceil(lifetimes.value.lifetimeSeconds.long / 86_400);
    const staffSeconds = lifetimes.value.staffLifetimeSeconds;
    if (item.id === 'session' && staffSeconds !== undefined)
        return t('browser-storage.rows.session.lifetimeStaff', {
            days,
            hours: Math.ceil(staffSeconds / 3600)
        });
    return t(`browser-storage.rows.${item.id}.lifetime`, { days });
};
</script>

<template>
    <tbody>
        <BrowserStorageRow
            v-for="item in items"
            :key="item.id"
            :item="item"
            :lifetime="lifetimeOf(item)"
        />
    </tbody>
</template>
