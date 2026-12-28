<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProfileSessions'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Device-sessions panel: lists live sign-ins as sessions and revokes them one at a time,
 * plus the logout-everywhere button. Revoking the CURRENT session navigates home afterwards,
 * since the API treats that revoke as a logout.
 *
 * A failed revoke has no dedicated control to host an alert, so it takes the `useBlockingError()`
 * rendered above the list — same split as `products`' `ProductsList.vue`. A failed logout
 * everywhere goes to the window of an unfinished sign-out instead. The list's own load
 * (`fetchSessions`) stays ambient. See docs/understand/request-flow.md.
 */
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import { MonitorSmartphone } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useAccountAuthStore } from '../stores/auth.ts';
import { useAccountSessionsStore } from '../stores/sessions.ts';
import { offerToFinishSignOut } from '../unfinished-sign-out.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';

/**
 * The devices panel: every live sign-in as a session, the current one flagged, each
 * individually revocable — plus the everything-at-once button for the day a credential leaks.
 *
 * Revoking the CURRENT session from here is allowed (the API treats it as a logout), so the
 * page navigates home afterwards rather than leaving a signed-out shell on screen.
 */
const { t } = useI18n();

/**
 * The revoke button's size: compact from `sm` up, a finger's 44 px below it.
 */
const actionSize = useTouchFriendlySize();

/**
 * Router instance, for the navigations this file performs.
 */
const router = useRouter();

/**
 * The route being shown, read to tell whether the visitor is still where they pressed.
 */
const route = useRoute();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Session-list actions: load them, and end one.
 */
const { fetchSessions, revokeSession } = useAccountSessionsStore();

/**
 * The visitor's other live sessions.
 */
const { sessions } = storeToRefs(useAccountSessionsStore());

/**
 * Ends every session this visitor holds, on every device.
 */
const { logoutEverywhere } = useAccountAuthStore();

/**
 * The session currently being revoked, if any.
 *
 * Per row rather than the store's page-wide `loading`: that flag rises for every account request
 * this page makes, so binding it here put EVERY revoke button into Vuetify's loading state
 * whenever anything on the profile fetched — spinners on controls nobody had touched, and their
 * labels dimmed below the contrast threshold while they said it.
 */
const revokingId = ref<string>();

/**
 * A failed revoke's blocked state: the list keeps working, so one alert above it is where the
 * failure belongs.
 */
const {
    message: sessionsActionError,
    report: reportSessionsActionError,
    clear: clearSessionsActionError
} = useBlockingError();

/**
 * Revokes one session; leaving through the front door when it was this one. One at a time: a press
 * made while one travels is dropped, and the other rows' buttons wait.
 *
 * @param sessionId - Handle from the listing.
 * @param current - Whether the caller just logged themselves out.
 * @returns Nothing; success is toasted, a failure blocks the list in place
 *  ({@link sessionsActionError}).
 */
const handleRevoke = singleFlight((sessionId: string, current: boolean) => {
    revokingId.value = sessionId;
    clearSessionsActionError();
    return (
        revokeSession(sessionId, { current })
            .then(() => (current ? router.push(routerLinkI18n({ name: 'Logout' })) : undefined))
            // After the sign-out: what was said before it goes with the person.
            .then(() => addMessage(t('profile-page.sessions-revoked')))
            .catch((error) => reportSessionsActionError(error))
            .finally(() => {
                revokingId.value = undefined;
            })
    );
});

/**
 * Whether the sign-out from every device is under way: the button's own busy state, since the page
 * stays until the server answers.
 */
const isSigningOutEverywhere = ref(false);

/**
 * Ends every session after an explicit confirmation, then leaves — unless the visitor left first.
 *
 * @returns Nothing; a failure offers to finish the sign-out (a closed password question changes
 *  nothing), and success navigates away from a page still open, so there is nothing to toast.
 */
const handleLogoutEverywhere = singleFlight(() =>
    useDialogStore()
        .confirm({ message: t('profile-page.sessions-confirm-logout-everywhere'), color: 'error' })
        .then((accepted) => {
            if (!accepted) return;
            const askedFrom = route.name;
            clearSessionsActionError();
            isSigningOutEverywhere.value = true;
            return logoutEverywhere()
                .then(() => {
                    // Who left is not moved. The route is asked, since the answer itself ends the
                    // session and that takes this page off the screen.
                    if (route.name !== askedFrom) return;
                    return router.push(routerLinkI18n({ name: 'Home' }));
                })
                .catch(() => {
                    // Not awaited: the window is its own flow, and the button is done.
                    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- offerToFinishSignOut never rejects
                    offerToFinishSignOut(router, true);
                })
                .finally(() => {
                    isSigningOutEverywhere.value = false;
                });
        })
);

onMounted(fetchSessions);
</script>

<template>
    <v-card class="p-8" data-test="profile-sessions">
        <div class="mb-4 flex items-center gap-2">
            <MonitorSmartphone :size="20" aria-hidden="true" />
            <h2 class="text-lg font-semibold">{{ t('profile-page.sessions-title') }}</h2>
        </div>

        <p class="mb-4 opacity-80">{{ t('profile-page.sessions-intro') }}</p>

        <InlineErrorAlert
            :message="sessionsActionError"
            class="mb-4"
            data-test="sessions-action-error"
        />

        <!-- `lines="false"` lifts Vuetify's one-line clamp on subtitles: the dates are the whole row. -->
        <v-list
            v-if="sessions.length > 0"
            density="compact"
            :lines="false"
            data-test="sessions-list"
        >
            <v-list-item
                v-for="session in sessions"
                :key="'session-' + session.id"
                data-test="session-item"
            >
                <v-list-item-title class="flex flex-wrap items-center gap-2">
                    <span v-if="session.device" data-test="session-device">{{
                        session.device
                    }}</span>
                    <code class="text-xs opacity-muted">{{ session.id }}</code>
                    <v-chip
                        v-if="session.current"
                        size="small"
                        color="primary"
                        data-test="session-current"
                    >
                        {{ t('profile-page.sessions-current') }}
                    </v-chip>
                </v-list-item-title>
                <v-list-item-subtitle opacity="1" data-test="session-started">
                    {{ t('profile-page.sessions-started') }}:
                    {{ formatDateTime(session.createdAt) }}
                </v-list-item-subtitle>
                <v-list-item-subtitle
                    v-if="session.lastUsedAt"
                    opacity="1"
                    data-test="session-last-used"
                >
                    {{ t('profile-page.sessions-last-used') }}:
                    {{ formatDateTime(session.lastUsedAt) }}
                </v-list-item-subtitle>
                <v-list-item-subtitle opacity="1">
                    {{ t('profile-page.sessions-expires') }}:
                    {{ formatDateTime(session.expiration) }}
                </v-list-item-subtitle>
                <template #append>
                    <v-btn
                        variant="text"
                        color="error"
                        :size="actionSize"
                        data-test="session-revoke"
                        :disabled="revokingId !== undefined && revokingId !== session.id"
                        :aria-label="
                            session.current
                                ? t('profile-page.sessions-revoke-current')
                                : t('profile-page.sessions-revoke-named', { id: session.id })
                        "
                        :loading="revokingId === session.id"
                        @click="handleRevoke(session.id, session.current)"
                    >
                        {{ t('profile-page.sessions-revoke') }}
                    </v-btn>
                </template>
            </v-list-item>
        </v-list>

        <v-btn
            color="error"
            variant="tonal"
            block
            class="mt-4"
            data-test="sessions-logout-everywhere"
            :loading="isSigningOutEverywhere"
            @click="handleLogoutEverywhere"
        >
            {{ t('profile-page.sessions-logout-everywhere') }}
        </v-btn>
    </v-card>
</template>
