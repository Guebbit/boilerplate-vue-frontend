<script setup lang="ts">
/**
 * @module
 * What this module adds to the red box on the privacy page: the account's deletion, which waits out
 * a grace period before it is final. Contributed to the `privacy-sections` slot as one list item,
 * so a build without `account` lists none of it. A description of the text to write, never the text.
 */
import LegalChecklistItem, { type LegalChecklistText } from '@/ui/molecules/LegalChecklistItem.vue';

/**
 * The description of the text the operator must write.
 */
const TEXT: LegalChecklistText = {
    en: '[Legal text needed] Describe what happens when someone deletes their account: the grace period, and what is kept.',
    it: '[Testo legale necessario] Descrivere che cosa succede quando una persona elimina il proprio account: il periodo di tolleranza e che cosa viene conservato.'
};
</script>

<template>
    <LegalChecklistItem :text="TEXT" />
</template>
