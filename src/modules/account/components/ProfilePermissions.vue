<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProfilePermissions'
};
</script>

<script setup lang="ts">
/**
 * @module
 * What the account may do, one line per subject, read from the rules the server published. For
 * reading only: it grants nothing, and the server re-checks every write. A subject's name comes from
 * the module that owns it (`permission-subject.<Subject>`), the raw name when none worded it, the
 * same way `figure.<key>` works on the admin overview.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSessionStore } from '@/infrastructure/session.ts';
import { permissionsOf, type PermissionLine } from '../domain/permission-list.ts';
import DefinitionRow from '@/ui/molecules/DefinitionRow.vue';

/**
 * The i18n instance: `t`, and `te` to tell a worded subject from one nobody worded.
 */
const i18n = useI18n();

const { t } = i18n;

/**
 * The session: both rule sets, and whether a staff role still waits for an authenticator app.
 */
const session = useSessionStore();

/**
 * The two groups the page shows, empty ones left out.
 */
const groups = computed(() =>
    [
        { id: 'tenant', lines: permissionsOf(session.tenantAbility.rules) },
        { id: 'platform', lines: permissionsOf(session.platformAbility.rules) }
    ].filter((group) => group.lines.length > 0)
);

/**
 * A subject's name: its owner's wording when it has one, else the subject itself, so a subject this
 * build does not know still shows.
 *
 * @param subject - the subject as the contract spells it
 */
const subjectLabel = (subject: string): string =>
    i18n.te(`permission-subject.${subject}`) ? t(`permission-subject.${subject}`) : subject;

/**
 * The actions of one line as words, "your own only" after the ones that hold for own rows only.
 *
 * @param line - one subject's line
 */
const actionsText = (line: PermissionLine): string =>
    line.actions
        .map(({ action, ownOnly }) =>
            ownOnly
                ? t('profile-permissions.action-own-only', {
                      action: t(`permission-action.${action}`)
                  })
                : t(`permission-action.${action}`)
        )
        .join(', ');
</script>

<template>
    <v-card
        v-if="groups.length > 0 || session.secondFactorRequired"
        class="p-8"
        data-test="profile-permissions"
    >
        <h2 class="mb-1 text-lg font-semibold">{{ t('profile-permissions.title') }}</h2>
        <p class="mb-4 opacity-80">{{ t('profile-permissions.intro') }}</p>
        <p
            v-if="session.secondFactorRequired"
            class="mb-4 text-warning"
            data-test="permissions-second-factor"
        >
            {{ t('profile-permissions.second-factor') }}
        </p>
        <section
            v-for="group in groups"
            :key="group.id"
            class="mb-4"
            :data-test="`permissions-${group.id}`"
        >
            <h3 class="mb-1 font-medium">{{ t(`profile-permissions.group-${group.id}`) }}</h3>
            <dl>
                <DefinitionRow
                    v-for="line in group.lines"
                    :key="line.subject"
                    :label="subjectLabel(line.subject)"
                    data-test="permission-row"
                    :data-subject="line.subject"
                >
                    {{ actionsText(line) }}
                </DefinitionRow>
            </dl>
        </section>
    </v-card>
</template>
