import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PrivacyPage from './PrivacyPage';

// LAUNCH-AUDIT B8: Play needs a public privacy policy, linked from the app.

const renderIt = () => render(<MemoryRouter><PrivacyPage /></MemoryRouter>);
const hrefs = () => screen.getAllByRole('link').map(a => a.getAttribute('href'));

describe('PrivacyPage', () => {
    it('says who runs Kria and when the policy took effect', () => {
        renderIt();
        expect(screen.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeInTheDocument();
        expect(screen.getAllByText(/Arohance Tech/).length).toBeGreaterThan(0);
        expect(screen.queryAllByText(/Kria Sports/)).toHaveLength(0);
        expect(screen.getByText(/30 December 2026/)).toBeInTheDocument();
        expect(document.title).toBe('Privacy policy · Kria');
    });

    it('gives a contact and the way to delete an account', () => {
        renderIt();
        expect(hrefs()).toContain('mailto:info@arohance.com');
        expect(hrefs()).toContain('/delete-account');
        expect(screen.getByText(/Settings, then Delete account/)).toBeInTheDocument();
    });

    it('names the payment processor, the minimum age and how long notifications are kept', () => {
        renderIt();
        expect(screen.getAllByText(/Cashfree/).length).toBeGreaterThan(0);
        expect(document.body.textContent).not.toContain('Razorpay');
        expect(screen.getAllByText(/13/).length).toBeGreaterThan(0);
        expect(screen.getByText(/90 days/)).toBeInTheDocument();
    });

    it("says a paid entry is made on the organiser's form, and what Cashfree receives", () => {
        renderIt();
        expect(screen.getByText(/Entries for paid categories are made on the organiser's form on kria\.club/)).toBeInTheDocument();
        expect(screen.getByText(/the entry fee, with nothing added, through Cashfree to Kria/)).toBeInTheDocument();
        expect(screen.getByText(/Cashfree receives your name, email address and phone number/)).toBeInTheDocument();
    });

    // Final review #1: entry lists, the auction screen and rosters are public (only the phone is dropped).
    it('says entry details are shown publicly, and that only the organiser sees the phone', () => {
        renderIt();
        expect(screen.getByText(/your name, photo, age, gender, skill level and auction result are shown publicly/)).toBeInTheDocument();
        expect(screen.getByText(/entry lists, auction screen and team rosters/)).toBeInTheDocument();
        expect(screen.queryByText(/gender aren't on your profile/)).toBeNull();
    });

    // Final review #2: payment records keep the entry details; logs keep what each request sent.
    it('says what payment records and server logs keep', () => {
        renderIt();
        expect(screen.getByText(/the entry details sent with it: your name, phone number, age, gender, photo and skill level/)).toBeInTheDocument();
        expect(screen.getByText(/your account, what was requested and the details sent with it/)).toBeInTheDocument();
        expect(screen.getByText(/Payment records, with the entry details they hold, are kept/)).toBeInTheDocument();
    });

    // The registration form makes accounts, and its page loads the gateway's script.
    it('says the form can make an account, and loads the Cashfree script', () => {
        renderIt();
        expect(screen.getByText(/If you pay with an email that has no Kria account, we make one for it with the name, phone number, date of birth and gender you enter on the form\./)).toBeInTheDocument();
        expect(screen.getByText(/The form page loads Cashfree's script from Cashfree when it opens\./)).toBeInTheDocument();
    });

    // Deletion renames a player's entries and drops phone and photo, but keeps the rest (accountDeletion.service).
    it('says what a deleted account leaves on its entries', () => {
        renderIt();
        expect(screen.getByText(/an entry keeps its age, gender, skill level and auction result/)).toBeInTheDocument();
    });
});
