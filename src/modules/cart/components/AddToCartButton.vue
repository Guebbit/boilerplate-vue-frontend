<script setup lang="ts">
/**
 * @module
 * The product page's "add to cart" button, contributed to the `product-actions` slot by this
 * module's manifest — the products module owns the page and never imports the cart. Signed in it
 * writes to the server's cart; as a guest, to the list in the browser. A failure blocks this one
 * action in place (`InlineErrorAlert`) rather than raising a toast.
 */
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import { ShoppingCart } from 'lucide-vue-next';
import { EToastType, useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { Product } from '@types';
import { availabilityOf, shelfStateOf } from '@/modules/products';
import { useCartStore } from '../store';

/**
 * The product the button adds a unit of.
 */
const { product } = defineProps<{
    product: Product;
}>();

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Toast helper for the success message.
 */
const { addMessage } = useNotificationsStore();

/**
 * Whether a visitor is signed in: a signed-in visitor's cart is on the server, a guest's is a list
 * in their own browser.
 */
const session = useSessionStore();

/** The visitor's standing, reactive. */
const { isAuth } = storeToRefs(session);

/**
 * The cart store, and its in-flight flag: the button's own double-click guard. Read off
 * `storeToRefs`, not destructured off the store, so it stays reactive.
 */
const cartStore = useCartStore();

/** The in-flight flag, reactive. */
const { loading } = storeToRefs(cartStore);

/**
 * The shelf as the shopper reads it: `purchasable` and the server's availability. Absent while the
 * availability is loading. A preorder is bought now and ships from its release date, a backorder
 * is bought now and ships by its restock date: the product's chip says so, not this button.
 */
const shelf = computed(() => shelfStateOf(product, availabilityOf(product.id), new Date()));

/**
 * Whether the product is known to be unbuyable (sold out, preorders full, off sale): the button is
 * not offered then, the product's chip says why. Not known yet is not unbuyable.
 */
const unbuyable = computed(
    () =>
        shelf.value === 'out-of-stock' ||
        shelf.value === 'preorders-full' ||
        shelf.value === 'off-sale'
);

/**
 * The action the button offers: "Preorder" for a preorder, "Add to cart" for the rest.
 */
const label = computed(() =>
    t(shelf.value === 'preorder' ? 'add-to-cart-button.preorder' : 'add-to-cart-button.label')
);

/**
 * The button's own blocked state — see docs/understand/request-flow.md.
 */
const { message: error, report: reportError, clear: clearError } = useBlockingError();

/**
 * Adds one unit to a guest's own list, kept in their browser. There is nothing to ask a server, so
 * the only way it fails is a list already full of other products.
 */
const addToGuestCart = () => {
    if (!cartStore.addGuestItem(product.id, 1))
        reportError(new Error(t('add-to-cart-button.guest-full')));
    // Stock held the add back (the guest cart clamps from the availability store): say so.
    else if (cartStore.lineWarnings[product.id])
        addMessage(t('add-to-cart-button.not-added'), EToastType.WARNING);
    else addMessage(t('add-to-cart-button.success'));
};

/**
 * Adds one unit to the cart. `POST /cart/items` is "add": the server grows a line the shopper already
 * has, so no read-then-increment happens here: the quantity added is never computed from a local
 * copy of the cart. A guest's list grows the same way, locally.
 *
 * @returns Nothing; a failure blocks the button in place ({@link error}).
 */
const handleAddToCart = () => {
    clearError();
    if (!isAuth.value) {
        addToGuestCart();
        return;
    }
    cartStore
        .addCartItem(product.id, 1)
        .then((answer) =>
            // The server clamped it (the line already holds all that can be bought): say so.
            answer?.warnings
                ? addMessage(t('add-to-cart-button.not-added'), EToastType.WARNING)
                : addMessage(t('add-to-cart-button.success'))
        )
        .catch(reportError);
};
</script>

<template>
    <div v-if="!unbuyable" class="flex flex-col gap-2">
        <!-- Disabled while the availability is not known yet, so the row does not jump when it lands. -->
        <v-btn
            color="primary"
            data-test="add-to-cart"
            :disabled="shelf === undefined || loading"
            @click="handleAddToCart"
        >
            <ShoppingCart :size="18" class="mr-1" aria-hidden="true" />
            {{ label }}
        </v-btn>
        <InlineErrorAlert :message="error" data-test="add-to-cart-error" />
    </div>
</template>
