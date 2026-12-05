<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProfileAbout'
};
</script>

<script setup lang="ts">
/**
 * @module
 * What the account is: its role, when it was created and verified, which Terms it accepted and the
 * statistics answer. Reads the profile the page already loads, for reading only. Renders nothing
 * while there is no profile.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useAccountProfileStore } from '../stores/profile.ts';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import DefinitionRow from '@/ui/molecules/DefinitionRow.vue';

/**
 * Translation function for the labels.
 */
const { t } = useI18n();

/**
 * The profile the page loaded.
 */
const { profile } = storeToRefs(useAccountProfileStore());

/**
 * The statistics answer, with the date it was given when there is one. The date moves on a refusal
 * too, so it is the date of the answer. `undefined` when the account never answered, which hides
 * the row.
 */
const analyticsConsentText = computed(() => {
    if (profile.value?.analyticsConsent === undefined) return undefined;
    const answer = t(
        profile.value.analyticsConsent ? 'profile-about.consent-yes' : 'profile-about.consent-no'
    );
    return profile.value.analyticsConsentAt
        ? t('profile-about.consent-dated', {
              answer,
              date: formatDateTime(profile.value.analyticsConsentAt)
          })
        : answer;
});
</script>

<template>
    <v-card v-if="profile" class="p-8" data-test="profile-about">
        <h2 class="mb-4 text-lg font-semibold">{{ t('profile-about.title') }}</h2>
        <dl>
            <DefinitionRow :label="t('profile-about.label-role')">
                <span data-test="profile-about-role">{{
                    profile.role ?? t('profile-about.role-customer')
                }}</span>
            </DefinitionRow>
            <DefinitionRow :label="t('profile-about.label-created')">
                <span data-test="profile-about-created">{{
                    formatDateTime(profile.createdAt)
                }}</span>
            </DefinitionRow>
            <DefinitionRow :label="t('profile-about.label-verified')">
                {{
                    profile.verifiedAt
                        ? formatDateTime(profile.verifiedAt)
                        : t('profile-about.not-verified')
                }}
            </DefinitionRow>
            <DefinitionRow
                v-if="profile.termsAcceptedAt && profile.termsVersion"
                :label="t('profile-about.label-terms')"
            >
                {{
                    t('profile-about.value-terms', {
                        version: profile.termsVersion,
                        date: formatDateTime(profile.termsAcceptedAt)
                    })
                }}
            </DefinitionRow>
            <DefinitionRow v-if="analyticsConsentText" :label="t('profile-about.label-analytics')">
                {{ analyticsConsentText }}
            </DefinitionRow>
        </dl>
    </v-card>
</template>
