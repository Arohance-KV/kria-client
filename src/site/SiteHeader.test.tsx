import { afterEach, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SiteHeader } from './SiteHeader';

const page = () => document.documentElement.style.overflow;

function renderHeader(variant?: 'full' | 'auth') {
    return render(
        <MemoryRouter>
            <SiteHeader variant={variant} />
            <Routes>
                <Route path="/" element={null} />
                <Route path="/story" element={<p>Story page</p>} />
            </Routes>
        </MemoryRouter>,
    );
}

afterEach(() => { document.documentElement.style.overflow = ''; });

it('opens the menu and closes it with Escape', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveFocus();
    expect(page()).toBe('hidden');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull();
    expect(page()).toBe('');
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus();
});

it('closes the menu when a link in it is followed', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.click(within(screen.getByRole('dialog', { name: 'Menu' })).getByRole('link', { name: 'Our story' }));
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull();
    expect(page()).toBe('');
    expect(screen.getByText('Story page')).toBeInTheDocument();
});

it('unlocks the page if it goes away with the menu open', async () => {
    const user = userEvent.setup();
    const { unmount } = renderHeader();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(page()).toBe('hidden');
    unmount();
    expect(page()).toBe('');
});

it('shows only the mark and Get the app on auth pages', () => {
    renderHeader('auth');
    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Get the app' })).toHaveAttribute('href', '/#get-app');
});

it('closes with Escape even when focus has left the menu', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    (document.activeElement as HTMLElement).blur();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus();
});

it('keeps Tab inside the open menu', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const sheet = screen.getByRole('dialog', { name: 'Menu' });
    within(sheet).getByRole('link', { name: 'Sign in' }).focus();
    await user.tab();
    expect(within(sheet).getByRole('link', { name: 'Kria home' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(within(sheet).getByRole('link', { name: 'Sign in' })).toHaveFocus();
});
