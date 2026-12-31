import { expect, it } from 'vitest';
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CheckoutLayout } from './CheckoutLayout';

const renderIn = (ui: ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

it('shows the mark linking home, Secure entry, and the legal links', () => {
    renderIn(<CheckoutLayout><p>body</p></CheckoutLayout>);
    expect(screen.getByRole('link', { name: 'Kria home' })).toHaveAttribute('href', '/');
    expect(screen.getByText('Secure entry')).toBeInTheDocument();
    expect(screen.getByText('body')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Terms/ })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: /^Privacy/ })).toHaveAttribute('href', '/privacy');
    expect(screen.getByRole('link', { name: /^Help/ })).toHaveAttribute('href', '/support');
    expect(document.querySelector('.site.co')).not.toBeNull();
});

it('leaves out Secure entry when asked', () => {
    renderIn(<CheckoutLayout secure={false}><p>body</p></CheckoutLayout>);
    expect(screen.queryByText('Secure entry')).toBeNull();
});

// Leaving mid-form loses the typed details and the verified code (LAUNCH-AUDIT B8), so the footer opens a new tab.
it('opens the legal links in a new tab and says so', () => {
    renderIn(<CheckoutLayout><p>body</p></CheckoutLayout>);
    for (const name of ['Terms', 'Privacy', 'Help']) {
        const link = screen.getByRole('link', { name: `${name} (opens in a new tab)` });
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
});
