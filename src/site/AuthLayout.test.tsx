import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthLayout } from './AuthLayout';

// GSAP reads a transform by moving a node with no layout to <html> and back; in happy-dom that
// drops focus from an input inside it, so a test typing during the entrance lost keystrokes.
// Tests run with reduced motion unless they ask for motion (mockMotion in src/test/site.ts).
it('keeps every keystroke typed while the page would be animating in', async () => {
    render(<MemoryRouter><AuthLayout tab="signin"><form><label htmlFor="e">Email<input id="e" /></label></form></AuthLayout></MemoryRouter>);
    const email = screen.getByLabelText('Email');
    // 13 keys at 80 ms span the whole stagger (about 0.9 s).
    await userEvent.setup({ delay: 80 }).type(email, 'ria@kria.test');
    expect(email).toHaveValue('ria@kria.test');
    expect(window.matchMedia('(min-width: 1px)').matches).toBe(true);
}, 10000);
