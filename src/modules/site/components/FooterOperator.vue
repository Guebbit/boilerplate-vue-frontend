<script setup lang="ts">
/**
 * @module
 * The footer's operator line, on every page (e-Commerce Directive Art. 5; Italy also wants the VAT
 * number in view): "© legal name · VAT number", or the name alone for an operator with no VAT
 * number. Read from `GET /config` (`operator`); draws nothing until the config has loaded.
 * Contributed to the shell's `app-footer` slot.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { publicConfig } from '@/infrastructure/config.ts';

/**
 * Translation function for the line.
 */
const { t } = useI18n();

/**
 * The line's text.
 */
const operatorLine = computed(() =>
    publicConfig.value?.operator.vatNumber
        ? t('footer.operator', {
              legalName: publicConfig.value.operator.legalName,
              vatNumber: publicConfig.value.operator.vatNumber
          })
        : t('footer.operator-no-vat', { legalName: publicConfig.value?.operator.legalName ?? '' })
);
</script>

<template>
    <p v-if="publicConfig" class="w-full text-center opacity-80" data-test="footer-operator">
        {{ operatorLine }}
    </p>
</template>
