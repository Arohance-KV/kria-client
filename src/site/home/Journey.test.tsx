import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

it('picks a step with the switch', async () => {
    const user = userEvent.setup();
    const { container } = render(<Journey />);
    await user.click(screen.getByRole('button', { name: 'Record' }));
    expect(screen.getByRole('button', { name: 'Record' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'false');
    expect(container.querySelectorAll('.step')[1]).toHaveClass('on');
    expect(container.querySelectorAll('.phone')[1]).toHaveClass('on');
});

it('the switch works from the keyboard, and scrolling past a hidden step keeps the choice', async () => {
    const user = userEvent.setup();
    const { container } = render(<Journey />);
    screen.getByRole('button', { name: 'Step up' }).focus();
    await user.keyboard('{Enter}');
    const steps = container.querySelectorAll('.step');
    expect(steps[2]).toHaveClass('on');
    onScreen(false, steps[0]);
    expect(steps[2]).toHaveClass('on');
});
