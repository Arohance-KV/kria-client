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
});
