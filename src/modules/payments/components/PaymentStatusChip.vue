<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PaymentStatusChip'
};
</script>

<script setup lang="ts">
/**
 * @module
 * A payment's `displayStatus` as a coloured chip. The label is the server's derived status (what a
 * Stripe-style list shows), never recomputed from `status` and `amountRefunded` here: a refund still
 * pending would read as done from the amounts alone.
 */
import { computed } from 'vue';
import type { ThemeColor } from '@/ui/types.ts';
import { useI18n } from 'vue-i18n';
import type { PaymentDisplayStatus } from '@types';

/**
 * The status to show.
 */
const { status } = defineProps<{
    /** `Payment.displayStatus`. */
    status: PaymentDisplayStatus;
}>();

/**
 * Translation function and key check.
 */
const i18n = useI18n();

/**
 * Theme colour per status. `satisfies` makes a status added to the contract fail the type check
 * instead of rendering grey.
 */
const COLORS = {
    incomplete: 'warning',
    pending: 'info',
    succeeded: 'success',
    refund_pending: 'warning',
    partially_refunded: 'secondary',
    refunded: 'secondary',
    failed: 'error',
    canceled: undefined
} satisfies Record<PaymentDisplayStatus, ThemeColor | undefined>;

/**
 * The translated status, or the wire value itself when this build has no wording for it: a newer
 * backend may send a status the contract here does not list yet, and a raw key helps nobody.
 */
const label = computed(() => {
    const key = `payments-list-page.display-status-${status}`;
    return i18n.te(key) ? i18n.t(key) : status;
});
</script>

<template>
    <v-chip
        size="small"
        variant="tonal"
        :color="COLORS[status]"
        class="shrink-0"
        data-test="payment-status"
    >
        {{ label }}
    </v-chip>
</template>
