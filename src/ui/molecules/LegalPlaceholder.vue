<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'LegalPlaceholder'
};
</script>

<script setup lang="ts">
/**
 * @module
 * What stands on the Terms and Privacy pages, and on the Legal notice while the operator is not set,
 * until the operator supplies the real text: a loud
 * red box that says the legal text is missing and describes what it must say, then lorem ipsum.
 * It carries no legal wording on purpose: a base that is no product must not ship words someone
 * could mistake for their own.
 *
 * The default slot adds to the box, after the notice: the privacy and Terms pages list there what
 * each part of the app still needs written.
 *
 * Constants, not locale keys: the admin dictionary can change a key at runtime, and legal text
 * ships with the template and its `NODE_TERMS_VERSION`. The operator replaces this component in
 * the view before going live.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

/**
 * Which page's copy to show.
 */
const props = defineProps<{ page: 'terms' | 'privacy' | 'legal' }>();

/**
 * The box title. English in every language, so `lang="en"` marks it: no translation is supplied.
 */
const TITLE = 'LEGAL TEXT MISSING';

/**
 * What the box says the legal text is, per page and language: a description of the text to be
 * provided, never the text itself.
 */
const NOTICE: Record<'en' | 'it', Record<'terms' | 'privacy' | 'legal', string>> = {
    en: {
        terms: '[Legal text needed: the whole Terms of service of this site. It must say who the operator is, what the service offers, the rules of use, how an account can be suspended or ended, the limits of liability and how to complain. Provided by the user.]',
        privacy:
            '[Legal text needed: the whole Privacy notice of this site. It must say who is responsible for the data and how to reach them, what is collected, why and on which legal basis, who receives it, transfers outside the EU, how long it is kept, the rights of the person, how to withdraw consent and how an account is deleted. Provided by the user.]',
        legal: "[Legal text needed: who runs this site: the operator's name, postal address and email, and where they apply the phone, VAT number and trade register. Set them once in the backend's NODE_LEGAL_* settings. Provided by the user.]"
    },
    it: {
        terms: "[Testo legale necessario: tutti i Termini di servizio di questo sito. Deve dire chi è il gestore, che cosa offre il servizio, le regole d'uso, come un account può essere sospeso o chiuso, i limiti di responsabilità e come presentare un reclamo. Da fornire dall'utente.]",
        privacy:
            "[Testo legale necessario: tutta l'informativa sulla privacy di questo sito. Deve dire chi è responsabile dei dati e come contattarlo, che cosa viene raccolto, perché e su quale base giuridica, chi lo riceve, i trasferimenti fuori dall'UE, per quanto tempo viene conservato, i diritti della persona, come revocare il consenso e come si elimina un account. Da fornire dall'utente.]",
        legal: "[Testo legale necessario: chi gestisce questo sito: il nome del gestore, l'indirizzo postale e l'email e, dove si applicano, il telefono, la partita IVA e il registro delle imprese. Si impostano una volta nelle impostazioni NODE_LEGAL_* del backend. Da fornire dall'utente.]"
    }
};

/**
 * The Latin filler under the box: one paragraph per topic the notice lists, six for the Terms,
 * nine for the Privacy notice and one for the Legal notice. Latin in every language, so `lang="la"` marks it.
 */
const LOREM: Record<'terms' | 'privacy' | 'legal', string[]> = {
    terms: [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
        'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.',
        'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos.'
    ],
    privacy: [
        'Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit, sed quia non numquam eius modi tempora incidunt.',
        'Ut labore et dolore magnam aliquam quaerat voluptatem, ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam.',
        'Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur.',
        'At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti.',
        'Et harum quidem rerum facilis est et expedita distinctio, nam libero tempore, cum soluta nobis est eligendi optio.',
        'Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint.',
        'Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias consequatur aut perferendis.',
        'Nulla pariatur, excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim.',
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'
    ],
    legal: [
        'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis.'
    ]
};

/**
 * The visitor's language, to pick the notice.
 */
const { locale } = useI18n();

/**
 * The notice in the visitor's language, English for a language no description was written in.
 */
const notice = computed(() => (locale.value === 'it' ? NOTICE.it : NOTICE.en)[props.page]);
</script>

<template>
    <div data-test="legal-placeholder">
        <v-alert type="error" variant="flat" class="mb-6" data-test="legal-missing">
            <template #title>
                <span lang="en">{{ TITLE }}</span>
            </template>
            {{ notice }}
            <slot />
        </v-alert>

        <div lang="la" data-test="legal-lorem">
            <p v-for="(paragraph, index) in LOREM[page]" :key="index" class="mb-4">
                {{ paragraph }}
            </p>
        </div>
    </div>
</template>
