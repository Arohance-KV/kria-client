import { afterEach, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { mockMotion } from '@/test/site';
import { useGsap } from './motion';

afterEach(() => vi.restoreAllMocks());

function Probe({ setup, fn }: { setup?: () => void; fn?: () => void }) {
    const ref = useRef<HTMLDivElement>(null);
    const animate = useGsap(ref, setup);
    useEffect(() => { if (fn) animate(fn); }, [animate, fn]);
    return (
        <div>
            <div ref={ref}><div className="box" data-testid="in" /></div>
            <div className="box" data-testid="out" />
        </div>
    );
}

const hide = () => { gsap.set('.box', { opacity: 0 }); };

it('runs nothing under reduced motion', () => {
    mockMotion(true);
    const setup = vi.fn(hide);
    const fn = vi.fn(hide);
    const { container } = render(<Probe setup={setup} fn={fn} />);
    expect(setup).not.toHaveBeenCalled();
    expect(fn).not.toHaveBeenCalled();
    expect(container.querySelector('[style*="opacity"]')).toBeNull();
});

it('scopes selectors to the section and reverts on unmount', () => {
    mockMotion(false);
    const { getByTestId, unmount } = render(<Probe setup={hide} />);
    const inside = getByTestId('in');
    expect(inside.style.opacity).toBe('0');
    expect(getByTestId('out').style.opacity).toBe('');
    unmount();
    expect(inside.style.opacity).toBe('');
});

it('runs tweens that follow state changes when motion is on', () => {
    mockMotion(false);
    const fn = vi.fn(hide);
    const { getByTestId } = render(<Probe fn={fn} />);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(getByTestId('in').style.opacity).toBe('0');
    expect(getByTestId('out').style.opacity).toBe('');
});
