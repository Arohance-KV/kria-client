import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getAppLenis } from '@/context/LenisContext';

gsap.registerPlugin(ScrollTrigger);

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

/**
 * Runs a section's GSAP setup once, scoped to `scope` (selector strings only match inside it),
 * and only when the visitor allows motion. Everything it made is reverted on unmount, so a
 * route change leaves no tweens or ScrollTriggers behind. If `setup` returns a function, that
 * is its cleanup (for event listeners).
 *
 * Returns `animate(fn)` for tweens that follow state changes: it runs `fn` in the same scope,
 * and does nothing under reduced motion or after unmount.
 */
export function useGsap(scope: RefObject<HTMLElement | null>, setup?: () => void | (() => void)) {
    const ctx = useRef<gsap.Context | null>(null);
    const setupOnMount = useRef(setup);

    useLayoutEffect(() => {
        const el = scope.current ?? undefined;
        const mm = gsap.matchMedia(el);
        const run = setupOnMount.current;
        if (run) mm.add(MOTION_OK, () => run());
        ctx.current = gsap.context(() => {}, el);
        // Lenis moves the window itself; keep ScrollTrigger in step with its frames.
        const offLenis = getAppLenis()?.on('scroll', ScrollTrigger.update);
        let live = true;
        document.fonts?.ready?.then(() => { if (live) ScrollTrigger.refresh(); });
        return () => {
            live = false;
            offLenis?.();
            mm.revert();
            ctx.current?.revert();
            ctx.current = null;
        };
    }, [scope]);

    return useCallback((fn: () => void) => {
        if (ctx.current && window.matchMedia(MOTION_OK).matches) ctx.current.add(fn);
    }, []);
}
