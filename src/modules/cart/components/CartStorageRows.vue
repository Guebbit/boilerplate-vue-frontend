<script setup lang="ts">
/**
 * @module
 * The cookies-and-storage rows this module owns: the guest cart, its merge marker and the
 * checkout draft and attempt. Contributed to the `privacy-storage` slot as one `<tbody>`, so a build
 * without `cart` lists none of them.
 */
import { useI18n } from 'vue-i18n';
import {
    BROWSER_STORAGE_ITEMS,
    type BrowserStorageItem
} from '@/infrastructure/browser-storage.ts';
import BrowserStorageRow from '@/ui/molecules/BrowserStorageRow.vue';

/**
 * Translation function for the checkout draft's suffix.
 */
const { t } = useI18n();

/**
 * The ids this module sets.
 */
const CART_ITEMS: ReadonlySet<BrowserStorageItem['id']> = new Set([
    'guestCart',
    'guestCartMergeAttempt',
    'checkoutDraft',
    'checkoutAttempt'
]);

/**
 * The cart's rows, in the order the shared inventory lists them.
 */
const items = BROWSER_STORAGE_ITEMS.filter((item) => CART_ITEMS.has(item.id));
</script>

<template>
    <tbody>
        <BrowserStorageRow v-for="item in items" :key="item.id" :item="item">
            <!-- The draft's key is a prefix: the signed-in user's id follows it. -->
            <span v-if="item.id === 'checkoutDraft'">
                {{ t('browser-storage.checkout-draft-suffix') }}
            </span>
        </BrowserStorageRow>
    </tbody>
</template>
