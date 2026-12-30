import { describe, expect, it, onTestFinished } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { RegistrationFormView } from '@/api/registrationForm';
import { GATEWAYS } from '@/lib/gateways';
import { server } from '@/test/server';
import RegistrationFormDrawer from './RegistrationFormDrawer';

const API = 'https://api.kria.club';
const URL = 'https://kria.club/enter/f1';
const envelope = (data: unknown) => HttpResponse.json({ data: { success: true, message: 'ok', data }, statusCode: 200, success: true });
const form = (patch: Partial<RegistrationFormView> = {}): RegistrationFormView => ({
    _id: 'f1', tournamentId: 't1', categoryId: 'c1', gateway: 'cashfree', status: 'open', url: URL, ...patch,
});

/** Renders the drawer over a fake form store; `puts` and `posts` record the request bodies. */
function setup(initial: RegistrationFormView | null) {
    let current = initial;
    const puts: unknown[] = [];
    const posts: unknown[] = [];
    server.use(
        http.get(`${API}/forms/categories/c1`, () => envelope(current)),
        http.put(`${API}/forms/categories/c1`, async ({ request }) => {
            const body = await request.json() as { gateway: RegistrationFormView['gateway'] };
            puts.push(body);
            current = form({ ...current, gateway: body.gateway });
            return envelope(current);
        }),
        http.post(`${API}/forms/f1/status`, async ({ request }) => {
            const body = await request.json() as { status: RegistrationFormView['status'] };
            posts.push(body);
            current = form({ ...current, status: body.status });
            return envelope(current);
        }),
    );
    render(<RegistrationFormDrawer category={{ _id: 'c1', name: "Men's Singles Open", registrationFee: 500 }} onClose={() => {}} />);
    return { puts, posts, user: userEvent.setup() };
}

describe('RegistrationFormDrawer', () => {
    it('publishes a Cashfree form and shows its link to copy', async () => {
        const { puts, user } = setup(null);

        expect(await screen.findByRole('combobox', { name: 'Gateway' })).toHaveValue('cashfree');
        await user.click(screen.getByRole('button', { name: 'Publish form' }));

        expect(await screen.findByRole('link', { name: URL })).toHaveAttribute('href', URL);
        expect(puts).toEqual([{ gateway: 'cashfree' }]);
        expect(screen.queryByRole('button', { name: 'Publish form' })).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Copy form link' }));
        expect(await navigator.clipboard.readText()).toBe(URL);
    });

    it('closes and reopens a published form', async () => {
        const { posts, user } = setup(form());

        await user.click(await screen.findByRole('button', { name: 'Close form' }));
        await user.click(await screen.findByRole('button', { name: 'Reopen form' }));

        expect(await screen.findByRole('link', { name: URL })).toBeInTheDocument();
        expect(posts).toEqual([{ status: 'closed' }, { status: 'open' }]);
    });

    it('saves a newly picked gateway on a published form', async () => {
        // Cashfree is the only gateway today; a second one lets the select change.
        const list = GATEWAYS as unknown as { key: string; label: string }[];
        list.push({ key: 'other', label: 'Other' });
        onTestFinished(() => { list.pop(); });
        const { puts, user } = setup(form());

        await user.selectOptions(await screen.findByRole('combobox', { name: 'Gateway' }), 'other');

        expect(await screen.findByRole('combobox', { name: 'Gateway' })).toHaveValue('other');
        expect(puts).toEqual([{ gateway: 'other' }]);
    });

    it('shows the server message when publishing fails', async () => {
        const { user } = setup(null);
        server.use(http.put(`${API}/forms/categories/c1`, () =>
            HttpResponse.json({ message: 'Only a paid category can have a registration form.' }, { status: 400 })));

        await user.click(await screen.findByRole('button', { name: 'Publish form' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Only a paid category can have a registration form.');
        expect(screen.getByRole('button', { name: 'Publish form' })).toBeEnabled();
    });

    it('does not offer to publish when the form fails to load', async () => {
        server.use(http.get(`${API}/forms/categories/c1`, () => HttpResponse.json({ message: 'Category not found.' }, { status: 404 })));
        render(<RegistrationFormDrawer category={{ _id: 'c1', name: "Men's Singles Open", registrationFee: 500 }} onClose={() => {}} />);

        expect(await screen.findByRole('alert')).toHaveTextContent('Category not found.');
        expect(screen.queryByRole('button', { name: 'Publish form' })).not.toBeInTheDocument();
    });
});
