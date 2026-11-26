<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'TermsPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Dedicated terms-of-service page, its own component rather than a shared paragraph renderer — real legal copy
 * needs its own structure (headings, lists, numbered clauses) that the shared paragraph
 * renderer does not support. Opens with the operator's identity when a module supplies it (the
 * `operator-identity` slot), then a placeholder the operator replaces before going live: this
 * repository ships no legal wording.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { publicConfig } from '@/infrastructure/config.ts';
import LegalPlaceholder from '@/ui/molecules/LegalPlaceholder.vue';
import { useSlot } from '@/kernel/slots.ts';
import { staticPageParagraphs } from '@/infrastructure/static-pages.ts';
import StaticPageLinks from '@/ui/molecules/StaticPageLinks.vue';

/**
 * Translation helpers: `t` for the version line, `tm`/`rt` for the accessibility checklist.
 */
// eslint-disable-next-line @typescript-eslint/unbound-method -- vue-i18n's documented destructuring; the composer binds these itself
const { t, tm, rt } = useI18n();

/**
 * What modules contribute where the page says who runs the site (`site`'s operator block).
 */
const operatorIdentity = useSlot('operator-identity');

/**
 * The lines the operator's accessibility statement must cover (EAA Annex V).
 */
const accessibilityItems = computed(() =>
    staticPageParagraphs(tm, rt, 'static-pages.terms.accessibility.items')
);
</script>

<template>
    <div id="static-page-terms">
        <v-card class="mx-auto mt-10 w-full max-w-2xl p-8">
            <component :is="block" v-for="(block, index) in operatorIdentity" :key="index" />

            <p v-if="publicConfig" class="mb-4 text-sm opacity-75" data-test="terms-version">
                {{ t('static-pages.terms.version', { version: publicConfig.termsVersion }) }}
            </p>

            <LegalPlaceholder page="terms" />

            <section data-test="terms-accessibility" class="mb-6">
                <h2 class="mb-2 text-xl font-bold">
                    {{ t('static-pages.terms.accessibility.title') }}
                </h2>
                <p class="mb-2">{{ t('static-pages.terms.accessibility.intro') }}</p>
                <p class="mb-2 font-bold">
                    {{ t('static-pages.terms.accessibility.checklist-title') }}
                </p>
                <ul class="mb-2 list-disc pl-6">
                    <li v-for="(item, index) in accessibilityItems" :key="'a-' + index">
                        {{ item }}
                    </li>
                </ul>
                <p>{{ t('static-pages.terms.accessibility.exemption') }}</p>
            </section>

            <StaticPageLinks current="terms" />
        </v-card>
    </div>
</template>
