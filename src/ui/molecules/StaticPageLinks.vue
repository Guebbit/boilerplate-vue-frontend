<script setup lang="ts">
/**
 * @module
 * The cross-links at the bottom of every prose page (about/FAQ/terms/privacy/legal): the other four
 * pages of `STATIC_PAGES`, so one nav entry (About) reaches all five. One component, so the
 * five pages cannot drift on which siblings they link. A page whose module this build does not
 * ship is left out, not linked to a route that does not exist.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { STATIC_PAGES, staticPageRouteName } from '@/infrastructure/static-pages.ts';
import type { StaticPageName } from '@/infrastructure/static-pages.ts';

/**
 * Component props — see each field's own doc comment below.
 */
const { current } = defineProps<{
    /**
     * The page rendering the links, left out of its own list.
     */
    current: StaticPageName;
}>();

/**
 * Translation function for the link titles and the landmark's name.
 */
const { t } = useI18n();

/**
 * The router, asked which sibling pages this build routes. `ui` may not import the kernel's
 * `linkIfRouted`, so this applies the same `hasRoute` check it wraps.
 */
const router = useRouter();

/**
 * The sibling pages, in the shared order, that this build routes.
 */
const siblings = computed(() =>
    STATIC_PAGES.filter((name) => name !== current && router.hasRoute(staticPageRouteName(name)))
);
</script>

<template>
    <v-divider class="my-6" />
    <!-- Each link is 44 px tall below `sm`, a finger's size; from `sm` up it is the text line. -->
    <nav class="flex flex-wrap gap-x-4 text-sm" :aria-label="t('static-pages.related')">
        <RouterLink
            v-for="name in siblings"
            :key="'link-' + name"
            class="inline-flex min-h-11 items-center underline opacity-80 sm:min-h-0"
            :to="routerLinkI18n({ name: staticPageRouteName(name) })"
        >
            {{ t(`static-pages.${name}.title`) }}
        </RouterLink>
    </nav>
</template>
