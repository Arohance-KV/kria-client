// Test helpers for the public site's motion: a controllable reduced-motion setting
// and an IntersectionObserver whose entries the test fires by hand.
import { act } from '@testing-library/react';
import { vi } from 'vitest';

const realMatchMedia = window.matchMedia.bind(window);

/** Sets prefers-reduced-motion; every other media query still goes to happy-dom. */
export function mockMotion(reduce: boolean) {
    vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => !q.includes('prefers-reduced-motion') ? realMatchMedia(q) : ({
        // "prefers-reduced-motion" itself contains "reduce", so match on the value.
        matches: q.includes(reduce ? ': reduce' : ': no-preference'),
        media: q,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
    }) as MediaQueryList);
}

export class FakeIO {
    static last: FakeIO;
    constructor(public cb: IntersectionObserverCallback) { FakeIO.last = this; }
    observe() {}
    unobserve() {}
    disconnect() {}
}

export function stubIO() {
    vi.stubGlobal('IntersectionObserver', FakeIO);
}

export function onScreen(on: boolean, target?: Element) {
    act(() => FakeIO.last.cb(
        [{ isIntersecting: on, target } as unknown as IntersectionObserverEntry],
        FakeIO.last as unknown as IntersectionObserver,
    ));
}
