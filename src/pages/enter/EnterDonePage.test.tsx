import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { server } from '@/test/server';
import { mockMotion } from '@/test/site';
import EnterDonePage from './EnterDonePage';

const API = 'https://api.kria.club';
const ok = (payload: unknown) => HttpResponse.json({ data: { success: true, message: 'OK', data: payload }, statusCode: 200, success: true });
const refuse = (message: string, status: number) => HttpResponse.json({ success: false, message }, { status });

const ORDER = { status: 'paid', formId: 'f1', tournamentName: 'Monsoon Smash', categoryName: "Women's singles", amount: 600 };
const paid = () => ok(ORDER);
const pending = () => ok({ ...ORDER, status: 'pending' });
const STILL_WAITING_H = "We haven't had your payment yet";
const STILL_WAITING = "If you paid, we'll email you once your entry is in. If you closed the payment window, go back to the form to pay.";
const NOT_FOUND = "We couldn't find this payment.";

let asked: string[];

/** Answers the nth status check with the nth reply; the last reply repeats. */
function replies(...list: Array<() => Response | Promise<Response>>) {
    server.use(http.get(`${API}/forms/orders/:orderId`, ({ params }) => {
        asked.push(String(params.orderId));
        return list[Math.min(asked.length, list.length) - 1]();
    }));
}

const renderIt = (url = '/enter/f1/done?order_id=kria_1') => render(
    <MemoryRouter initialEntries={[url]}>
        <Routes>
            <Route path="/enter/:formId/done" element={<EnterDonePage />} />
        </Routes>
    </MemoryRouter>,
);

const pass = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

/** Moves the clock until the page has asked `count` times. */
async function askedTimes(count: number) {
    for (let i = 0; i < 100 && asked.length < count; i++) await pass(3000);
    expect(asked).toHaveLength(count);
}

beforeEach(() => {
    asked = [];
    vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => { vi.useRealTimers(); });

describe('Registration form return page', () => {
    it("shows You're in when the order is paid", async () => {
        replies(paid);
        renderIt();
        expect(await screen.findByRole('heading', { name: "You're in" })).toBeInTheDocument();
        expect(screen.getByText('Monsoon Smash')).toBeInTheDocument();
        expect(screen.getByText("Women's singles")).toBeInTheDocument();
        expect(screen.getByText('₹600')).toBeInTheDocument();
        expect(screen.getByText('Follow the draw in the Kria app')).toBeInTheDocument();
        await pass(10000);
        expect(asked).toHaveLength(1);
    });

    it("keeps checking every 3 seconds while pending, then shows You're in", async () => {
        replies(pending, pending, paid);
        renderIt();
        await waitFor(() => expect(asked).toHaveLength(1));
        await pass(2000);
        expect(asked).toHaveLength(1);
        expect(screen.getByText('Checking your payment')).toBeInTheDocument();
        await askedTimes(3);
        expect(await screen.findByRole('heading', { name: "You're in" })).toBeInTheDocument();
    });

    it("shows Payment didn't go through with Try again", async () => {
        replies(() => ok({ ...ORDER, status: 'failed' }));
        renderIt();
        expect(await screen.findByRole('heading', { name: "Payment didn't go through" })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/enter/f1');
    });

    it('gives up after 20 checks with the still-waiting message', async () => {
        replies(pending);
        renderIt();
        await askedTimes(20);
        expect(await screen.findByRole('heading', { name: STILL_WAITING_H })).toBeInTheDocument();
        expect(screen.getByText(STILL_WAITING)).toBeInTheDocument();
        await pass(30000);
        expect(asked).toHaveLength(20);
    });

    it('counts failed checks among the 20 and carries on', async () => {
        const down = () => refuse('Server error', 500);
        replies(down, () => HttpResponse.error(), paid);
        renderIt();
        await askedTimes(3);
        expect(await screen.findByRole('heading', { name: "You're in" })).toBeInTheDocument();
    });

    it('shows the still-waiting message when all 20 checks fail', async () => {
        replies(() => refuse('Server error', 500));
        renderIt();
        await askedTimes(20);
        expect(await screen.findByText(STILL_WAITING)).toBeInTheDocument();
        await pass(30000);
        expect(asked).toHaveLength(20);
    });

    it('works from the URL alone, after a reload', async () => {
        // An app order has no formId of its own; the link comes from the route.
        replies(() => ok({ ...ORDER, status: 'failed', formId: '' }));
        renderIt('/enter/f9/done?order_id=kria_77');
        expect(await screen.findByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/enter/f9');
        expect(asked).toEqual(['kria_77']);
    });

    it('handles a missing order id', async () => {
        replies(paid);
        renderIt('/enter/f1/done');
        expect(screen.getByRole('heading', { name: NOT_FOUND })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Back to the form' })).toHaveAttribute('href', '/enter/f1');
        await pass(10000);
        expect(asked).toHaveLength(0);
    });

    it('handles an order the server does not have', async () => {
        replies(() => refuse('Order not found', 404));
        renderIt();
        expect(await screen.findByRole('heading', { name: NOT_FOUND })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Back to the form' })).toHaveAttribute('href', '/enter/f1');
        await pass(10000);
        expect(asked).toHaveLength(1);
    });

    it('never overlaps two checks', async () => {
        let answer!: (res: Response) => void;
        replies(() => new Promise<Response>(resolve => { answer = resolve; }), paid);
        renderIt();
        await waitFor(() => expect(asked).toHaveLength(1));
        await pass(10000);
        expect(asked).toHaveLength(1);
        answer(pending());
        await askedTimes(2);
        expect(await screen.findByRole('heading', { name: "You're in" })).toBeInTheDocument();
    });

    it('stops checking once the page is left', async () => {
        replies(pending);
        const { unmount } = renderIt();
        await askedTimes(2);
        unmount();
        await pass(30000);
        expect(asked).toHaveLength(2);
    });

    // Closing Cashfree's window leaves the order pending: the page must not dead-end.
    it('links back to the form while checking', async () => {
        replies(pending);
        renderIt();
        await waitFor(() => expect(asked).toHaveLength(1));
        expect(screen.getByText('Checking your payment')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Back to the form' })).toHaveAttribute('href', '/enter/f1');
        expect(screen.queryByRole('button', { name: 'Check again' })).toBeNull();
    });

    it('keeps the link back to the form after giving up', async () => {
        replies(pending);
        renderIt();
        await askedTimes(20);
        expect(await screen.findByText(STILL_WAITING)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Back to the form' })).toHaveAttribute('href', '/enter/f1');
    });

    it('starts a fresh round of 20 checks on Check again', async () => {
        replies(pending);
        renderIt();
        await askedTimes(20);
        const again = await screen.findByRole('button', { name: 'Check again' });
        await act(async () => { again.click(); });
        expect(screen.getByText('Checking your payment')).toBeInTheDocument();
        await askedTimes(40);
        expect(await screen.findByText(STILL_WAITING)).toBeInTheDocument();
        await pass(30000);
        expect(asked).toHaveLength(40);
    });

    it('gives up at once on an order id the server refuses', async () => {
        replies(() => refuse('Invalid order id', 422));
        renderIt();
        expect(await screen.findByRole('heading', { name: NOT_FOUND })).toBeInTheDocument();
        await pass(10000);
        expect(asked).toHaveLength(1);
    });

    // Spec 5.3: the receipt, what happens next and the app.
    it('shows the receipt, the next steps and the app', async () => {
        replies(paid); renderIt();
        await screen.findByRole('heading', { name: "You're in" });
        expect(screen.getByText('Payment received', { selector: 'p' })).toBeInTheDocument();
        expect(screen.getByText('Waiting for organiser')).toBeInTheDocument();
        expect(screen.getByText('kria_1')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'What happens next' })).toBeInTheDocument();
        expect(screen.getByText('The organiser confirms your entry')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Get the Kria app' })).toBeInTheDocument();
        expect(screen.getByText('Google Play')).toBeInTheDocument();
    });

    it('copies the order number', async () => {
        replies(paid); renderIt();
        const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
        await user.click(await screen.findByRole('button', { name: 'Copy order number' }));
        expect(await navigator.clipboard.readText()).toBe('kria_1');
        expect(screen.getByText('Copied')).toBeInTheDocument();
    });

    // Review focus 4: in-app browsers and older Android can refuse the clipboard.
    it('keeps the order number on screen when the clipboard is blocked', async () => {
        replies(paid); renderIt();
        // After setup: it puts its own clipboard on navigator.
        const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('blocked'));
        await user.click(await screen.findByRole('button', { name: 'Copy order number' }));
        expect(screen.queryByText('Copied')).toBeNull();
        expect(screen.getByText('kria_1')).toBeInTheDocument();
    });

    it('spins while checking, and holds still under reduced motion', async () => {
        mockMotion(false); replies(pending); const first = renderIt();
        await screen.findByRole('heading', { name: 'Checking your payment' });
        expect(document.querySelector('animateTransform')).not.toBeNull();
        first.unmount(); vi.restoreAllMocks();
        mockMotion(true); replies(pending); renderIt();
        await screen.findByRole('heading', { name: 'Checking your payment' });
        expect(document.querySelector('animateTransform')).toBeNull();
        vi.restoreAllMocks();
    });

    it('says there is no entry yet when the payment failed', async () => {
        replies(() => ok({ ...ORDER, status: 'failed' })); renderIt();
        expect(await screen.findByText("You don't have an entry yet. Try again, or pick another way to pay.")).toBeInTheDocument();
    });

    it('keeps checking when it is told to slow down', async () => {
        replies(() => refuse('Too many requests', 429), paid);
        renderIt();
        await askedTimes(2);
        expect(await screen.findByRole('heading', { name: "You're in" })).toBeInTheDocument();
    });
});
