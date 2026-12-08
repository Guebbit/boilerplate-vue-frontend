<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'LegalPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The Legal notice: who the operator is, in full. The identity comes from `GET /config`, so a
 * deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page
 * carries no prose of its own beyond a one-line introduction; while the backend has no operator,
 * the red box says what is missing.
 */
import { useI18n } from 'vue-i18n';
import OperatorIdentityBlock from '../components/OperatorIdentityBlock.vue';
import LegalPlaceholder from '@/ui/molecules/LegalPlaceholder.vue';
import StaticPageLinks from '@/ui/molecules/StaticPageLinks.vue';
import { publicConfig } from '@/infrastructure/config.ts';

/**
 * Translation function for the introduction.
 */
const { t } = useI18n();
</script>

<template>
    <div id="static-page-legal">
        <v-card class="narrow-column max-w-2xl p-8">
            <LegalPlaceholder v-if="publicConfig && !publicConfig.operator" page="legal" />

            <p class="mb-4">{{ t('static-pages.legal.intro') }}</p>

            <OperatorIdentityBlock />

            <StaticPageLinks current="legal" />
        </v-card>
    </div>
</template>
