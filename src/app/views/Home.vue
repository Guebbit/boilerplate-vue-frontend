<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'HomePage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The Home page: an empty shell that renders whatever modules contribute to the `home` slot.
 * With none, the page is the layout hero (`home-page.page-title`) and nothing else; `shop`
 * puts the storefront landing here.
 */
import { useSlot } from '@/kernel/slots.ts';

/**
 * The components modules contribute to the Home page.
 */
const homeContributions = useSlot('home');
</script>

<template>
    <div id="home-page">
        <component
            :is="contribution"
            v-for="(contribution, index) in homeContributions"
            :key="index"
        />
    </div>
</template>
