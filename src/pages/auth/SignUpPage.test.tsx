import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import authReducer, { setPassword, verifyOtp } from '@/store/slices/authSlice';
import { server } from '@/test/server';
import SignUpPage from './SignUpPage';

const API = 'https://api.kria.club';

function renderSignUp() {
    render(<Provider store={configureStore({ reducer: { auth: authReducer } })}><MemoryRouter><SignUpPage /></MemoryRouter></Provider>);
}

async function fillStepOne(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText('First name'), 'Ria');
    await user.type(screen.getByLabelText('Last name'), 'Sen');
    await user.type(screen.getByLabelText('Email'), 'ria@kria.test');
    await user.type(screen.getByLabelText('Phone'), '9876543210');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
}

// LAUNCH-AUDIT H24: "Resend Code" had no handler.
describe('SignUpPage', () => {
    it('resends the verification code to the email being registered', async () => {
        const resent: unknown[] = [];
        server.use(
            http.post(`${API}/organizer/auth/register`, () => HttpResponse.json({ data: { message: 'OTP sent.' } })),
            http.post(`${API}/organizer/auth/resend-otp`, async ({ request }) => { resent.push(await request.json()); return HttpResponse.json({ data: { message: 'OTP sent to email.' } }); }),
        );
        renderSignUp();
        const user = userEvent.setup();

        await fillStepOne(user);
        await user.click(await screen.findByRole('button', { name: 'Resend code' }));
        expect(await screen.findByText('A new code is on its way.')).toBeInTheDocument();
        expect(resent).toEqual([{ email: 'ria@kria.test' }]);
    });

    // LAUNCH-AUDIT M1: set-password must carry the token the code step returned.
    it('finishes sign-up with the token from the code step', async () => {
        let body: unknown;
        server.use(
            http.post(`${API}/organizer/auth/verify-otp`, () => HttpResponse.json({ data: { status: 'otp_verified', setupToken: 'setup-1' } })),
            http.post(`${API}/organizer/auth/set-password`, async ({ request }) => { body = await request.json(); return HttpResponse.json({ data: { accessToken: 'a', organizer: { _id: 'o1' } } }); }),
        );
        const store = configureStore({ reducer: { auth: authReducer } });
        await store.dispatch(verifyOtp({ role: 'organizer', data: { email: 'ria@kria.test', otp: '123456' } }));
        await store.dispatch(setPassword({ role: 'organizer', data: { email: 'ria@kria.test', password: 'Passw0rd1' } }));
        expect(body).toEqual({ email: 'ria@kria.test', password: 'Passw0rd1', setupToken: 'setup-1' });
    });

    // The player portal is off for now: the web signs up organizers only, with no role to pick.
    // LAUNCH-AUDIT B8: sign-up asks for agreement to the terms and privacy policy, with links to both.
    it('shows the consent line with both links', () => {
        renderSignUp();
        expect(screen.getByText(/By creating an account, you agree to Kria's/)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Terms of use' })).toHaveAttribute('href', '/terms');
        expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy');
    });

    // Final review #5: sign-up resets on every visit, so reading the terms must not leave the page.
    it('opens the terms and privacy policy in a new tab', () => {
        renderSignUp();
        for (const name of ['Terms of use', 'Privacy policy']) {
            const link = screen.getByRole('link', { name });
            expect(link).toHaveAttribute('target', '_blank');
            expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        }
    });

    it('signs up organisers only, with no role to pick', () => {
        renderSignUp();
        expect(screen.getByRole('heading', { level: 1, name: 'Create your organiser account.' })).toBeInTheDocument();
        expect(screen.queryByText(/as a player|player account/i)).toBeNull();
    });

    it("walks the three steps and stops when the passwords don't match", async () => {
        server.use(
            http.post(`${API}/organizer/auth/register`, () => HttpResponse.json({ data: { message: 'OTP sent.' } })),
            http.post(`${API}/organizer/auth/verify-otp`, () => HttpResponse.json({ data: { status: 'otp_verified', setupToken: 's' } })),
        );
        renderSignUp();
        const user = userEvent.setup();
        expect(screen.getByText('Organiser account · step 1 of 3')).toBeInTheDocument();

        await fillStepOne(user);
        expect(await screen.findByText('Organiser account · step 2 of 3')).toBeInTheDocument();
        expect(screen.getByText('We sent a 6-digit code to ria@kria.test.')).toBeInTheDocument();
        await user.type(screen.getByLabelText('Code'), '123456');
        await user.click(screen.getByRole('button', { name: 'Continue' }));

        expect(await screen.findByText('Organiser account · step 3 of 3')).toBeInTheDocument();
        await user.type(screen.getByLabelText('Password'), 'Passw0rd1');
        await user.type(screen.getByLabelText('Confirm password'), 'Passw0rd2');
        await user.click(screen.getByRole('button', { name: 'Create account' }));
        // msw's onUnhandledRequest: 'error' fails the test if set-password is called.
        expect(screen.getByRole('alert')).toHaveTextContent("Passwords don't match.");
    });
});
