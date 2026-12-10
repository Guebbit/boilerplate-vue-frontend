/**
 * @module
 * `useFocusTooltip` — a nav tooltip opens on keyboard focus only, and closes one task AFTER the
 * blur, never inside it: a close inside the blur makes Vuetify hand focus back to the button, and
 * Tab could not leave the top bar.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useFocusTooltip } from '@/app/components/use-focus-tooltip.ts';
import { asStub } from '../../support/stub.ts';

/** A `focus` event on a real element that reports the given `:focus-visible` state. */
const focusEvent = (focusVisible: boolean) => {
    const target = document.createElement('button');
    vi.spyOn(target, 'matches').mockImplementation(
        (selector) => selector === ':focus-visible' && focusVisible
    );
    return asStub<FocusEvent>({ target });
};

describe('useFocusTooltip', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('opens on a keyboard focus and stays shut on a pointer focus', () => {
        const { tooltipOpen, openTooltipOnRealFocus } = useFocusTooltip();

        openTooltipOnRealFocus(focusEvent(false));
        expect(tooltipOpen.value).toBe(false);

        openTooltipOnRealFocus(focusEvent(true));
        expect(tooltipOpen.value).toBe(true);
    });

    it('stays shut when the focus target is not an element', () => {
        const { tooltipOpen, openTooltipOnRealFocus } = useFocusTooltip();

        // A focus event can name `window` or `document`, which have no `matches`.
        openTooltipOnRealFocus(asStub<FocusEvent>({ target: document }));

        expect(tooltipOpen.value).toBe(false);
    });

    it('closes after the blur has finished, not during it', () => {
        const { tooltipOpen, openTooltipOnRealFocus, closeTooltip } = useFocusTooltip();
        openTooltipOnRealFocus(focusEvent(true));

        closeTooltip();
        expect(tooltipOpen.value).toBe(true);

        vi.runAllTimers();
        expect(tooltipOpen.value).toBe(false);
    });

    it('lets hover open the tooltip only where the device can hover', () => {
        const matchMedia = vi.fn((query: string) =>
            asStub<MediaQueryList>({
                matches: query === '(hover: hover)',
                addEventListener: () => {},
                removeEventListener: () => {}
            })
        );
        vi.stubGlobal('matchMedia', matchMedia);

        expect(useFocusTooltip().canHover.value).toBe(true);

        vi.stubGlobal('matchMedia', (query: string) =>
            asStub<MediaQueryList>({
                matches: false,
                media: query,
                addEventListener: () => {},
                removeEventListener: () => {}
            })
        );
        expect(useFocusTooltip().canHover.value).toBe(false);
        vi.unstubAllGlobals();
    });
});
