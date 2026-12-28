/**
 * @module
 * Locales — domain layer. Pure rules, lint-guaranteed free of Vue, Pinia, axios and every tier.
 * @see docs/understand/domain-layer.md
 */

export {
    keepTypedSince,
    reconcileDrafts,
    toUpdateEntityTranslationsBody
} from './translation-drafts';
export type { TranslationDrafts } from './translation-drafts';
