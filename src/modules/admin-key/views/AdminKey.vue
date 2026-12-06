<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'AdminKeyPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The key screen: one field. The key is kept for this tab and sent as the bearer from now on; the
 * server judges it on the first request, so a wrong key shows up as a 401 and sends the visitor
 * back here.
 */
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import FormCard from '@/ui/organisms/FormCard.vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { signInWithKey } from '../session';

/**
 * UI logics
 */
const { t } = useI18n();

/**
 * Router instance, for the navigation after the key is kept.
 */
const router = useRouter();

/**
 * What the visitor typed.
 */
const key = ref('');

/**
 * Keeps the key and goes Home, where the signed-in shell shows what the key opens.
 */
const submitForm = () => {
    signInWithKey(key.value.trim());
    return router.push(routerLinkI18n({ name: 'Home' }));
};
</script>

<template>
    <div id="admin-key-page">
        <FormCard size="md" :submit-label="t('admin-key-page.button-submit')" @submit="submitForm">
            <v-text-field
                v-model="key"
                type="password"
                name="admin-key"
                autocomplete="off"
                required
                :label="t('admin-key-page.label-key')"
                data-test="admin-key-input"
            />
        </FormCard>
    </div>
</template>
