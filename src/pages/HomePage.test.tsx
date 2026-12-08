import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from './HomePage';

it('leads with the headline and both ways in', () => {
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1, name: 'Every match counts.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Run a tournament' })).toHaveAttribute('href', '/register');
    expect(screen.getByText('Coming soon to Android and iOS.')).toBeInTheDocument();
    expect(document.title).toBe('Kria: play, rank up, and run tournaments');
    // Table tennis has quick matches but no tournaments yet (spec §7).
    expect(screen.getByText('Not yet')).toBeInTheDocument();
});

// The dashboard only links to the public display; it shows no connection status.
it('claims no venue screen status the dashboard does not show', () => {
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(screen.queryByText(/venue screen connected/)).toBeNull();
});
