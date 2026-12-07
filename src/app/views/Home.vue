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
 * With none, the page is the layout hero (`home-page.page-title`) and nothing else; a module
 * puts its landing here. In development the page also wears the panel of what the core does.
 */
import { defineAsyncComponent } from 'vue';
import type { Component } from 'vue';
import { useSlot } from '@/kernel/slots.ts';

/**
 * The components modules contribute to the Home page.
 */
const homeContributions = useSlot('home');

/**
 * The development panel, or `undefined` in a production build.
 *
 * `import.meta.env.DEV` alone, on purpose: Vite folds it to `false` at build time, so the bundle
 * carries neither the panel nor its chunk. `HAS_PSEUDO_LOCALE` (`main.ts`) is not used because
 * a build with `VITE_I18N_PSEUDO=true` turns the pseudo-locale on, and that build must not carry the panel.
 */
const DevelopmentPanel: Component | undefined = import.meta.env.DEV
    ? defineAsyncComponent<Component>(() => import('@/app/dev/DevelopmentPanel.vue'))
    : undefined;
</script>

<template>
    <div id="home-page">
        <component
            :is="contribution"
            v-for="(contribution, index) in homeContributions"
            :key="index"
        />
        <component :is="DevelopmentPanel" v-if="DevelopmentPanel" />
    </div>
</template>
