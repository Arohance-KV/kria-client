import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { useRef } from 'react';
import { onScreen, stubIO } from '@/test/site';
import { useLoop } from './useLoop';

function Ticker({ step }: { step: () => number }) {
    const ref = useRef<HTMLDivElement>(null);
    useLoop(ref, step, 1000);
    return <div ref={ref} />;
}

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const tabHidden = (hidden: boolean) => {
    Object.defineProperty(document, 'visibilityState', { value: hidden ? 'hidden' : 'visible', configurable: true });
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
};

beforeEach(() => { vi.useFakeTimers(); stubIO(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); tabHidden(false); });

it('waits until its section is on screen', () => {
    const step = vi.fn(() => 500);
    render(<Ticker step={step} />);
    advance(10_000);
    expect(step).not.toHaveBeenCalled();
    onScreen(true);
    advance(1000);
    expect(step).toHaveBeenCalledTimes(1);
    advance(500);
    expect(step).toHaveBeenCalledTimes(2);
});

it('pauses off screen and in a hidden tab, then resumes', () => {
    const step = vi.fn(() => 500);
    render(<Ticker step={step} />);
    onScreen(true);
    advance(1000);
    expect(step).toHaveBeenCalledTimes(1);
    onScreen(false);
    advance(10_000);
    expect(step).toHaveBeenCalledTimes(1);
    onScreen(true);
    advance(1000);
    expect(step).toHaveBeenCalledTimes(2);
    tabHidden(true);
    advance(10_000);
    expect(step).toHaveBeenCalledTimes(2);
    tabHidden(false);
    advance(1000);
    expect(step).toHaveBeenCalledTimes(3);
});

it('stops when the page goes away', () => {
    const step = vi.fn(() => 500);
    const { unmount } = render(<Ticker step={step} />);
    onScreen(true);
    unmount();
    advance(10_000);
    expect(step).not.toHaveBeenCalled();
});
