import { useEffect, useRef, type RefObject } from 'react';

/**
 * Calls `step` after `firstDelay` ms, then again after each delay `step` returns, but only
 * while `target` is on screen and the tab is visible. Pausing drops the pending call;
 * resuming starts again from `firstDelay`. Used for the home page's ticking example numbers.
 */
export function useLoop(target: RefObject<Element | null>, step: () => number, firstDelay: number) {
    const latest = useRef(step);
    useEffect(() => { latest.current = step; });

    useEffect(() => {
        const el = target.current;
        if (!el) return;
        let onScreen = false;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const stop = () => { clearTimeout(timer); timer = undefined; };
        const tick = () => { timer = setTimeout(tick, latest.current()); };
        const sync = () => {
            const run = onScreen && document.visibilityState === 'visible';
            if (!run) stop();
            else if (timer === undefined) timer = setTimeout(tick, firstDelay);
        };
        const io = new IntersectionObserver(entries => {
            onScreen = entries[entries.length - 1].isIntersecting;
            sync();
        });
        io.observe(el);
        document.addEventListener('visibilitychange', sync);
        return () => {
            io.disconnect();
            document.removeEventListener('visibilitychange', sync);
            stop();
        };
    }, [target, firstDelay]);
}
