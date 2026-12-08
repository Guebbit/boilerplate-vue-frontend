<script lang="ts">
/**
 * A checklist description in each language the placeholder is written in. A language without one
 * gets the English text.
 */
export interface LegalChecklistText {
    /** English, the fallback. */
    en: string;
    /** Italian. */
    it: string;
}

/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'LegalChecklistItem'
};
</script>

<script setup lang="ts">
/**
 * @module
 * One line of the red missing-text box's checklist: a description of the text the operator must
 * write, then Latin filler. Like `LegalPlaceholder`, it carries no legal wording and its text is a
 * constant, not a locale key: legal text never goes through the runtime dictionary.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

/**
 * The description to show.
 */
const props = defineProps<{ text: LegalChecklistText }>();

/**
 * The filler after the description. Latin in every language, so `lang="la"` marks it.
 */
const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

/**
 * The visitor's language, to pick the description.
 */
const { locale } = useI18n();

/**
 * The description in the visitor's language.
 */
const description = computed(() => (locale.value === 'it' ? props.text.it : props.text.en));
</script>

<template>
    <li data-test="legal-checklist-item">
        {{ description }}
        <span lang="la">{{ LOREM }}</span>
    </li>
</template>
