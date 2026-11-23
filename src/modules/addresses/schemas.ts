/**
 * @module
 * Zod validation schema for the address-book entry form, with i18n-thunked error messages
 * resolved at parse time. Every length bound is the generated contract constant from `@api/schemas`,
 * never a restated number, so a contract change reaches the form through `npm run gen:api` alone.
 */
import { z } from 'zod';
import { translate } from '@/i18n';
import {
    createAddressBodyLabelMax,
    createAddressBodyFullNameMax,
    createAddressBodyStreetMax,
    createAddressBodyCityMax,
    createAddressBodyZipMax,
    createAddressBodyPhoneMax
} from '@api/schemas';

/**
 * A string capped at a contract length, with the cap named in the message.
 *
 * @param max - The contract's `maxLength`.
 * @returns The schema; empty passes, so presence is the caller's own rule.
 */
const addressText = (max: number) =>
    z.string().max(max, { error: () => translate('addresses.too-long', { max }) });

/**
 * A required address field: non-empty, and within its contract length.
 *
 * @param max - The contract's `maxLength`.
 * @param requiredKey - The translation key naming which field is missing.
 * @returns The schema.
 */
const requiredAddressText = (max: number, requiredKey: string) =>
    addressText(max).min(1, { error: () => translate(requiredKey) });

/**
 * The address-book entry form (`CreateAddressRequest`): five required strings plus an optional label and
 * phone. Add and replace share the contract's bounds, so the add operation's constants stand for
 * both.
 */
export const addressSchema = z.object({
    label: addressText(createAddressBodyLabelMax),
    fullName: requiredAddressText(createAddressBodyFullNameMax, 'addresses.required-full-name'),
    street: requiredAddressText(createAddressBodyStreetMax, 'addresses.required-street'),
    city: requiredAddressText(createAddressBodyCityMax, 'addresses.required-city'),
    zip: requiredAddressText(createAddressBodyZipMax, 'addresses.required-zip'),
    // Picked from an ISO 3166-1 select, so presence is the only rule a visitor can break.
    country: z.string().min(1, { error: () => translate('addresses.required-country') }),
    phone: addressText(createAddressBodyPhoneMax)
});
