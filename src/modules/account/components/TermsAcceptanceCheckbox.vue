<script setup lang="ts">
/**
 * @module
 * The unticked "I accept the Terms and have read the privacy notice" box. Shared by the signup
 * page and the password-reset page, which asks for it when the account holds no Terms record (the
 * setup page of a staff-created account). The holder's own tick is the record; nothing here
 * pre-ticks it. Attributes (`data-test`, the field-error props) fall through to the checkbox.
 */
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { localizedLinkIfRouted } from '@/kernel/route-link.ts';

/**
 * Translation function.
 */
const { t } = useI18n();

const router = useRouter();

/**
 * Where the privacy notice lives, or `undefined` when this build ships no `site` module: the title
 * is then shown as plain text. `site` is not a dependency, so the link is asked of the router.
 */
const privacyLink = computed(() => localizedLinkIfRouted(router, 'StaticPrivacy'));

/**
 * Whether the box is ticked (`v-model`).
 */
const accepted = defineModel<boolean>({ default: false });
</script>

<template>
    <v-checkbox v-model="accepted">
        <!-- `i18n-t` interpolates the two links into the translated sentence; `@click.stop`
                 keeps a link click from also toggling the checkbox, since Vuetify makes the
                 whole label clickable. -->
        <template #label>
            <i18n-t keypath="signup-page.text-terms" tag="span">
                <template #terms>
                    <RouterLink
                        :to="routerLinkI18n({ name: 'StaticTerms' })"
                        class="text-link underline"
                        target="_blank"
                        rel="noopener"
                        @click.stop
                    >
                        {{ t('static-pages.terms.title') }} {{ t('signup-page.text-new-tab') }}
                    </RouterLink>
                </template>
                <template #privacy>
                    <RouterLink
                        v-if="privacyLink"
                        :to="privacyLink"
                        class="text-link underline"
                        target="_blank"
                        rel="noopener"
                        @click.stop
                    >
                        {{ t('static-pages.privacy.title') }} {{ t('signup-page.text-new-tab') }}
                    </RouterLink>
                    <template v-else>{{ t('static-pages.privacy.title') }}</template>
                </template>
            </i18n-t>
        </template>
    </v-checkbox>
</template>
