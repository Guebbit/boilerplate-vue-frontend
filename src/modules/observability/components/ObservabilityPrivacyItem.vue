<script setup lang="ts">
/**
 * @module
 * What this module adds to the red box on the privacy page: the security history, which keeps the
 * full address and the browser of sign-ins and other recorded actions. Contributed to the
 * `privacy-sections` slot as one list item, so a build without `observability` lists none of it.
 * A description of the text to write, never the text.
 */
import LegalChecklistItem, { type LegalChecklistText } from '@/ui/molecules/LegalChecklistItem.vue';

/**
 * The description of the text the operator must write.
 */
const TEXT: LegalChecklistText = {
    en: '[Legal text needed] Describe the security history (sign-ins and other recorded actions, with address and browser): why, and for how long.',
    it: '[Testo legale necessario] Descrivere la cronologia di sicurezza (accessi e altre azioni registrate, con indirizzo e browser): perché e per quanto tempo.'
};
</script>

<template>
    <LegalChecklistItem :text="TEXT" />
</template>
