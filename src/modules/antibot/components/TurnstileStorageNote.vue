<script setup lang="ts">
/**
 * @module
 * A row under the cookies-and-storage table naming Cloudflare as a third party, shown only when the
 * human check is Turnstile. Contributed to the `privacy-storage` slot as one `<tbody>`; renders
 * nothing for any other provider, or while the public config is unknown.
 */
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { logger } from '@/infrastructure/utils/logger.ts';
import { fetchAntibotConfig } from '../config.ts';

/**
 * Translation function for the note.
 */
const { t } = useI18n();

/**
 * Whether the human check is Cloudflare Turnstile, which makes Cloudflare a third party on some
 * forms. Unknown until the public config answers; a failed read leaves the note out.
 */
const usesTurnstile = ref(false);

onMounted(() => {
    fetchAntibotConfig()
        .then((envelope) => {
            usesTurnstile.value = envelope.provider === 'turnstile';
        })
        .catch((error: unknown) => {
            logger.debug('http', '[Cookies] human-check provider not read', error);
        });
});
</script>

<template>
    <tbody v-if="usesTurnstile">
        <tr data-test="browser-storage-turnstile">
            <td colspan="7">{{ t('browser-storage.turnstile') }}</td>
        </tr>
    </tbody>
</template>
