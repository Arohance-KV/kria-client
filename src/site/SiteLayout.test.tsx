import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { SiteLayout } from './SiteLayout';

const lenis = vi.hoisted(() => ({ current: null as null | { calls: unknown[]; resize(): void; scrollTo(el: HTMLElement): void; on(): () => void } }));
vi.mock('@/context/LenisContext', () => ({ getAppLenis: () => lenis.current }));

// happy-dom has no layout, so record which element was asked to scroll into view.
const scrolled = vi.fn();
const original = Element.prototype.scrollIntoView;
beforeEach(() => { scrolled.mockClear(); Element.prototype.scrollIntoView = scrolled; });
afterEach(() => { Element.prototype.scrollIntoView = original; lenis.current = null; });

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

// Lenis keeps the last page's scroll limit until it re-measures, so after a client-side
// navigation from a shorter page it stopped short of /#organisers and /#get-app.
it('has Lenis measure the new page before scrolling to the hash', () => {
    const calls: unknown[] = [];
    lenis.current = { calls, resize: () => calls.push('resize'), scrollTo: el => calls.push(`scrollTo #${el.id}`), on: () => () => {} };
    render(<MemoryRouter initialEntries={['/#get-app']}><SiteLayout><section id="get-app" /></SiteLayout></MemoryRouter>);
    expect(calls).toEqual(['resize', 'scrollTo #get-app']);
});

// decodeURIComponent throws on "%" with no escape after it, and nothing catches an effect's error.
it('still renders the page for a hash that is not a valid escape', () => {
    render(<MemoryRouter initialEntries={['/#50%']}><SiteLayout><p>Page body</p></SiteLayout></MemoryRouter>);
    expect(screen.getByText('Page body')).toBeInTheDocument();
});

// LAUNCH-AUDIT B8: every public page links the privacy policy and terms.
it('footer links the privacy policy and terms', () => {
    render(<MemoryRouter><SiteLayout><p>page</p></SiteLayout></MemoryRouter>);
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy');
    expect(within(footer).getByRole('link', { name: 'Terms of use' })).toHaveAttribute('href', '/terms');
});
