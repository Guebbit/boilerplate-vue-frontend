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
 * Dedicated terms-of-service page, its own component rather than a shared paragraph renderer: real
 * legal copy needs its own structure (headings, lists, numbered clauses). Opens with the red
 * LEGAL TEXT MISSING box the operator replaces before going live (this repository ships no legal
 * wording), listing in it what each module that sells still needs written (the `terms-sections`
 * slot, empty on a build without one), then the operator's identity when a module supplies it (the
 * `operator-identity` slot) and the version of the Terms in force.
 */
import { useI18n } from 'vue-i18n';
import { publicConfig } from '@/infrastructure/config.ts';
import LegalPlaceholder from '@/ui/molecules/LegalPlaceholder.vue';
import { useSlot } from '@/kernel/slots.ts';
import StaticPageLinks from '@/ui/molecules/StaticPageLinks.vue';

/**
 * Translation helper for the version line.
 */
const { t } = useI18n();

/**
 * What the modules add to the box's list, one or more list items each.
 */
const contributions = useSlot('terms-sections');

/**
 * What modules contribute where the page says who runs the site (`site`'s operator block).
 */
const operatorIdentity = useSlot('operator-identity');
</script>

<template>
    <div id="static-page-terms">
        <v-card class="narrow-column max-w-2xl p-8">
            <LegalPlaceholder page="terms">
                <ul
                    v-if="contributions.length > 0"
                    class="mt-2 list-disc pl-6"
                    data-test="terms-checklist"
                >
                    <component :is="items" v-for="(items, index) in contributions" :key="index" />
                </ul>
            </LegalPlaceholder>

            <component :is="block" v-for="(block, index) in operatorIdentity" :key="index" />

            <p v-if="publicConfig" class="mb-4 text-sm opacity-75" data-test="terms-version">
                {{ t('static-pages.terms.version', { version: publicConfig.termsVersion }) }}
            </p>

            <StaticPageLinks current="terms" />
        </v-card>
    </div>
</template>
