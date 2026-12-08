import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { SiteLayout } from './SiteLayout';

// happy-dom has no layout, so record which element was asked to scroll into view.
const scrolled = vi.fn();
const original = Element.prototype.scrollIntoView;
beforeEach(() => { scrolled.mockClear(); Element.prototype.scrollIntoView = scrolled; });
afterEach(() => { Element.prototype.scrollIntoView = original; });

it('scrolls to the hash section', async () => {
    const user = userEvent.setup();
    render(
        <MemoryRouter initialEntries={['/#organisers']}>
            <SiteLayout>
                <section id="organisers" />
                <section id="how" />
            </SiteLayout>
        </MemoryRouter>,
    );
    expect(scrolled.mock.contexts[0]).toBe(document.getElementById('organisers'));

    await user.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'How it works' }));
    expect(scrolled.mock.contexts[scrolled.mock.contexts.length - 1]).toBe(document.getElementById('how'));
});
