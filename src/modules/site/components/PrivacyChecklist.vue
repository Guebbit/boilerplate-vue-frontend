<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PrivacyChecklist'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The list inside the privacy page's red box: what the operator must still write. It starts with
 * the items true on every tier (the consent banner and the crash reports run everywhere), then
 * adds one item per module that processes its own data, through the `privacy-sections` slot, so a
 * build without that module lists nothing of it.
 */
import { useSlot } from '@/kernel/slots.ts';
import LegalChecklistItem, { type LegalChecklistText } from '@/ui/molecules/LegalChecklistItem.vue';

/**
 * The items of this module, each a description of the text to write: never the text itself.
 */
const ITEMS: LegalChecklistText[] = [
    {
        en: '[Legal text needed] Describe the right to complain to the data-protection authority.',
        it: "[Testo legale necessario] Descrivere il diritto di presentare reclamo all'autorità per la protezione dei dati."
    },
    {
        en: '[Legal text needed] Describe the usage statistics the consent banner asks about.',
        it: '[Testo legale necessario] Descrivere le statistiche di utilizzo su cui chiede il consenso il banner.'
    },
    {
        en: '[Legal text needed] Describe the crash reports sent from the browser.',
        it: '[Testo legale necessario] Descrivere le segnalazioni di errore inviate dal browser.'
    },
    {
        en: "[Legal text needed] Describe the rights over one's data (a copy, a correction, the deletion) and how to ask for them, also without an account.",
        it: '[Testo legale necessario] Descrivere i diritti sui propri dati (una copia, una correzione, la cancellazione) e come richiederli, anche senza un account.'
    },
    {
        en: '[Legal text needed] Describe what the server records about a visit (the address, the requests) in its logs, its protection against abuse and repeated requests, and the proxy in front: why, and for how long.',
        it: "[Testo legale necessario] Descrivere che cosa il server registra di una visita (l'indirizzo, le richieste) nei log, nella protezione da abusi e richieste ripetute e nel proxy davanti al sito: perché e per quanto tempo."
    }
];

/**
 * What the other modules add, one or more list items each.
 */
const contributions = useSlot('privacy-sections');
</script>

<template>
    <ul class="mt-2 list-disc pl-6" data-test="privacy-checklist">
        <LegalChecklistItem v-for="(item, index) in ITEMS" :key="index" :text="item" />
        <component :is="items" v-for="(items, index) in contributions" :key="'c-' + index" />
    </ul>
</template>
