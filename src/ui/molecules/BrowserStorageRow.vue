<script setup lang="ts">
/**
 * @module
 * One `<tr>` of the privacy page's cookies-and-storage table: the name, then its kind, setter, party,
 * purpose, lifetime and necessity, every cell a translation key under `browser-storage`. The
 * table's owner and each module that fills it render the same row, so the cells cannot drift.
 */
import { useI18n } from 'vue-i18n';
import { BROWSER_STORAGE_NAME, type BrowserStorageItem } from '@/infrastructure/browser-storage.ts';

/**
 * Component props — see each field's own doc comment below.
 */
const { item, lifetime } = defineProps<{
    /**
     * The cookie or storage key this row describes.
     */
    item: BrowserStorageItem;
    /**
     * The lifetime cell's text, for a row whose lifetime the deployment states at runtime. Absent:
     * the row's own `lifetime` translation.
     */
    lifetime?: string;
}>();

/**
 * Translation function for the row's cells.
 */
const { t } = useI18n();
</script>

<template>
    <tr :data-test="`storage-row-${item.id}`">
        <th scope="row">
            <code>{{ BROWSER_STORAGE_NAME[item.id] }}</code>
            <slot />
        </th>
        <td>{{ t(`browser-storage.kind.${item.kind}`) }}</td>
        <td>{{ t(`browser-storage.setter.${item.setter}`) }}</td>
        <td>{{ t(`browser-storage.party.${item.party}`) }}</td>
        <td>{{ t(`browser-storage.rows.${item.id}.purpose`) }}</td>
        <td>{{ lifetime ?? t(`browser-storage.rows.${item.id}.lifetime`) }}</td>
        <td>{{ t(`browser-storage.necessity.${item.necessity}`) }}</td>
    </tr>
</template>
