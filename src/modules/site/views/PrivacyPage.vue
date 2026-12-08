<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PrivacyPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Dedicated privacy-policy page, its own component rather than a shared paragraph renderer: real
 * policy copy needs its own structure (headings, lists, data-category tables). Opens with the red
 * LEGAL TEXT MISSING box the operator replaces before going live (this repository ships no legal
 * wording) and lists what each part of the app still needs written (`PrivacyChecklist`), then the
 * operator's identity (the controller, GDPR Art. 13(1)(a)). Then the cookies and storage table,
 * which is real content generated from code (`BrowserStorageTable`), so it stays when the
 * placeholder is replaced.
 */
import BrowserStorageTable from '../components/BrowserStorageTable.vue';
import OperatorIdentityBlock from '../components/OperatorIdentityBlock.vue';
import PrivacyChecklist from '../components/PrivacyChecklist.vue';
import LegalPlaceholder from '@/ui/molecules/LegalPlaceholder.vue';
import StaticPageLinks from '@/ui/molecules/StaticPageLinks.vue';
</script>

<template>
    <div id="static-page-privacy">
        <v-card class="narrow-column max-w-4xl p-8">
            <LegalPlaceholder page="privacy">
                <PrivacyChecklist />
            </LegalPlaceholder>

            <OperatorIdentityBlock />

            <BrowserStorageTable />

            <StaticPageLinks current="privacy" />
        </v-card>
    </div>
</template>
