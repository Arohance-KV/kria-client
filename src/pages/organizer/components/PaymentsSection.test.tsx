import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import registrationReducer from '@/store/slices/registrationSlice';
import { server } from '@/test/server';
import PaymentsSection from './PaymentsSection';

const API = 'https://api.kria.club';

const pay = (id: string, status: string, amount: number, patch = {}) => ({
    _id: id, playerId: 'p1', tournamentId: 't1', categoryId: 'c1', gateway: 'cashfree', gatewayOrderId: `order_${id}`, status,
    amount, currency: 'INR',
    createdAt: '2026-10-03T10:00:00Z', ...patch,
});
const profile = (firstName: string, lastName: string) => ({ firstName, lastName, age: 25, gender: 'male', phone: '1' });

const renderSection = () => {
    const store = configureStore({
        reducer: { registration: registrationReducer },
        preloadedState: { registration: { ...registrationReducer(undefined, { type: 'init' }), categories: [{ _id: 'c1', name: "Men's Singles" }] as never } },
    });
    server.use(http.get(`${API}/registrations/tournaments/t1`, () => HttpResponse.json({
        data: [
            { _id: 'r1', playerId: 'p1', categoryId: 'c1', status: 'approved', profile: profile('Aditya', 'Rao') },
            { _id: 'r2', playerId: 'p2', categoryId: 'c1', status: 'approved', profile: profile('Sanya', 'Gupta') },
        ],
    })));
    return render(<Provider store={store}><PaymentsSection tournamentId="t1" /></Provider>);
};

describe('PaymentsSection', () => {
    it('joins player names and sums what was received', async () => {
        server.use(http.get(`${API}/payments/tournaments/t1`, () => HttpResponse.json({
            data: [
                pay('a', 'paid', 500, { registrationId: 'r1', gatewayPaymentId: 'pay_a' }),
                pay('b', 'paid', 800, { registrationId: 'r2', playerId: 'p2' }),
                pay('c', 'created', 500), // no registration yet: name comes from the player's other entry
                pay('d', 'failed', 500, { playerId: 'p404' }), // unknown player: falls back to the ID
            ],
        })));
        renderSection();

        const summary = await screen.findByRole('region', { name: 'Payment summary' });
        expect(within(summary).getByText('Received').nextSibling).toHaveTextContent('₹1,300');
        expect(within(summary).getByText('From 2 paid entries')).toBeInTheDocument();
        expect(within(summary).getByText('Refund due').nextSibling).toHaveTextContent('0');
        expect(within(summary).getByText('Not completed').nextSibling).toHaveTextContent('2');
        expect(within(summary).queryByText('Fees and GST')).not.toBeInTheDocument();
        expect(within(summary).queryByText('Players paid')).not.toBeInTheDocument();
        expect(within(summary).getByText('1 checkout started · 1 failed')).toBeInTheDocument();

        expect(await screen.findByRole('button', { name: /Sanya Gupta/ })).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: /Aditya Rao/ })).toHaveLength(2);
        expect(screen.getByRole('button', { name: /p404/ })).toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: /Sanya Gupta/ }));
        const row = screen.getByRole('button', { name: /Sanya Gupta/ }).closest('li')!;
        expect(row).not.toHaveTextContent(/fee|GST/i);
        expect(within(row).getByText('Cashfree')).toBeInTheDocument();
        expect(within(row).getByRole('button', { name: 'Copy order ID' })).toBeInTheDocument();
    });

    // "created" only means no payment has been confirmed: the money may still be on its way.
    it("doesn't claim that no money was taken on an unfinished checkout", async () => {
        server.use(http.get(`${API}/payments/tournaments/t1`, () => HttpResponse.json({
            data: [pay('a', 'created', 500, { registrationId: 'r1' })],
        })));
        renderSection();

        await userEvent.click(await screen.findByRole('button', { name: /Aditya Rao/ }));
        expect(screen.getByText("The player opened checkout but didn't finish paying. No payment confirmed yet.")).toBeInTheDocument();
    });

    // LAUNCH-AUDIT H13: a paid entry that was rejected or cancelled is owed its money back.
    it('shows a refund due, with its own tab and what happens next', async () => {
        server.use(http.get(`${API}/payments/tournaments/t1`, () => HttpResponse.json({
            data: [pay('a', 'refund_due', 500, { registrationId: 'r1' }), pay('b', 'paid', 800, { registrationId: 'r2', playerId: 'p2' })],
        })));
        renderSection();

        await userEvent.click(await screen.findByRole('button', { name: /^Refund due/ }));
        expect(screen.queryByRole('button', { name: /Sanya Gupta/ })).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: /Aditya Rao/ }));
        expect(screen.getByText(/Kria refunds this through Cashfree, and it shows Refunded once done\./)).toBeInTheDocument();
    });

    it('says the load failed instead of showing an empty list', async () => {
        server.use(http.get(`${API}/payments/tournaments/t1`, () =>
            HttpResponse.json({ message: 'Payments service is down.' }, { status: 500 })));
        renderSection();

        expect(await screen.findByText("Payments didn't load")).toBeInTheDocument();
        expect(screen.getByText('Payments service is down.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
        expect(screen.queryByText('No payments yet')).not.toBeInTheDocument();
    });
});
