import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SupportPage from './SupportPage';

it('filters questions as you type and says when nothing matches', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><SupportPage /></MemoryRouter>);
    const search = screen.getByRole('searchbox', { name: 'Search questions' });

    // "Can I undo a sale?" matches through its group, Auction.
    await user.type(search, 'AUCTION');
    expect(screen.getByText('Can I undo a sale?')).toBeVisible();
    expect(screen.getByText('Which sports can I run tournaments for?')).not.toBeVisible();

    await user.clear(search);
    await user.type(search, 'zzzz');
    expect(screen.getByText('No questions match that. Try another word, or write to us.')).toBeVisible();
});

// The web reset is organiser-only; a player who followed it got "Organizer not found."
it('sends players to the app to reset their password', () => {
    render(<MemoryRouter><SupportPage /></MemoryRouter>);
    expect(screen.getByText(/Players reset theirs in the Kria app/)).toBeInTheDocument();
});
