<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'UserTargetPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * User detail (read-only) page. Loads one user by route id and renders its
 * fields, role and status, plus the `UserAccessDialog` shortcut for changing role/active status
 * without opening the full edit form. Every control reads the row's own `actions`: the server's
 * answer, key and rank together, for THIS caller on THIS account. A credential is its owner's
 * alone, so there is no staff control for a password or a second factor.
 */
import { useMissingRecord } from '@/infrastructure/utils/use-missing-record.ts';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { linkIfRouted } from '@/kernel/route-link.ts';
import { useI18n } from 'vue-i18n';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useUsersStore } from '../store';
import { useUserAccessDialog } from '../composables/use-user-access-dialog.ts';
import { useUserSummary } from '../composables/use-user-summary.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import {
    Calendar,
    ChartColumn,
    Circle,
    Clock,
    FileCheck,
    Hash,
    KeyRound,
    Languages,
    Mail,
    MailCheck,
    Shield,
    Trash2,
    User
} from 'lucide-vue-next';
import ItemDetailField from '@/ui/molecules/ItemDetailField.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import ItemDetailLayout from '@/ui/organisms/ItemDetailLayout.vue';
import CardDetail from '@/ui/organisms/CardDetail.vue';
import RecordAsideCard from '@/ui/organisms/RecordAsideCard.vue';
import type { DetailFieldRow } from '@/ui/types.ts';
import ItemDetailHero from '@/ui/organisms/ItemDetailHero.vue';
import CardMaterialStat from '@/ui/organisms/CardMaterialStat.vue';
import UserAccessDialog from '../components/UserAccessDialog.vue';
import { formatText, formatDateTime, formatDeadline } from '@/infrastructure/utils/formatters.ts';
import { languageLabel } from '@/i18n/language-label.ts';

/**
 * Translations helper; `te` is read off it inside an arrow, never destructured (unbound method).
 */
const i18n = useI18n();

/**
 * The translator and the viewing locale.
 */
const { t, locale } = i18n;

/**
 * Route user id.
 */
const { id } = defineProps<{
    id?: string;
}>();

/**
 * User store API and state references.
 */
const { watchUser } = useUsersStore();

/**
 * The session, for the `meta.can` rule that gates "History" (`read:AuditLog`). Edit and the
 * access buttons are gated by the row's `actions` instead — a button the backend answers with 403
 * is a button not to show.
 */
const session = useSessionStore();

/**
 * Router instance, for the `hasRoute` check below — `admin` is not a coupling this module's
 * `dependsOn` declares, so the history button's link is guarded rather than assumed.
 */
const router = useRouter();

/**
 * What a 404 or 403 on the routed record does: the Error page, not a page left on its placeholders.
 */
const onMissingRecord = useMissingRecord();

/**
 * The user being displayed, read again whenever the route id changes. Taken by its id, not as the
 * store's selection: a read that fails drops the selection.
 */
const userWatch = watchUser(() => id, { onError: onMissingRecord });

const { data: currentUser } = userWatch;

/**
 * Whether the account never loaded: a later read that fails leaves the one on screen.
 */
const loadFailed = computed(() => !currentUser.value && Boolean(userWatch.error.value));

/**
 * Reads the account again. Never rejects: the watcher reports the failure (`onError`).
 */
const retryLoad = () => userWatch.refetch();

/**
 * The audit-log link the history button offers, for the user currently shown — `undefined`,
 * hiding the button entirely, on a build with no `admin` module. The button's own
 * `session.can('read', 'AuditLog')` check stays alongside it — one answers "does this build even
 * have an audit log", the other "may THIS visitor see it".
 */
const auditLogTo = computed(() =>
    currentUser.value
        ? linkIfRouted(router, 'AuditLog', undefined, { target: currentUser.value.id })
        : undefined
);

/**
 * The link to this user's personal tokens, on the staff list filtered to them: `undefined` on a
 * build with no such module, which hides the button.
 */
const personalTokensTo = computed(() =>
    currentUser.value
        ? linkIfRouted(router, 'PersonalTokensAll', undefined, { owner: currentUser.value.id })
        : undefined
);

/**
 * Hero heading and subheading, role and status chip labels for the routed user.
 */
const { heroTitle, heroDescription, userRole, userStatus } = useUserSummary(
    currentUser,
    () => id,
    'user-target-page.page-title'
);

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The role/active-status writes `UserAccessDialog` confirms below.
 */
const { applyAccessChange } = useUsersStore();

/**
 * `UserAccessDialog`'s open state, target and picker options, plus the promise-returning
 * `request()` this page's "Manage access" button awaits — see `use-user-access-dialog.ts`.
 */
const {
    isOpen: accessDialogOpen,
    target: accessDialogTarget,
    options: accessDialogOptions,
    request: requestAccessChange,
    confirm: confirmAccessChange,
    cancel: cancelAccessChange
} = useUserAccessDialog();

/**
 * This action's own blocked state: a failed access change is shown inline by the page, not as a toast.
 */
const {
    message: accessError,
    report: reportAccessError,
    clear: clearAccessError
} = useBlockingError();

/**
 * Whether the page was left while a change was still travelling.
 */
const pageGone = usePageGone();

/**
 * Opens `UserAccessDialog` for the currently loaded user and, once confirmed, sends only the
 * fields that actually changed — see `UserAccessDialog.vue`'s own note on why an unchanged `role`
 * must never reach the role door.
 *
 * @returns A promise settling once the dialog closes and, if accepted, the update has finished; a
 *  failure blocks this action in place ({@link accessError}).
 */
const handleManageAccess = () => {
    const target = currentUser.value;
    if (!target) return;
    return requestAccessChange({
        id: target.id,
        name: target.username,
        role: target.role,
        active: target.active,
        actions: target.actions
    }).then((result) => {
        if (!result) return;
        clearAccessError();
        return applyAccessChange(target.id, result)
            .then(() => addMessage(t('user-target-page.success-access-update')))
            .catch((error: unknown) =>
                // Once the page is gone, the toast has to name the action.
                reportAccessError(
                    error,
                    pageGone() ? t('user-target-page.error-access') : undefined
                )
            );
    });
};

/**
 * The analytics consent tile's value: the answer, with the date it was given when there is one.
 * `analyticsConsentAt` moves on a refusal too, so it is the date of the answer, never "agreed on".
 * `undefined` when the account has never answered, which hides the tile.
 */
const analyticsConsentText = computed(() => {
    const user = currentUser.value;
    if (user?.analyticsConsent === undefined) return undefined;
    const answer = t(
        user.analyticsConsent
            ? 'user-target-page.value-consent-yes'
            : 'user-target-page.value-consent-no'
    );
    return user.analyticsConsentAt
        ? t('user-target-page.value-consent-dated', {
              answer,
              date: formatDateTime(user.analyticsConsentAt)
          })
        : answer;
});

/**
 * The rows of the aside summary card: identity and timestamps, formatted for display.
 */
const asideFields = computed<DetailFieldRow[]>(() => [
    {
        label: t('user-target-page.label-created-at'),
        value: formatDateTime(currentUser.value?.createdAt),
        icon: Calendar
    },
    {
        label: t('user-target-page.label-updated-at'),
        value: formatDateTime(currentUser.value?.updatedAt),
        icon: Clock
    }
]);
</script>

<template>
    <div id="user-target">
        <ItemDetailLayout accent="secondary" :failed="loadFailed" @retry="retryLoad">
            <template #hero>
                <ItemDetailHero
                    :title="heroTitle"
                    :description="heroDescription"
                    :eyebrow="currentUser?.id"
                    :has-image="true"
                    :image-url="currentUser?.imageUrl"
                    :thumbnail-url="currentUser?.thumbnailUrl"
                    :image-alt="t('user-target-page.image-alt', { name: heroTitle })"
                />
            </template>

            <template #stats>
                <CardMaterialStat
                    :title="t('user-target-page.label-email')"
                    :value="formatText(currentUser?.email)"
                />
                <CardMaterialStat
                    :title="t('user-target-page.label-role')"
                    :value="userRole"
                    accent="secondary"
                />
                <CardMaterialStat
                    :title="t('user-target-page.label-active')"
                    :value="userStatus"
                    accent="tertiary"
                />
            </template>

            <CardDetail :title="t('generic.details')">
                <div v-if="currentUser" class="grid gap-4 sm:grid-cols-2">
                    <ItemDetailField
                        :label="t('user-target-page.label-id')"
                        :value="currentUser.id"
                        :icon="Hash"
                    />
                    <ItemDetailField
                        :label="t('user-target-page.label-username')"
                        :value="currentUser.username"
                        :icon="User"
                    />
                    <ItemDetailField
                        :label="t('user-target-page.label-email')"
                        :value="currentUser.email"
                        :icon="Mail"
                    />
                    <ItemDetailField :label="t('user-target-page.label-role')" :icon="Shield">
                        <v-chip variant="tonal" color="secondary" class="font-semibold">
                            {{ userRole }}
                        </v-chip>
                    </ItemDetailField>
                    <ItemDetailField :label="t('user-target-page.label-active')" :icon="Circle">
                        <v-chip variant="tonal" color="secondary" class="font-semibold">
                            {{ userStatus }}
                        </v-chip>
                    </ItemDetailField>
                    <ItemDetailField
                        :label="t('user-target-page.label-updated-at')"
                        :value="formatDateTime(currentUser.updatedAt)"
                        :icon="Clock"
                        full-width
                    />
                    <!-- The list's partial row has no `updatedAt`: without it a verified user would flash "Not verified". -->
                    <ItemDetailField
                        v-if="currentUser.updatedAt"
                        data-test="user-verified"
                        :label="t('user-target-page.label-verified')"
                        :value="
                            currentUser.verifiedAt
                                ? formatDateTime(currentUser.verifiedAt)
                                : t('user-target-page.value-not-verified')
                        "
                        :icon="MailCheck"
                    />
                    <ItemDetailField
                        v-if="currentUser.locale"
                        data-test="user-locale"
                        :label="t('user-target-page.label-locale')"
                        :value="
                            languageLabel(currentUser.locale, locale, {
                                t: (key) => t(key),
                                te: (key) => i18n.te(key)
                            })
                        "
                        :icon="Languages"
                    />
                    <ItemDetailField
                        v-if="currentUser.purgeAt"
                        data-test="user-erases-on"
                        :label="t('user-target-page.label-erases-on')"
                        :value="formatDeadline(currentUser.purgeAt)"
                        :icon="Trash2"
                    />
                    <ItemDetailField
                        v-if="currentUser.twoFactorEnabledAt"
                        data-test="user-two-factor-since"
                        :label="t('user-target-page.label-two-factor')"
                        :value="formatDateTime(currentUser.twoFactorEnabledAt)"
                        :icon="KeyRound"
                    />
                    <ItemDetailField
                        v-if="currentUser.termsAcceptedAt && currentUser.termsVersion"
                        data-test="user-terms"
                        :label="t('user-target-page.label-terms')"
                        :value="
                            t('user-target-page.value-terms', {
                                version: currentUser.termsVersion,
                                date: formatDateTime(currentUser.termsAcceptedAt)
                            })
                        "
                        :icon="FileCheck"
                    />
                    <ItemDetailField
                        v-if="analyticsConsentText"
                        data-test="user-analytics-consent"
                        :label="t('user-target-page.label-analytics')"
                        :value="analyticsConsentText"
                        :icon="ChartColumn"
                    />
                </div>
                <p v-else class="m-0 opacity-75">{{ t('generic.loading-state') }}</p>
            </CardDetail>

            <template #aside>
                <RecordAsideCard
                    :title="heroTitle"
                    :description="heroDescription"
                    accent="secondary"
                    :fields="asideFields"
                >
                    <template #icon><User :size="28" /></template>
                </RecordAsideCard>
            </template>

            <template #actions>
                <v-btn
                    v-if="currentUser?.actions?.update"
                    color="secondary"
                    data-test="user-go-to-edit"
                    :to="routerLinkI18n({ name: 'UserEdit', params: { id: currentUser.id } })"
                >
                    {{ t('user-target-page.button-go-to-edit') }}
                </v-btn>
                <v-btn variant="tonal" :to="routerLinkI18n({ name: 'UsersList' })">
                    {{ t('user-target-page.button-go-to-list') }}
                </v-btn>
                <v-btn
                    v-if="auditLogTo && session.can('read', 'AuditLog')"
                    variant="tonal"
                    data-test="user-history"
                    :to="routerLinkI18n(auditLogTo)"
                >
                    {{ t('user-target-page.button-history') }}
                </v-btn>
                <v-btn
                    v-if="personalTokensTo && session.can('readAll', 'PersonalToken')"
                    variant="tonal"
                    data-test="user-personal-tokens"
                    :to="routerLinkI18n(personalTokensTo)"
                >
                    {{ t('user-target-page.button-personal-tokens') }}
                </v-btn>
                <div
                    v-if="
                        currentUser?.actions?.assignRole ||
                        currentUser?.actions?.activate ||
                        currentUser?.actions?.deactivate
                    "
                    class="flex flex-col gap-2"
                >
                    <v-btn
                        variant="tonal"
                        color="secondary"
                        data-test="user-manage-access"
                        @click="handleManageAccess"
                    >
                        {{ t('user-target-page.button-manage-access') }}
                    </v-btn>
                    <InlineErrorAlert :message="accessError" data-test="user-manage-access-error" />
                </div>
            </template>
        </ItemDetailLayout>

        <UserAccessDialog
            v-model="accessDialogOpen"
            :target="accessDialogTarget"
            :options="accessDialogOptions"
            @confirm="confirmAccessChange"
            @cancel="cancelAccessChange"
        />
    </div>
</template>
