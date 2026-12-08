import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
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
