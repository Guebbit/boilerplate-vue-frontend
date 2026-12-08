<script setup lang="ts">
/**
 * @module
 * The cookies-and-storage row this module owns: the key a visitor typed, kept in the browser.
 * Contributed to the `privacy-storage` slot as one `<tbody>`, so a build without `admin-key`
 * lists none of it.
 */
import { BROWSER_STORAGE_ITEMS } from '@/infrastructure/browser-storage.ts';
import BrowserStorageRow from '@/ui/molecules/BrowserStorageRow.vue';

/**
 * The rows this module declares in its own `browser-storage.yaml`.
 */
const items = BROWSER_STORAGE_ITEMS.filter((item) => item.owner === 'admin-key');
</script>

<template>
    <tbody>
        <BrowserStorageRow v-for="item in items" :key="item.id" :item="item" />
    </tbody>
</template>
