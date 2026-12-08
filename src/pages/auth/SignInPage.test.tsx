import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import authReducer from '@/store/slices/authSlice';
import { server } from '@/test/server';
import SignInPage from './SignInPage';

const API = 'https://api.kria.club';
const signedIn = { data: { accessToken: 'a', organizer: { _id: 'o1' } } };

function renderAt(preloadedState?: { auth: ReturnType<typeof authReducer> }) {
    const store = configureStore({ reducer: { auth: authReducer }, preloadedState });
    render(
        <Provider store={store}>
            <MemoryRouter initialEntries={['/login']}>
                <Routes>
                    <Route path="/login" element={<SignInPage />} />
                    <Route path="/organizer/home" element={<p>Dashboard</p>} />
                </Routes>
            </MemoryRouter>
        </Provider>,
    );
}

afterEach(() => localStorage.clear());

describe('SignInPage', () => {
    it('signs an organiser in with a password and opens the dashboard', async () => {
        let body: unknown;
        server.use(http.post(`${API}/organizer/auth/login`, async ({ request }) => { body = await request.json(); return HttpResponse.json(signedIn); }));
        renderAt();
        const user = userEvent.setup();

        await user.type(screen.getByLabelText('Email'), 'ria@kria.test');
        await user.type(screen.getByLabelText('Password'), 'Passw0rd1');
        await user.click(screen.getByRole('button', { name: 'Sign in' }));

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();
        expect(body).toEqual({ email: 'ria@kria.test', password: 'Passw0rd1' });
    });

    it('switches to an emailed code and signs in with it', async () => {
        const asked: unknown[] = [];
        const verified: unknown[] = [];
        server.use(
            http.post(`${API}/organizer/auth/login/otp`, async ({ request }) => { asked.push(await request.json()); return HttpResponse.json({ data: { message: 'OTP sent.' } }); }),
            http.post(`${API}/organizer/auth/login/otp/verify`, async ({ request }) => { verified.push(await request.json()); return HttpResponse.json(signedIn); }),
        );
        renderAt();
        const user = userEvent.setup();

        await user.click(screen.getByRole('button', { name: 'Email me a code instead' }));
        expect(screen.queryByLabelText('Password')).toBeNull();
        await user.type(screen.getByLabelText('Email'), 'ria@kria.test');
        await user.click(screen.getByRole('button', { name: 'Send code' }));
        await user.type(await screen.findByLabelText('Code'), '123456');
        await user.click(screen.getByRole('button', { name: 'Sign in' }));

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();
        expect(asked).toEqual([{ email: 'ria@kria.test' }]);
        expect(verified).toEqual([{ email: 'ria@kria.test', otp: '123456' }]);
    });

    // A typo means the code never arrives; fixing the email must let the person send a new one.
    it('asks for a new code after the email is corrected', async () => {
        const asked: unknown[] = [];
        server.use(http.post(`${API}/organizer/auth/login/otp`, async ({ request }) => { asked.push(await request.json()); return HttpResponse.json({ data: { message: 'OTP sent.' } }); }));
        renderAt();
        const user = userEvent.setup();

        await user.click(screen.getByRole('button', { name: 'Email me a code instead' }));
        await user.type(screen.getByLabelText('Email'), 'ria@kria.tset');
        await user.click(screen.getByRole('button', { name: 'Send code' }));
        await screen.findByLabelText('Code');
        await user.clear(screen.getByLabelText('Email'));
        await user.type(screen.getByLabelText('Email'), 'ria@kria.test');
        expect(screen.queryByLabelText('Code')).toBeNull();
        await user.click(screen.getByRole('button', { name: 'Send code' }));
        await screen.findByLabelText('Code');
        expect(asked).toEqual([{ email: 'ria@kria.tset' }, { email: 'ria@kria.test' }]);
    });

    // The player portal is off: a leftover player session must not bounce into the dashboard.
    it('keeps the form for a leftover player session', () => {
        renderAt({ auth: { ...authReducer(undefined, { type: '@@init' }), accessToken: 't', role: 'player' } });
        expect(screen.getByRole('heading', { level: 1, name: 'Welcome back.' })).toBeInTheDocument();
        expect(screen.queryByText('Dashboard')).toBeNull();
    });
});
