import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TermsPage from './TermsPage';

// LAUNCH-AUDIT B8: sign-up asks players and organisers to agree to these.

const renderIt = () => render(<MemoryRouter><TermsPage /></MemoryRouter>);

describe('TermsPage', () => {
    it('says who runs Kria and links the privacy policy', () => {
        renderIt();
        expect(screen.getByRole('heading', { level: 1, name: 'Terms of use' })).toBeInTheDocument();
        expect(screen.getAllByText(/Arohance Tech/).length).toBeGreaterThan(0);
        expect(screen.queryAllByText(/Kria Sports/)).toHaveLength(0);
        expect(screen.getAllByRole('link').map(a => a.getAttribute('href'))).toContain('/privacy');
        expect(document.title).toBe('Terms of use · Kria');
    });

    it('states the minimum age, that the app takes no payment, and the courts', () => {
        renderIt();
        expect(screen.getAllByText(/13/).length).toBeGreaterThan(0);
        expect(screen.getByText(/not in the app/)).toBeInTheDocument();
        expect(screen.getByText(/Bengaluru/)).toBeInTheDocument();
    });

    it('charges the entry fee with nothing added, through Cashfree', () => {
        renderIt();
        expect(screen.getByText(/Entries for paid categories are made on the organiser's form on kria\.club/)).toBeInTheDocument();
        expect(screen.getByText(/the entry fee, with nothing added, through Cashfree to Kria/)).toBeInTheDocument();
        expect(document.body.textContent).not.toContain('Razorpay');
        expect(document.body.textContent).not.toContain('platform charges');
    });

    // Final review #9: refunds are flagged when an entry is rejected or the tournament is called off.
    it('refunds a paid entry when it is rejected or the tournament is called off', () => {
        renderIt();
        expect(screen.getByText(/rejects your paid entry, or calls off the tournament, your payment is refunded/)).toBeInTheDocument();
    });
});
