import { expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Formats } from './Formats';

it('switches between the three draw formats', async () => {
    const user = userEvent.setup();
    render(<Formats />);
    expect(screen.getByRole('img', { name: /Example knockout draw/ })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'League' }));
    expect(screen.getByRole('button', { name: 'League' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('table', { name: "Example league · Men's open teams" })).toBeVisible();
    expect(screen.queryByRole('img', { name: /Example knockout draw/ })).toBeNull();
    // The points rule isn't confirmed in code, so the table has no points column.
    expect(screen.queryByRole('columnheader', { name: /points/i })).toBeNull();
});

it('lists the knockout round by round for small screens', () => {
    render(<Formats />);
    const list = screen.getByRole('list', { name: 'Example knockout draw, round by round' });
    expect(within(list).getAllByRole('heading', { level: 3 }).map(h => h.textContent)).toEqual(['Quarter-finals', 'Semi-finals', 'Final', 'Champion']);
    expect(list.querySelectorAll('.kb-m')).toHaveLength(8);
    expect([...list.querySelectorAll('.kb-m .w')].map(e => e.textContent)).toEqual(['Asha R.', 'Rohit P.', 'Kavya N.', 'Arjun M.', 'Asha R.', 'Kavya N.', 'Asha R.', 'Asha R.']);
    expect(list.querySelector('.kb-champ')).toHaveTextContent('Asha R.');
});
