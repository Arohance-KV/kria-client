import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { server } from '@/test/server';
import EnterPage from './EnterPage';

const { checkoutSpy, loadSpy } = vi.hoisted(() => {
    const checkoutSpy = vi.fn(async (_options: unknown) => ({}));
    return { checkoutSpy, loadSpy: vi.fn(async (_options: unknown) => ({ checkout: checkoutSpy })) };
});
vi.mock('@cashfreepayments/cashfree-js', () => ({ load: loadSpy }));

const API = 'https://api.kria.club';
// The server's envelopes: a payload sits at data.data.data; a refusal's message is at the top.
const ok = (payload: unknown) => HttpResponse.json({ data: { success: true, message: 'OK', data: payload }, statusCode: 200, success: true });
const refuse = (message: string, status = 400) => HttpResponse.json({ success: false, message }, { status });

const FORM = {
    formId: 'f1', gateway: 'cashfree', open: true, closedReason: null,
    tournament: {
        _id: 't1', name: 'Monsoon Smash', sport: 'badminton',
        startDate: '2027-01-10T00:00:00.000Z', endDate: '2027-01-12T00:00:00.000Z', registrationDeadline: '2027-01-05T00:00:00.000Z',
        venue: { name: 'Koramangala Indoor Stadium', city: 'Bengaluru' },
    },
    category: { _id: 'c1', name: "Women's singles", gender: 'female', ageGroup: {}, bracketType: 'knockout', registrationFee: 600, maxRegistrations: 32, spotsLeft: 5 },
};
const NEW_PLAYER = { formToken: 'token-1', alreadyEntered: false, account: null };
const ORDER = {
    alreadyEntered: false, orderId: 'kria_1', gateway: 'cashfree',
    checkout: { gateway: 'cashfree', paymentSessionId: 'session_1', mode: 'sandbox' },
};

let bodies: { code?: any; verify?: any; order?: any };
let orderCalls: number;

function handlers({ form = FORM as object, verified = NEW_PLAYER as object, order = () => ok(ORDER) as Response | Promise<Response> } = {}) {
    bodies = {};
    orderCalls = 0;
    server.use(
        http.get(`${API}/forms/f1`, () => ok(form)),
        http.post(`${API}/forms/f1/code`, async ({ request }) => { bodies.code = await request.json(); return ok(null); }),
        http.post(`${API}/forms/f1/verify`, async ({ request }) => { bodies.verify = await request.json(); return ok(verified); }),
        http.post(`${API}/forms/f1/orders`, async ({ request }) => { orderCalls++; bodies.order = await request.json(); return order(); }),
    );
}

function Done() {
    const { pathname, search } = useLocation();
    return <p>at {pathname}{search}</p>;
}

const renderIt = () => render(
    <MemoryRouter initialEntries={['/enter/f1']}>
        <Routes>
            <Route path="/enter/:formId" element={<EnterPage />} />
            <Route path="/enter/:formId/done" element={<Done />} />
        </Routes>
    </MemoryRouter>,
);

type User = ReturnType<typeof userEvent.setup>;

async function toDetails(user: User) {
    await user.type(await screen.findByLabelText('Email'), '  Asha@Kria.Test ');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    await user.type(await screen.findByLabelText('Code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
}

async function fillNames(user: User, phone = '+91 98765 43210') {
    await user.type(await screen.findByLabelText('First name'), 'Asha');
    await user.type(screen.getByLabelText('Last name'), 'Rao');
    await user.type(screen.getByLabelText('Mobile number'), phone);
    await user.click(screen.getByRole('radio', { name: 'Advanced' }));
}

async function fillBirth(user: User, dob: string) {
    await user.type(screen.getByLabelText('Date of birth'), dob);
    await user.click(screen.getByRole('radio', { name: 'Female' }));
}

const yearsAgo = (years: number) => `${new Date().getFullYear() - years}-01-01`;
const pay = (user: User) => user.click(screen.getByRole('button', { name: 'Pay ₹600' }));

afterEach(() => { vi.clearAllMocks(); });

describe('Public registration form', () => {
    it('shows what is on sale', async () => {
        handlers();
        renderIt();
        expect(await screen.findByRole('heading', { name: 'Monsoon Smash' })).toBeInTheDocument();
        expect(screen.getByText("Women's singles")).toBeInTheDocument();
        expect(screen.getByText('₹600')).toBeInTheDocument();
        expect(screen.getByText('10 to 12 Jan 2027')).toBeInTheDocument();
        expect(screen.getByText('Koramangala Indoor Stadium, Bengaluru')).toBeInTheDocument();
        expect(screen.getByText('5 spots left')).toBeInTheDocument();
        expect(screen.getByText('Badminton · Tournament entry')).toBeInTheDocument();
    });

    it('shows the banner, and drops it if it fails to load', async () => {
        handlers({ form: { ...FORM, tournament: { ...FORM.tournament, bannerImage: 'https://img.test/b.jpg' } } });
        renderIt();
        await screen.findByRole('heading', { name: 'Monsoon Smash' });
        const img = document.querySelector('img[src="https://img.test/b.jpg"]')!;
        expect(img).toHaveAttribute('alt', '');
        fireEvent.error(img);
        expect(document.querySelector('img[src="https://img.test/b.jpg"]')).toBeNull();
    });

    it('fills the spots bar to the share taken, and says 1 spot', async () => {
        handlers({ form: { ...FORM, category: { ...FORM.category, spotsLeft: 1 } } });
        renderIt();
        expect(await screen.findByText('1 spot left')).toBeInTheDocument();
        expect(screen.getByText(/of 32/)).toBeInTheDocument();
        expect(document.querySelector<HTMLElement>('.en-bar i')!.style.width).toBe(`${(31 / 32) * 100}%`);
    });

    it('shows no spots line without a cap', async () => {
        handlers({ form: { ...FORM, category: { ...FORM.category, maxRegistrations: undefined, spotsLeft: null } } });
        renderIt();
        await screen.findByRole('heading', { name: 'Monsoon Smash' });
        expect(screen.queryByText(/spots? left/)).toBeNull();
    });

    // Spec 6.3.1 / 6.6: the public category's facts, and how doubles entries work.
    const DOUBLES_LINE = 'Each partner enters and pays on this form; the organiser pairs you.';

    it("shows the category's gender, age group, match type and format", async () => {
        handlers({ form: { ...FORM, category: { ...FORM.category, gender: 'mixed', ageGroup: { label: 'Under 19' }, matchType: 'singles', bracketType: 'hybrid' } } });
        renderIt();
        expect(await screen.findByText('Mixed')).toBeInTheDocument();
        expect(screen.getByText('Under 19')).toBeInTheDocument();
        expect(screen.getByText('Singles')).toBeInTheDocument();
        expect(screen.getByText('Groups + knockout')).toBeInTheDocument();
        expect(screen.queryByText(DOUBLES_LINE)).toBeNull();
    });

    it('says how partners enter a doubles category', async () => {
        handlers({ form: { ...FORM, category: { ...FORM.category, matchType: 'doubles' } } });
        renderIt();
        expect(await screen.findByText('Doubles')).toBeInTheDocument();
        expect(screen.getByText('Women')).toBeInTheDocument();
        expect(screen.getByText('Knockout')).toBeInTheDocument();
        expect(screen.getByText(DOUBLES_LINE)).toBeInTheDocument();
    });

    // A team league is played in sub-matches, so its stored match type says nothing.
    it('calls a team league neither singles nor doubles', async () => {
        handlers({ form: { ...FORM, category: { ...FORM.category, matchType: 'doubles', bracketType: 'team_league' } } });
        renderIt();
        expect(await screen.findByText('Team league')).toBeInTheDocument();
        expect(screen.queryByText('Doubles')).toBeNull();
        expect(screen.queryByText(DOUBLES_LINE)).toBeNull();
    });

    it('shows why a closed form takes no entries, and no email field', async () => {
        handlers({ form: { ...FORM, open: false, closedReason: 'This category is full' } });
        renderIt();
        expect(await screen.findByRole('heading', { name: 'This category is full' })).toBeInTheDocument();
        expect(screen.queryByLabelText('Email')).toBeNull();
        // The strip and the collapsed card both name the category (CSS shows one of them).
        expect(screen.getAllByText("Women's singles").length).toBeGreaterThan(0);
        expect(screen.getByRole('heading', { level: 1, name: 'Monsoon Smash' })).toBeInTheDocument();
    });

    it('offers the app on a closed form and hides the steps', async () => {
        handlers({ form: { ...FORM, open: false, closedReason: 'Entries have closed' } });
        renderIt();
        expect(await screen.findByText('Closed')).toBeInTheDocument();
        expect(screen.getByText('Find other tournaments to play in the Kria app.')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Get the Kria app' })).toHaveAttribute('href', '/#get-app');
        expect(screen.queryByRole('list', { name: 'Steps' })).toBeNull();
        expect(screen.queryByRole('button', { name: /Women's singles/ })).toBeNull(); // strip isn't expandable here
    });

    it('says it is loading while the form loads', async () => {
        server.use(http.get(`${API}/forms/f1`, async () => { await delay('infinite'); return ok(FORM); }));
        renderIt();
        expect(screen.getByRole('status')).toHaveTextContent('Loading');
    });

    it('says so when the form does not exist', async () => {
        server.use(http.get(`${API}/forms/f1`, () => refuse('Form not found.', 404)));
        renderIt();
        expect(await screen.findByRole('alert')).toHaveTextContent('Form not found.');
    });

    it('walks a new player from email to code to details, then opens Cashfree with the session', async () => {
        handlers();
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, '2000-01-01');
        expect(screen.queryByRole('checkbox')).toBeNull();
        // The footer links the same pages: look inside the agreement line itself.
        const agreement = screen.getByText(/By paying, you agree/);
        expect(agreement).toHaveTextContent("By paying, you agree to Kria's Terms of use and Privacy policy.");
        expect(within(agreement).getByRole('link', { name: 'Terms of use' })).toHaveAttribute('href', '/terms');
        expect(within(agreement).getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy');
        await pay(user);

        expect(await screen.findByText('at /enter/f1/done?order_id=kria_1')).toBeInTheDocument();
        expect(loadSpy).toHaveBeenCalledWith({ mode: 'sandbox' });
        expect(checkoutSpy).toHaveBeenCalledWith({ paymentSessionId: 'session_1', redirectTarget: '_modal' });
        expect(bodies.code).toEqual({ email: 'asha@kria.test' });
        expect(bodies.verify).toEqual({ email: 'asha@kria.test', code: '123456' });
        expect(bodies.order).toEqual({
            formToken: 'token-1', firstName: 'Asha', lastName: 'Rao', phone: '9876543210',
            dateOfBirth: '2000-01-01', gender: 'female', skillLevel: 'advanced',
        });
    });

    it('goes to the done page when checkout ends in an error too', async () => {
        handlers();
        checkoutSpy.mockRejectedValueOnce(new Error('closed'));
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, '2000-01-01');
        await pay(user);
        expect(await screen.findByText('at /enter/f1/done?order_id=kria_1')).toBeInTheDocument();
    });

    it('stays on the page when the payment window cannot load', async () => {
        handlers();
        loadSpy.mockRejectedValueOnce(new Error('Failed to load Cashfree.js'));
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, '2000-01-01');
        await pay(user);
        expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't open the payment window.");
        expect(screen.queryByText(/^at /)).toBeNull();
    });

    it('sends one order however often Pay is pressed', async () => {
        handlers({ order: async () => { await delay(50); return ok(ORDER); } });
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, '2000-01-01');
        await user.dblClick(screen.getByRole('button', { name: 'Pay ₹600' }));
        await screen.findByText('at /enter/f1/done?order_id=kria_1');
        expect(orderCalls).toBe(1);
    });

    it('sends one order when the form is submitted twice before the page redraws', async () => {
        handlers();
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, '2000-01-01');
        const form = screen.getByRole('button', { name: 'Pay ₹600' }).closest('form')!;
        // One act: no render between the two, so only a guard that isn't state can stop the second.
        act(() => { form.requestSubmit(); form.requestSubmit(); });
        await screen.findByText('at /enter/f1/done?order_id=kria_1');
        expect(orderCalls).toBe(1);
    });

    it('asks for the guardian tick for a 15-year-old and blocks under 13', async () => {
        handlers();
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, yearsAgo(10));
        expect(screen.queryByRole('checkbox')).toBeNull();
        await pay(user);
        expect(await screen.findByRole('alert')).toHaveTextContent('Kria is for players 13 and over.');
        expect(orderCalls).toBe(0);

        await user.clear(screen.getByLabelText('Date of birth'));
        await user.type(screen.getByLabelText('Date of birth'), yearsAgo(15));
        await user.click(screen.getByRole('checkbox', { name: /My parent or guardian agrees/ }));
        await pay(user);
        await screen.findByText('at /enter/f1/done?order_id=kria_1');
        expect(bodies.order).toMatchObject({ guardianConsent: true, dateOfBirth: yearsAgo(15) });
    });

    it('refuses a short phone number without asking the server', async () => {
        handlers();
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user, '98765');
        await fillBirth(user, '2000-01-01');
        await pay(user);
        expect(await screen.findByRole('alert')).toHaveTextContent('Enter a 10-digit mobile number.');
        expect(orderCalls).toBe(0);
    });

    const ACCOUNT_LINE = 'Paying makes a Kria account for asha@kria.test. Sign in to the Kria app with this email and a code.';

    it('tells a new player that paying makes an account', async () => {
        handlers();
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        expect(await screen.findByText(ACCOUNT_LINE)).toBeInTheDocument();
    });

    it('says nothing about a new account to a player who has one', async () => {
        handlers({ verified: { formToken: 'token-2', alreadyEntered: false, account: { firstName: 'Meera' } } });
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await screen.findByLabelText('First name');
        expect(screen.queryByText(/Paying makes a Kria account/)).toBeNull();
    });

    it('fills in an existing account and shows its date of birth and gender read-only', async () => {
        handlers({
            verified: {
                formToken: 'token-2', alreadyEntered: false,
                account: { firstName: 'Meera', lastName: 'Shah', phone: '9123456780', dateOfBirth: '1999-03-04', gender: 'female' },
            },
        });
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        expect(await screen.findByLabelText('First name')).toHaveValue('Meera');
        expect(screen.getByLabelText('Last name')).toHaveValue('Shah');
        expect(screen.getByLabelText('Mobile number')).toHaveValue('9123456780');
        expect(screen.getByText('4 Mar 1999')).toBeInTheDocument();
        expect(screen.getByText('Female')).toBeInTheDocument();
        expect(screen.getByText('Change these in the Kria app')).toBeInTheDocument();
        expect(screen.queryByLabelText('Date of birth')).toBeNull();
        expect(screen.queryByRole('group', { name: 'Gender' })).toBeNull();

        await user.click(screen.getByRole('radio', { name: 'Beginner' }));
        await pay(user);
        await screen.findByText('at /enter/f1/done?order_id=kria_1');
        expect(bodies.order).toEqual({ formToken: 'token-2', firstName: 'Meera', lastName: 'Shah', phone: '9123456780', skillLevel: 'beginner' });
    });

    it('asks an existing account for the date of birth and gender it lacks', async () => {
        handlers({ verified: { formToken: 'token-3', alreadyEntered: false, account: { firstName: 'Meera' } } });
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        expect(await screen.findByLabelText('First name')).toHaveValue('Meera');
        expect(screen.queryByText('Change these in the Kria app')).toBeNull();
        await user.type(screen.getByLabelText('Last name'), 'Shah');
        await user.type(screen.getByLabelText('Mobile number'), '9123456780');
        await user.click(screen.getByRole('radio', { name: 'Professional' }));
        await fillBirth(user, '2000-01-01');
        await pay(user);
        await screen.findByText('at /enter/f1/done?order_id=kria_1');
        expect(bodies.order).toMatchObject({ dateOfBirth: '2000-01-01', gender: 'female' });
    });

    it('has one Pay button and names the gateway', async () => {
        handlers(); const user = userEvent.setup(); renderIt();
        await toDetails(user);
        await screen.findByLabelText('First name');
        expect(screen.getAllByRole('button', { name: /^Pay / })).toHaveLength(1);
        expect(screen.getByText('Secure payment by Cashfree')).toBeInTheDocument();
        expect(screen.getByText('+91')).toBeInTheDocument();
        expect(screen.getByText('Kria is for players 13 and over.')).toBeInTheDocument();
    });

    // Review focus 3: the date of birth is read-only, yet the tick is still asked for and sent.
    it('asks a 15-year-old account holder for the guardian tick under a read-only date of birth', async () => {
        handlers({ verified: { formToken: 'token-5', alreadyEntered: false,
            account: { firstName: 'Meera', lastName: 'Shah', phone: '9123456780', dateOfBirth: yearsAgo(15), gender: 'female' } } });
        const user = userEvent.setup(); renderIt();
        await toDetails(user);
        expect(await screen.findByText('Change these in the Kria app')).toBeInTheDocument();
        expect(screen.queryByLabelText('Date of birth')).toBeNull();
        await user.click(screen.getByRole('radio', { name: 'Beginner' }));
        await user.click(screen.getByRole('checkbox', { name: /My parent or guardian agrees/ }));
        await pay(user);
        await screen.findByText('at /enter/f1/done?order_id=kria_1');
        expect(bodies.order).toMatchObject({ guardianConsent: true });
        expect(bodies.order).not.toHaveProperty('dateOfBirth');
    });

    const ENTERED = 'You already have an entry in this category.';
    const ENTERED_NEXT = 'See its status in the Kria app.';

    // Also shown to rejected and withdrawn entrants, so it claims no place.
    it('stops when the player already has an entry', async () => {
        handlers({ verified: { formToken: 'token-4', alreadyEntered: true, account: { firstName: 'Meera' } } });
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        expect(await screen.findByRole('heading', { name: ENTERED })).toBeInTheDocument();
        expect(screen.getByText(ENTERED_NEXT)).toBeInTheDocument();
        expect(screen.queryByLabelText('First name')).toBeNull();
        expect(screen.queryByRole('button', { name: /Pay/ })).toBeNull();
    });

    it('offers the app to a player who already has an entry', async () => {
        handlers({ verified: { formToken: 'token-4', alreadyEntered: true, account: { firstName: 'Meera' } } });
        const user = userEvent.setup(); renderIt();
        await toDetails(user);
        expect(await screen.findByRole('heading', { level: 2, name: ENTERED })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Get the Kria app' })).toHaveAttribute('href', '/#get-app');
        expect(screen.queryByRole('list', { name: 'Steps' })).toBeNull();
    });

    it('says so in place when Pay finds the money already taken', async () => {
        handlers({ order: () => ok({ alreadyEntered: true }) });
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, '2000-01-01');
        await pay(user);
        expect(await screen.findByRole('heading', { name: ENTERED })).toBeInTheDocument();
        expect(screen.getByText(ENTERED_NEXT)).toBeInTheDocument();
        expect(loadSpy).not.toHaveBeenCalled();
        expect(screen.queryByText(/^at /)).toBeNull();
    });

    it('shows a server refusal on the step it happened', async () => {
        handlers({ order: () => refuse('This category is for women.') });
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, '2000-01-01');
        await pay(user);
        expect(await screen.findByRole('alert')).toHaveTextContent('This category is for women.');
        expect(screen.getByLabelText('First name')).toHaveValue('Asha');
        expect(screen.getByRole('button', { name: 'Pay ₹600' })).toBeEnabled();
    });

    it('sends a timed-out player back to the email step with the message', async () => {
        handlers({ order: () => refuse('Your form timed out. Enter your email again.') });
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await fillNames(user);
        await fillBirth(user, '2000-01-01');
        await pay(user);
        expect(await screen.findByLabelText('Email')).toHaveValue('asha@kria.test');
        expect(screen.getByRole('alert')).toHaveTextContent('Your form timed out. Enter your email again.');
        expect(screen.queryByLabelText('First name')).toBeNull();
    });

    it('lets the player go back and change a mistyped email', async () => {
        handlers();
        server.use(http.post(`${API}/forms/f1/verify`, () => refuse('Invalid OTP.')));
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        await screen.findByRole('alert');
        await user.click(screen.getByRole('button', { name: 'Use a different email' }));
        const email = screen.getByLabelText('Email');
        expect(email).toHaveValue('asha@kria.test');
        expect(screen.queryByRole('alert')).toBeNull();
        await user.clear(email);
        await user.type(email, 'asha.rao@kria.test');
        await user.click(screen.getByRole('button', { name: 'Send code' }));
        expect(await screen.findByLabelText('Code')).toHaveValue('');
        expect(bodies.code).toEqual({ email: 'asha.rao@kria.test' });
    });

    // Spec 5.2.2–5.2.5: the progress list, the summary strip and the code drawn as boxes.
    const current = () => within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem').find(li => li.getAttribute('aria-current') === 'step');
    const strip = () => screen.queryByRole('button', { name: /Women's singles/ });
    const card = () => screen.getByRole('region', { name: "What you're entering" });

    it('marks the current step and titles each step', async () => {
        handlers(); const user = userEvent.setup(); renderIt();
        await screen.findByRole('heading', { level: 2, name: 'Start with your email' });
        expect(current()).toHaveTextContent('Email');
        await user.type(screen.getByLabelText('Email'), 'asha@kria.test');
        await user.click(screen.getByRole('button', { name: 'Send code' }));
        expect(await screen.findByRole('heading', { level: 2, name: 'Check your email' })).toBeInTheDocument();
        expect(current()).toHaveTextContent('Code');
        expect(screen.getByText('(done)', { exact: false })).toBeInTheDocument();
        await user.type(screen.getByLabelText('Code'), '123456');
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(await screen.findByRole('heading', { level: 2, name: 'Your details' })).toBeInTheDocument();
        expect(current()).toHaveTextContent('Details');
    });

    it('folds the summary into a strip after the email step', async () => {
        handlers(); const user = userEvent.setup(); renderIt();
        await screen.findByLabelText('Email');
        expect(strip()).toBeNull();
        expect(card()).not.toHaveAttribute('data-collapsed');
        await user.type(screen.getByLabelText('Email'), 'asha@kria.test');
        await user.click(screen.getByRole('button', { name: 'Send code' }));
        await screen.findByLabelText('Code');
        expect(strip()).toHaveAttribute('aria-expanded', 'false');
        expect(card()).toHaveAttribute('data-collapsed', 'true');
        await user.click(strip()!);
        expect(strip()).toHaveAttribute('aria-expanded', 'true');
        expect(card()).not.toHaveAttribute('data-collapsed');
    });

    it('unfolds the summary again when the player goes back to the email step', async () => {
        handlers(); const user = userEvent.setup(); renderIt();
        await toDetails(user);
        await user.click(await screen.findByRole('button', { name: 'Change' }));
        expect(await screen.findByLabelText('Email')).toBeInTheDocument();
        expect(strip()).toBeNull();
        expect(card()).not.toHaveAttribute('data-collapsed');
        expect(current()).toHaveTextContent('Email');
    });

    it('draws the code in six boxes', async () => {
        handlers(); const user = userEvent.setup(); renderIt();
        await user.type(await screen.findByLabelText('Email'), 'asha@kria.test');
        await user.click(screen.getByRole('button', { name: 'Send code' }));
        await user.type(await screen.findByLabelText('Code'), '481');
        expect([...document.querySelectorAll('.en-code-box')].map(b => b.textContent)).toEqual(['4', '8', '1', '', '', '']);
    });

    it('keeps only the digits of a pasted code', async () => {
        handlers();
        const user = userEvent.setup();
        renderIt();
        await user.type(await screen.findByLabelText('Email'), 'asha@kria.test');
        await user.click(screen.getByRole('button', { name: 'Send code' }));
        const code = await screen.findByLabelText('Code');
        await user.click(code);
        await user.paste(' 123 456');
        expect(code).toHaveValue('123456');
        await user.type(code, '7');
        expect(code).toHaveValue('123456');
    });

    it('shows a wrong code inline and sends a new one on request', async () => {
        handlers();
        server.use(http.post(`${API}/forms/f1/verify`, () => refuse('Invalid OTP.')));
        const user = userEvent.setup();
        renderIt();
        await toDetails(user);
        expect(await screen.findByRole('alert')).toHaveTextContent('Invalid OTP.');
        bodies.code = undefined;
        await user.click(screen.getByRole('button', { name: 'Send a new code' }));
        expect(await screen.findByRole('status')).toHaveTextContent('A new code is on its way.');
        expect(bodies.code).toEqual({ email: 'asha@kria.test' });
        expect(screen.queryByRole('alert')).toBeNull();
    });
});
