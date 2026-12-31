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
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/support');
    expect(document.querySelector('.site.co')).not.toBeNull();
});

it('leaves out Secure entry when asked', () => {
    renderIn(<CheckoutLayout secure={false}><p>body</p></CheckoutLayout>);
    expect(screen.queryByText('Secure entry')).toBeNull();
});
