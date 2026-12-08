import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { server } from '@/test/server';
import ContactPage from './ContactPage';

// LAUNCH-AUDIT H24: the form faked a send with setTimeout; nothing reached Kria.

const API = 'https://api.kria.club';

async function fillAndSend(user: ReturnType<typeof userEvent.setup>) {
    // By label: every field is tied to its visible label.
    await user.type(screen.getByLabelText('Name'), 'Ria Sen');
    await user.type(screen.getByLabelText('Email'), 'ria@kria.test');
    await user.type(screen.getByLabelText('Phone (optional)'), '98765 43210');
    await user.selectOptions(screen.getByLabelText('Subject'), 'Running a tournament');
    await user.type(screen.getByLabelText('Message'), 'We run a district open.');
    await user.click(screen.getByRole('button', { name: 'Send message' }));
}

describe('ContactPage', () => {
    it('sends the message to Kria and says so', async () => {
        let body: unknown;
        server.use(http.post(`${API}/contact`, async ({ request }) => { body = await request.json(); return HttpResponse.json({ data: { data: true } }); }));
        render(<MemoryRouter><ContactPage /></MemoryRouter>);

        await fillAndSend(userEvent.setup());

        expect(await screen.findByText('Message sent.')).toBeInTheDocument();
        expect(body).toEqual({
            fullName: 'Ria Sen', email: 'ria@kria.test', isdCode: '+91', phoneNumber: '98765 43210',
            subject: 'Running a tournament', message: 'We run a district open.', iss: 'kria.club/contact',
        });
    });

    it('says the send failed and keeps what was typed', async () => {
        server.use(http.post(`${API}/contact`, () => HttpResponse.json({ message: 'Too many requests.' }, { status: 429 })));
        render(<MemoryRouter><ContactPage /></MemoryRouter>);

        await fillAndSend(userEvent.setup());

        expect(await screen.findByRole('alert')).toHaveTextContent('Too many requests.');
        expect(screen.queryByText('Message sent.')).not.toBeInTheDocument();
        expect(screen.getByLabelText('Name')).toHaveValue('Ria Sen');
    });
});
