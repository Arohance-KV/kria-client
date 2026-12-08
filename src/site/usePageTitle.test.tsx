import { expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { usePageTitle } from './usePageTitle';

function Page() { usePageTitle('Sign in · Kria'); return null; }

// Dashboard pages set no title, so a site page's title stayed on the dashboard tab after signing in.
it('puts the previous title back when the page goes away', () => {
    document.title = 'Kria: play, rank up, and run tournaments';
    const { unmount } = render(<Page />);
    expect(document.title).toBe('Sign in · Kria');
    unmount();
    expect(document.title).toBe('Kria: play, rank up, and run tournaments');
});
