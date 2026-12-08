import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StoreButtons } from './StoreButtons';

it('shows coming soon while the app has no store links', () => {
    render(<StoreButtons links={{ android: null, ios: null }} />);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.getAllByText('Coming soon')).toHaveLength(2);
});

it('links to a store once its URL exists', () => {
    const url = 'https://play.google.com/store/apps/details?id=club.kria';
    render(<StoreButtons links={{ android: url, ios: null }} />);
    expect(screen.getByRole('link', { name: /Google Play/ })).toHaveAttribute('href', url);
    expect(screen.getAllByText('Coming soon')).toHaveLength(1);
});
