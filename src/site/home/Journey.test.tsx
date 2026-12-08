import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { mockMotion, onScreen, stubIO } from '@/test/site';
import { Journey } from './Journey';

beforeEach(() => { stubIO(); mockMotion(true); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('switches the phone screen as each step comes into view, even with reduced motion', () => {
    const { container } = render(<Journey />);
    const steps = container.querySelectorAll('.step');
    onScreen(true, steps[1]);
    expect(steps[1]).toHaveClass('on');
    expect(steps[0]).not.toHaveClass('on');
    expect(container.querySelectorAll('.phone')[1]).toHaveClass('on');
    expect(container.querySelector('.bgword')).toHaveTextContent('Record');
});
