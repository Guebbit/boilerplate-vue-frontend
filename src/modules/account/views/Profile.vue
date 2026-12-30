<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProfilePage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The profile page: composes the record-edit form with the avatar/password/2FA/sessions/
 * delete panels as siblings, each owning its own store slice, plus whatever panels other modules
 * contribute to the `profile-sections` slot (the address book). `applyLanguagePreference`
 * re-enters the route under the saved language after a save, mirroring the header's language
 * switcher — routing only, so the locale guard is what actually loads and activates it.
 *
 * Panel order is deliberate: the most destructive control (`ProfileDeleteAccount`) sits LAST, so
 * nobody reaches it on the way to the password form or the sessions list.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { supportedLanguages } from '@/i18n';
import { isDraftLanguage } from '@/infrastructure/locale-overrides.ts';
import { languageOptionsFor } from '@/i18n/language-label.ts';
import { useAccountProfileStore } from '../stores/profile.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { holdWhileSubmitting } from '@/ui/composables/use-hold-while-submitting.ts';
import { usersSchema } from '@/modules/users';
import ProfileAvatar from '../components/ProfileAvatar.vue';
import ProfilePasswordChange from '../components/ProfilePasswordChange.vue';
import ProfileTwoFactor from '../components/ProfileTwoFactor.vue';
import ProfileConnectedAccounts from '../components/ProfileConnectedAccounts.vue';
import ProfileDeleteAccount from '../components/ProfileDeleteAccount.vue';
import ProfileSessions from '../components/ProfileSessions.vue';
import ProfileExportData from '../components/ProfileExportData.vue';
import ProfileAbout from '../components/ProfileAbout.vue';
import ProfilePermissions from '../components/ProfilePermissions.vue';
import { toRequestBody } from '@/infrastructure/utils/forms.ts';
import { absentIs, isAnswered } from '@/infrastructure/utils/errors.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useStaleRecord } from '@/infrastructure/utils/use-stale-record.ts';
import { emailVerifyResendRetryAfter } from '../email-verification.ts';
import { useCountdown } from '../composables/use-countdown.ts';
import { useSlot } from '@/kernel/slots.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';

/**
 * Translation function, and the currently active locale code.
 */
const i18n = useI18n();

/** The translator and the viewing locale; `te` is read off `i18n` inside an arrow. */
const { t, locale } = i18n;

/**
 * Panels other modules contribute to the grid below the form, rendered in module order.
 */
const profileSections = useSlot('profile-sections');

/**
 * Router instance, for the navigations this file performs.
 */
const router = useRouter();

/**
 * Current route, read for its params, query and name.
 */
const route = useRoute();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Profile logic
 */
const {
    updateProfile,
    requestEmailChange,
    cancelPendingEmailChange,
    resendPendingEmail,
    fetchProfile
} = useAccountProfileStore();

/**
 * The signed-in visitor's profile record.
 */
const { profile, savingProfile, changingPendingEmail } = storeToRefs(useAccountProfileStore());

/*
 * The record this page edits, loaded by this page. The session restore only fills the shell's
 * viewer projection, so on a hard reload of /profile the store held no record at all: the form
 * mounted empty, and the first save failed validation on fields the visitor never emptied.
 *
 * The store's read has no id, so it always asks the server.
 * That fresh GET /account read holds the ETag the first save sends back.
 * The login answer carries none.
 */
onMounted(fetchProfile);

/**
 * The fields of the record this form edits: what `PATCH /account` accepts from the owner.
 */
interface ProfileForm {
    username?: string;
    /**
     * Preferred language, a tag from {@link supportedLanguages}. Part of the record rather than a
     * UI-only field: `PATCH /account` accepts it, and `Login.vue` reads it back to open the next
     * session in the language this visitor asked for.
     */
    locale?: string;
    phone?: string;
    website?: string;
    /**
     * GDPR Art. 7(3) withdrawal switch. Signup only ever asks once and never lets it change
     * afterward — this is the other half, so consent stays as revocable as it was given.
     * `undefined` until the record loads, rendered off like every other field before hydration.
     */
    analyticsConsent?: boolean;
}

/**
 * Validation schema of the form: the rules of the fields it has. The address is not one of them.
 */
const profileSchema = usersSchema.pick({ username: true, phone: true, website: true });

/**
 * The `<form>` itself, so `useStructureFormValidation` can focus the first invalid field
 * on submit.
 */
const formElement = ref<HTMLFormElement>();

/**
 * Form state, error surface and submit handler, from the toolkit's form validation.
 */
const formState = useStructureFormValidation<ProfileForm>({}, profileSchema, {
    formElement,
    revalidateOn: locale,
    onInvalid: () => addMessage(t('generic.fix-errors'))
});

const {
    form,
    formErrors,
    showFormErrors: showErrors,
    isDirty,
    resetForm,
    handleSubmit,
    applyServerErrors
} = formState;

/**
 * The session, read for the leave guard: a forced sign-out is not a choice to leave.
 */
const session = useSessionStore();

/**
 * Warns before typed profile values are lost to a navigation. No `markSaved`: a save re-baselines
 * the form, so words typed while it travelled stay unsaved and still ask.
 */
useLeaveGuard(isDirty, () => session.isAuth);

/**
 * The consent store: what the account and this browser each answered about statistics.
 */
const consent = useAnalyticsConsentStore();

/**
 * The statistics banner's answer is this person's own, not a colleague's change: a form with
 * unsaved words takes it too, or the record that follows would read as changed under them.
 */
consent.$onAction(({ name }) => {
    if ((name === 'grant' || name === 'deny') && isDirty.value)
        form.value.analyticsConsent = name === 'grant';
});

/**
 * The statistics switch, where the focus goes when "Say no here too" leaves the page.
 */
const consentSwitch = useTemplateRef<{ $el: HTMLElement }>('consent-switch');

/**
 * The "Say no here too" button, on screen only while this browser disagrees with the account.
 */
const denyButton = useTemplateRef<{ $el: HTMLElement }>('deny-button');

/**
 * Makes this browser say no too.
 */
const denyBrowserToo = () => {
    // Asked before the button leaves: a person who did not hold it keeps their place.
    if (denyButton.value?.$el === document.activeElement)
        consentSwitch.value?.$el.querySelector('input')?.focus();
    consent.denyBrowserToo();
};

/**
 * The header's language switch saves the pick by itself (`locale-preference.ts`), so it is this
 * person's own too: a form with unsaved words takes it. A draft language is saved nowhere. While a
 * save travels the form is left alone, as what was sent must still match it.
 */
watch(locale, (tag) => {
    if (isDirty.value && !formState.isSubmitting.value && !isDraftLanguage(tag))
        form.value.locale = tag;
});

/**
 * Fills the form from the record, and again when the record changes under it, but never over words
 * not saved yet.
 */
const { conflict, saved, refused } = holdWhileSubmitting(
    formState,
    () =>
        profile.value
            ? {
                  username: profile.value.username,
                  locale: profile.value.locale ?? undefined,
                  phone: profile.value.phone ?? undefined,
                  website: profile.value.website ?? undefined,
                  analyticsConsent: profile.value.analyticsConsent
              }
            : undefined,
    () => profile.value?.id,
    // A save thought lost was taken: say so, and drop what its error left on screen.
    () => {
        clearStale();
        clearSaveError();
        addMessage(t('profile-page.success-update'));
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- never rejects
        applyLanguagePreference(profile.value?.locale);
    }
);

/**
 * The languages this build can switch to, named in the language currently on screen.
 */
const languageOptions = computed(() =>
    languageOptionsFor(locale.value, { t: (key) => t(key), te: (key) => i18n.te(key) })
);

/**
 * Re-enters the current route in the language the saved record now carries.
 *
 * ROUTING ONLY, deliberately — the same pattern `AppLanguageSwitcher.vue` documents:
 * `localeChoice` is what loads the dictionary (bundle plus any edited overrides) and activates the
 * language, off the `:locale` param this re-enters on. Switching the i18n runtime here FIRST would
 * make every switch look like no switch at all to the guard, which decides by comparing the param
 * against whatever is already active.
 *
 * @param saved - The locale on the freshly saved record.
 * @returns A promise resolving once the URL carries the new locale; immediately when the choice
 *  did not change. Never rejects — a failed re-entry must not report a saved profile as an error.
 */
const applyLanguagePreference = (saved?: string | null) =>
    typeof saved === 'string' && saved !== locale.value && supportedLanguages.includes(saved)
        ? router
              .replace({
                  params: { ...route.params, locale: saved },
                  query: route.query
              })
              .then(() => undefined)
              .catch(() => undefined)
        : Promise.resolve();

/**
 * This save's own blocked state — a failed `PATCH /account` lands here instead of a toast, next to
 * the button the visitor just pressed.
 */
const {
    message: saveError,
    type: saveErrorType,
    report: reportSaveError,
    warn: warnSave,
    clear: clearSaveError
} = useBlockingError();

/**
 * The profile changed (another device, another tab) since this page loaded it: a save answered
 * 412, or a re-read moved a field under unsaved words. "Reload latest" drops those words for the
 * server's copy, read past the store's cache, which also refreshes the `ETag` the next save sends
 * (`infrastructure/http/etag.ts`).
 */
const {
    isStale,
    handle: handleStaleSave,
    reloadLatest,
    clear: clearStale
} = useStaleRecord(
    { warn: warnSave, clear: clearSaveError },
    () => fetchProfile(true).then(() => resetForm()),
    conflict
);

/**
 * Validates and saves the profile changes — the fields a user owns. Role and account state
 * belong to the admin endpoints, and the password to its own flow below.
 *
 * @returns A promise resolving once the update settles: success is a toast, a failure blocks the
 *  form in place ({@link saveError}); on invalid input it returns early and reveals the
 *  validation errors.
 */
const submitForm = () => {
    if (conflict.value) return;
    // Who is saving: the promise outlives the page, and its tail acts only for this person.
    const asked = session.viewer?.id;
    return handleSubmit(() => {
        /**
         * Valid but unchanged, or a save already in flight: nothing to do — the button is disabled
         * in both states, so only a keyboard submit reaches here.
         */
        if (!isDirty.value || savingProfile.value) return;
        clearSaveError();
        clearStale();
        /**
         * No `imageUrl` here, ever: `ProfileAvatar.vue` is the only thing that writes it, through
         * its own request. Sending the loaded value back on every details save would overwrite
         * whatever the avatar panel just wrote and orphan the file it uploaded — see
         * `updateProfile`'s docblock.
         *
         * The baseline is the loaded profile: an untouched `analyticsConsent` is omitted, and an
         * emptied phone or website becomes `null` (the clear) instead of a 422-bound `''`. No
         * `email`: that has its own form below, its own door and its own step-up.
         */
        const { username, locale, phone, website, analyticsConsent } = form.value;
        const sent = { username, locale, phone, website, analyticsConsent };
        return toRequestBody('UpdateAccountBody', sent, profile.value)
            .then((body) => updateProfile(body))
            .then(() => {
                if (session.viewer?.id !== asked) return;
                // The store refetched the record: it is the new start; words typed since stay.
                saved(sent);
                addMessage(t('profile-page.success-update'));
                /**
                 * Last, and on the SAVED record rather than on the form: the language only follows
                 * a preference the server actually accepted.
                 */
                return applyLanguagePreference(profile.value?.locale);
            });
    }).catch((error: unknown) => {
        if (session.viewer?.id !== asked) return;
        // The server said no: nothing of this press was stored.
        if (isAnswered(error) && !absentIs(error, 412, 502, 504)) refused();
        if (handleStaleSave(error)) return;
        applyServerErrors(error, { onUnmapped: () => reportSaveError(error) });
    });
};

/**
 * The pending-email resend/cancel actions' own blocked state — kept separate from
 * {@link saveError} since neither action touches anything the profile form validates.
 */
const {
    message: pendingEmailError,
    report: reportPendingEmailError,
    clear: clearPendingEmailError
} = useBlockingError();

/**
 * When the Resend button may be pressed again, in epoch ms — always the server's number
 * (`resendAfter`, or a 429's `retryAfter`) added to now, never a window chosen here.
 */
const resendAvailableAt = ref<number>();

/**
 * Whole seconds left before the Resend button re-enables; zero means it may be pressed.
 */
const { secondsLeft: resendCooldown } = useCountdown(resendAvailableAt);

/**
 * Starts the Resend countdown from the server's number.
 *
 * @param seconds - The cooldown to wait; zero or less clears it.
 */
const startResendCooldown = (seconds: number) => {
    resendAvailableAt.value = seconds > 0 ? Date.now() + seconds * 1000 : undefined;
};

/**
 * Asks for the pending-email confirmation link again — `POST /account/email-change/resend`.
 *
 * The backend mails the NEW address only and revokes the link already delivered, so exactly one
 * stays live. The old address is not told again: it heard of the request once.
 *
 * @returns A promise resolving once the request settles; success is toasted and the button counts
 *  down the server's `resendAfter`. A failure blocks in place ({@link pendingEmailError}); a 429
 *  inside the cooldown (the first press right after the change was requested, whose own mail
 *  started it) counts down ITS `retryAfter` instead.
 */
const resendPendingEmailLink = () => {
    if (!profile.value?.pendingEmail || changingPendingEmail.value) return;
    clearPendingEmailError();
    return resendPendingEmail()
        .then((resendAfter) => {
            startResendCooldown(resendAfter);
            addMessage(t('profile-page.pending-email-resent'));
        })
        .catch((error: unknown) => {
            startResendCooldown(emailVerifyResendRetryAfter(error) ?? 0);
            reportPendingEmailError(error);
        });
};

/**
 * The address typed into the email-change form, apart from the details form: it is a request of
 * its own (`POST /account/email-change`), not a field of the profile.
 */
const newEmail = ref('');

/**
 * Asks to move the account to {@link newEmail} — `POST /account/email-change`.
 *
 * Always behind a fresh session (an armed account also a code): a stale one is answered by the
 * shell's step-up dialog and the call retried, so a rejection reaching here is a real refusal.
 *
 * @returns A promise resolving once the request settles; success is toasted, the field cleared and
 *  `pendingEmail` shows. A failure (the current or pending address, one another account holds,
 *  asking again inside the minute) blocks in place ({@link pendingEmailError}).
 */
const submitEmailChange = () => {
    const email = newEmail.value.trim();
    if (!email || changingPendingEmail.value) return;
    clearPendingEmailError();
    return requestEmailChange(email)
        .then(() => {
            newEmail.value = '';
            addMessage(t('profile-page.email-change-requested'));
        })
        .catch((error: unknown) => reportPendingEmailError(error));
};

/**
 * Cancels the pending email change through its own endpoint — `DELETE /account/email-change`.
 * Asking for the current address is a 409, not a cancel, so nothing else can drop a change in
 * flight by accident.
 *
 * @returns A promise resolving once the request settles; success is toasted, a failure blocks in
 *  place ({@link pendingEmailError}).
 */
const cancelPendingEmail = () => {
    if (!profile.value?.pendingEmail || changingPendingEmail.value) return;
    clearPendingEmailError();
    return cancelPendingEmailChange()
        .then(() => addMessage(t('profile-page.pending-email-canceled')))
        .catch((error) => reportPendingEmailError(error));
};
</script>

<template>
    <div id="profile-page">
        <v-card class="narrow-column max-w-xl p-8">
            <ProfileAvatar />

            <form ref="formElement" novalidate @submit.prevent="submitForm">
                <v-text-field
                    v-model="form.username"
                    type="text"
                    autocomplete="username"
                    data-test="profile-username"
                    :label="t('profile-page.label-username')"
                    v-bind="fieldErrorProps(showErrors ? formErrors.username : [])"
                    class="mb-2"
                />
                <v-text-field
                    v-model="form.phone"
                    type="tel"
                    autocomplete="tel"
                    data-test="profile-phone"
                    :label="t('profile-page.label-phone')"
                    v-bind="fieldErrorProps(showErrors ? formErrors.phone : [])"
                    class="mb-2"
                />
                <v-text-field
                    v-model="form.website"
                    type="url"
                    autocomplete="url"
                    data-test="profile-website"
                    :label="t('profile-page.label-website')"
                    v-bind="fieldErrorProps(showErrors ? formErrors.website : [])"
                    class="mb-2"
                />
                <v-select
                    v-model="form.locale"
                    :items="languageOptions"
                    :label="t('profile-page.label-language')"
                    :hint="t('profile-page.language-hint')"
                    :persistent-hint="true"
                    data-test="profile-language"
                />
                <v-switch
                    ref="consent-switch"
                    v-model="form.analyticsConsent"
                    :label="t('profile-page.label-analytics-consent')"
                    :hint="t('profile-page.analytics-consent-hint')"
                    :persistent-hint="true"
                    color="primary"
                    data-test="profile-analytics-consent"
                />
                <!-- From the saved answer, not a flip of the switch. "Leave it" hides only the banner's. -->
                <!-- Stays mounted: a live region born with its message is never announced. -->
                <div role="status" aria-live="polite" aria-atomic="true">
                    <div
                        v-if="consent.browserDisagrees"
                        class="mt-2 flex flex-wrap items-center gap-2"
                        data-test="profile-consent-disagreement"
                    >
                        <p class="text-sm">{{ t('analytics-consent.account-says-no') }}</p>
                        <v-btn
                            ref="deny-button"
                            variant="tonal"
                            data-test="profile-consent-deny-browser"
                            @click="denyBrowserToo"
                        >
                            {{ t('analytics-consent.button-deny-browser') }}
                        </v-btn>
                    </div>
                </div>

                <div class="mt-4 flex flex-wrap gap-2">
                    <v-btn
                        type="submit"
                        color="primary"
                        :loading="savingProfile"
                        :disabled="!isDirty || savingProfile || conflict"
                    >
                        {{ t('profile-page.button-submit') }}
                    </v-btn>
                    <v-btn variant="tonal" data-test="profile-reset-form" @click="resetForm">
                        {{ t('profile-page.reset-form') }}
                    </v-btn>
                </div>
                <InlineErrorAlert
                    :message="saveError"
                    :type="saveErrorType"
                    class="mt-4"
                    data-test="profile-form-error"
                />
                <v-btn
                    v-if="isStale"
                    class="mt-2"
                    variant="tonal"
                    color="warning"
                    data-test="profile-reload-latest"
                    :loading="savingProfile"
                    @click="reloadLatest"
                >
                    {{ t('generic.action-reload-latest') }}
                </v-btn>
            </form>

            <v-divider class="my-6" />

            <form novalidate data-test="email-change-form" @submit.prevent="submitEmailChange">
                <v-text-field
                    :model-value="profile?.email"
                    type="email"
                    readonly
                    data-test="profile-email"
                    :label="t('profile-page.label-email')"
                    class="mb-2"
                />
                <v-text-field
                    v-model="newEmail"
                    type="email"
                    autocomplete="email"
                    data-test="profile-new-email"
                    :label="t('profile-page.label-new-email')"
                    class="mb-2"
                />
                <v-btn
                    type="submit"
                    variant="tonal"
                    :disabled="!newEmail.trim() || changingPendingEmail"
                    data-test="profile-email-change-submit"
                >
                    {{ t('profile-page.button-change-email') }}
                </v-btn>
                <div
                    v-if="profile?.pendingEmail"
                    class="mt-3 mb-2 flex flex-wrap items-center gap-2 text-sm opacity-80"
                    data-test="pending-email-notice"
                >
                    <span>
                        {{
                            t('profile-page.pending-email-notice', { email: profile.pendingEmail })
                        }}
                    </span>
                    <v-btn
                        variant="text"
                        size="small"
                        :disabled="changingPendingEmail || resendCooldown > 0"
                        data-test="pending-email-resend"
                        @click="resendPendingEmailLink"
                    >
                        {{
                            resendCooldown > 0
                                ? t('profile-page.pending-email-resend-wait', {
                                      seconds: resendCooldown
                                  })
                                : t('profile-page.pending-email-resend')
                        }}
                    </v-btn>
                    <v-btn
                        variant="text"
                        size="small"
                        :disabled="changingPendingEmail"
                        data-test="pending-email-cancel"
                        @click="cancelPendingEmail"
                    >
                        {{ t('profile-page.pending-email-cancel') }}
                    </v-btn>
                </div>
                <InlineErrorAlert
                    :message="pendingEmailError"
                    class="mb-2"
                    data-test="pending-email-error"
                />
            </form>

            <ProfilePasswordChange />
            <ProfileTwoFactor />
        </v-card>

        <div class="narrow-column mt-6 grid max-w-xl gap-6">
            <ProfileAbout />
            <ProfileConnectedAccounts />
            <ProfileSessions />
            <ProfilePermissions />
            <component :is="section" v-for="(section, index) in profileSections" :key="index" />
            <ProfileExportData />
            <ProfileDeleteAccount />
        </div>
    </div>
</template>
