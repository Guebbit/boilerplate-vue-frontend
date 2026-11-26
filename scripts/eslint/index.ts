/**
 * Project-local rules for the design system.
 *
 * Why they live here and not in a published plugin: they are about THIS repo's conventions and
 * have exactly one consumer. One file per rule, so each can be unit-tested with `RuleTester` — see
 * `tests/unit/scripts/eslint/`. The paired backend keeps the same layout in `scripts/eslint/`.
 */
import { commentLinks } from './comment-links';
import { fieldAutofill } from './field-autofill';
import { imgDimensions } from './img-dimensions';
import { maxDepthThroughClosures } from './max-depth-through-closures';
import { mobileStrategy } from './mobile-strategy';
import { navigationIsALink } from './navigation-is-a-link';
import { noHoverOnly } from './no-hover-only';
import { noNumberInput } from './no-number-input';
import { submitButton } from './submit-button';
import { templateDirectiveDescription } from './template-directive-description';
import { themeToken } from './theme-token';

/** The plugin's rule table: rule name (as used in `eslint.config.ts`) to implementation. */
export default {
    'comment-links': commentLinks,
    'field-autofill': fieldAutofill,
    'img-dimensions': imgDimensions,
    'max-depth-through-closures': maxDepthThroughClosures,
    'mobile-strategy': mobileStrategy,
    'navigation-is-a-link': navigationIsALink,
    'no-hover-only': noHoverOnly,
    'no-number-input': noNumberInput,
    'submit-button': submitButton,
    'template-directive-description': templateDirectiveDescription,
    'theme-token': themeToken
};
