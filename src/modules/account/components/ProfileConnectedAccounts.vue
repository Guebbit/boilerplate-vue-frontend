<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProfileConnectedAccounts'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Connected-accounts panel: the sign-in providers (Google, GitHub) linked to this account, each
 * removable behind a confirmation. Removing one is a sensitive action, so the server answers a
 * stale session with the shared step-up challenge and the interceptor's prompt handles it — this
 * panel never asks for a password itself. There is no "last method" guard: forgot-password
 * recovers an account left with none, by the backend's own decision.
 */
import { computed, nextTick, onMounted, ref, unref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { Link2 } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { startProviderLink, useAccountOAuthLinksStore } from '../stores/oauth-links.ts';
import { providerLabel, useAccountOAuthProvidersStore } from '../stores/oauth-providers.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';

/**
 * Translation function.
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report the outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The link-list actions: load them, and remove one.
 */
const { fetchLinks, unlinkProvider } = useAccountOAuthLinksStore();

/**
 * The providers this deployment offers, so the panel can offer to connect the ones not yet linked.
 */
const { providers: offeredProviders } = storeToRefs(useAccountOAuthProvidersStore());

/**
 * The offered providers this account has not connected yet.
 */
const connectable = computed(() =>
    unref(offeredProviders).filter((name) =>
        unref(links).every(({ provider }) => provider !== name)
    )
);

/**
 * The provider being connected, if any — per button, so only that one spins.
 */
const connecting = ref<string>();

/**
 * The connected providers.
 */
const { links } = storeToRefs(useAccountOAuthLinksStore());

/**
 * The provider being removed, if any — per row, so only that button spins.
 */
const removing = ref<string>();

/**
 * This panel's own blocked state: a failed removal shows above the list, which keeps working.
 */
const {
    message: actionError,
    report: reportActionError,
    clear: clearActionError
} = useBlockingError();

/**
 * Where the read of the list stands. Until it has answered, the panel claims nothing about what is
 * connected and offers no button.
 */
const linksState = ref<'loading' | 'loaded' | 'failed'>('loading');

/**
 * Whether a read of the list is in flight.
 */
const reading = ref(false);

/**
 * The panel's heading, where the focus goes when "Try again" leaves the page.
 */
const heading = useTemplateRef<HTMLElement>('heading');

/**
 * The "Try again" button, on screen only while the list has failed to load.
 */
const retryButton = useTemplateRef<{ $el: HTMLElement }>('retry');

/**
 * Reads the list, on mount and on "Try again". A failed state stays on screen while the next read
 * travels, so the button keeps the keyboard focus.
 *
 * @returns A promise settling once the read answered or failed. Never rejects.
 */
const loadLinks = singleFlight(() => {
    reading.value = true;
    return fetchLinks()
        .then(() => {
            // Asked before the button leaves: a person who has moved on keeps their place.
            const held = retryButton.value?.$el === document.activeElement;
            linksState.value = 'loaded';
            if (held) return nextTick(() => heading.value?.focus());
        })
        .catch(() => {
            linksState.value = 'failed';
        })
        .finally(() => {
            reading.value = false;
        });
});

/**
 * Removes one provider after an explicit confirmation.
 *
 * @param provider - Registry key of the link to remove.
 * @returns Nothing; success is toasted, a failure blocks the list in place ({@link actionError}).
 */
const handleRemove = singleFlight((provider: string) =>
    useDialogStore()
        .confirm({
            message: t('profile-page.connected-confirm-remove', {
                provider: providerLabel(provider)
            }),
            color: 'error'
        })
        .then((accepted) => {
            if (!accepted) return;
            removing.value = provider;
            clearActionError();
            return unlinkProvider(provider)
                .then(() => {
                    addMessage(t('profile-page.connected-removed'));
                })
                .catch((error) => reportActionError(error))
                .finally(() => {
                    removing.value = undefined;
                });
        })
);

/**
 * Starts connecting one provider: asks the server for the consent URL, then leaves for it. The
 * visitor comes back to this page through the OAuth callback with the provider linked. A fresh
 * session is required; the shared step-up prompt answers a stale one.
 *
 * @param provider - Registry key of the provider to connect.
 * @returns Nothing; a failure blocks the panel in place ({@link actionError}).
 */
const handleConnect = (provider: string) => {
    connecting.value = provider;
    clearActionError();
    return startProviderLink(provider, {
        continueTo: location.pathname,
        locale: locale.value
    })
        .then((authorizeUrl) => {
            location.assign(authorizeUrl);
        })
        .catch((error: unknown) => {
            reportActionError(error);
            connecting.value = undefined;
        });
};

onMounted(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fetchProviders falls back to the providers already held
    void useAccountOAuthProvidersStore().fetchProviders();
    return loadLinks();
});
</script>

<template>
    <v-card class="p-8" data-test="profile-connected-accounts">
        <div class="mb-4 flex items-center gap-2">
            <Link2 :size="20" aria-hidden="true" />
            <h2 ref="heading" tabindex="-1" class="text-lg font-semibold">
                {{ t('profile-page.connected-title') }}
            </h2>
        </div>

        <p class="mb-4 opacity-80">{{ t('profile-page.connected-intro') }}</p>

        <InlineErrorAlert :message="actionError" class="mb-4" data-test="connected-action-error" />

        <template v-if="linksState === 'loaded'">
            <v-list v-if="links.length > 0" density="compact" data-test="connected-list">
                <v-list-item
                    v-for="link in links"
                    :key="'link-' + link.provider"
                    data-test="connected-item"
                >
                    <v-list-item-title>{{ providerLabel(link.provider) }}</v-list-item-title>
                    <v-list-item-subtitle opacity="1">
                        {{ t('profile-page.connected-since') }}:
                        {{ formatDateTime(link.connectedAt) }}
                    </v-list-item-subtitle>
                    <template #append>
                        <v-btn
                            variant="text"
                            color="error"
                            size="small"
                            data-test="connected-remove"
                            :aria-label="
                                t('profile-page.connected-remove-named', {
                                    provider: providerLabel(link.provider)
                                })
                            "
                            :loading="removing === link.provider"
                            @click="handleRemove(link.provider)"
                        >
                            {{ t('profile-page.connected-remove') }}
                        </v-btn>
                    </template>
                </v-list-item>
            </v-list>
            <p v-else class="opacity-80" data-test="connected-empty">
                {{ t('profile-page.connected-empty') }}
            </p>

            <div v-if="connectable.length > 0" class="mt-4 flex flex-wrap gap-2">
                <v-btn
                    v-for="provider in connectable"
                    :key="'connect-' + provider"
                    variant="tonal"
                    size="small"
                    :data-test="`connected-connect-${provider}`"
                    :loading="connecting === provider"
                    @click="handleConnect(provider)"
                >
                    {{ t('profile-page.connected-connect', { provider: providerLabel(provider) }) }}
                </v-btn>
            </div>
        </template>
        <template v-else-if="linksState === 'failed'">
            <InlineErrorAlert
                :message="t('generic.record-load-failed')"
                class="mb-4"
                data-test="connected-load-failed"
            />
            <v-btn
                ref="retry"
                variant="tonal"
                data-test="connected-load-retry"
                :loading="reading"
                @click="loadLinks"
            >
                {{ t('generic.retry') }}
            </v-btn>
        </template>
        <p v-else class="opacity-80" role="status">{{ t('generic.loading-state') }}</p>
    </v-card>
</template>
