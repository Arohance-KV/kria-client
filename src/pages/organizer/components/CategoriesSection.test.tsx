import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import categoryReducer from '@/store/slices/categorySlice';
import registrationReducer from '@/store/slices/registrationSlice';
import { server } from '@/test/server';
import { ReadOnlyContext, SectionNavContext } from '../ui';
import CategoriesSection from './CategoriesSection';

const API = 'https://api.kria.club';
const envelope = (data: unknown) => HttpResponse.json({ data: { data } });

const cat = (patch = {}) => ({
    _id: 'c1', tournamentId: 't1', name: "Men's Singles Open", sport: 'badminton', gender: 'male',
    ageGroup: { label: 'Open' }, matchType: 'singles', matchFormat: { bestOf: 3, pointsPerGame: 21 },
    bracketType: 'knockout', isPaidRegistration: true, registrationFee: 500, maxRegistrations: 32, status: 'setup', isActive: true,
    ...patch,
});

function setup(categories: unknown[], readOnly = false) {
    let list = categories;
    const calls: string[] = [];
    server.use(
        http.get(`${API}/tournaments/t1/categories`, () => { calls.push('GET categories'); return envelope(list); }),
    );
    const goTo = vi.fn();
    const store = configureStore({ reducer: { category: categoryReducer, registration: registrationReducer } });
    render(
        <Provider store={store}>
            <SectionNavContext.Provider value={goTo}>
                <ReadOnlyContext.Provider value={readOnly}>
                    <CategoriesSection tournamentId="t1" sports={['badminton']} />
                </ReadOnlyContext.Provider>
            </SectionNavContext.Provider>
        </Provider>,
    );
    return { calls, goTo, store, setList: (l: unknown[]) => { list = l; } };
}

describe('CategoriesSection', () => {
    it('asks before the next step, then calls that step’s endpoint and refreshes the page counts', async () => {
        const { calls, store, setList } = setup([cat()]);
        let opened = false;
        server.use(http.post(`${API}/categories/c1/open-registration`, () => {
            opened = true;
            setList([cat({ status: 'registration' })]);
            return envelope(cat({ status: 'registration' }));
        }));
        const user = userEvent.setup();

        await user.click(await screen.findByRole('button', { name: 'Open registration' }));
        expect(opened).toBe(false); // first click only asks
        expect(screen.getByText(/Players can register for this category\./)).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Yes, open registration' }));

        expect(await screen.findByRole('button', { name: 'Start auction' })).toBeInTheDocument();
        expect(opened).toBe(true);
        // The registration store (Overview counts, sidebar) is refetched too.
        await waitFor(() => expect(store.getState().registration.categories[0]?.status).toBe('registration'));
        expect(calls.length).toBeGreaterThanOrEqual(2);
    });

    // LAUNCH-AUDIT H12: starting the auction here used the server's default increment and
    // no limit, and they can't be changed once it runs. The Auction console starts it with its settings.
    it('moves the category to Auction but leaves the auction itself to the Auction console', async () => {
        setup([cat({ status: 'registration' })]);
        const hits: string[] = [];
        server.use(
            http.post(`${API}/categories/c1/start-auction`, () => { hits.push('start-auction'); return envelope(cat({ status: 'auction' })); }),
            http.post(`${API}/auction/start`, () => { hits.push('auction/start'); return envelope({}); }),
        );
        const user = userEvent.setup();

        await user.click(await screen.findByRole('button', { name: 'Start auction' }));
        expect(screen.getByText(/Set the bid increment and price limit in Auction/)).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Yes, start auction' }));

        expect(await screen.findByRole('button', { name: 'Set up bracket' })).toBeInTheDocument();
        expect(hits).toEqual(['start-auction']);
    });

    it('sends auction categories to Brackets and team leagues to Team league instead of acting here', async () => {
        const { goTo } = setup([
            cat({ status: 'auction' }),
            cat({ _id: 'c2', name: 'Open Team League', bracketType: 'team_league', status: 'groups_configured', teamLeagueConfig: { subTeamSlots: [{}, {}, {}] } }),
        ]);
        const user = userEvent.setup();

        await user.click(await screen.findByRole('button', { name: 'Set up bracket' }));
        expect(goTo).toHaveBeenLastCalledWith('brackets');
        await user.click(screen.getByRole('button', { name: 'Manage in Team league' }));
        expect(goTo).toHaveBeenLastCalledWith('team_league');
        expect(screen.getByText(/3 sub-matches per tie/)).toBeInTheDocument();
    });

    it('shows a failed step on its row', async () => {
        setup([cat({ status: 'bracket_configured' })]);
        server.use(http.post(`${API}/categories/c1/start`, () => HttpResponse.json({ message: 'Generate the bracket first.' }, { status: 400 })));
        const user = userEvent.setup();

        await user.click(await screen.findByRole('button', { name: 'Start category' }));
        await user.click(screen.getByRole('button', { name: 'Yes, start category' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Generate the bracket first.');
    });

    it('deletes only after the confirm and warns when the category has results', async () => {
        const { store } = setup([cat({ status: 'ongoing' })]);
        let deleted = false;
        server.use(http.delete(`${API}/categories/c1`, () => { deleted = true; return envelope(null); }));
        const user = userEvent.setup();

        await user.click(await screen.findByRole('button', { name: "More actions for Men's Singles Open" }));
        await user.click(await screen.findByRole('menuitem', { name: 'Delete category' }));
        expect(deleted).toBe(false);
        const bar = screen.getByRole('alertdialog', { name: 'Delete category' });
        expect(bar).toHaveTextContent("Delete Men's Singles Open? It already has matches and results. This can’t be undone.");
        await user.click(within(bar).getByRole('button', { name: 'Delete category' }));

        await waitFor(() => expect(screen.queryByText("Men's Singles Open")).not.toBeInTheDocument());
        expect(deleted).toBe(true);
        expect(store.getState().category.categories).toHaveLength(0);
    });

    it('moves a category back a stage from the dialog', async () => {
        setup([cat({ status: 'ongoing' })]);
        let body: unknown = null;
        server.use(http.post(`${API}/categories/c1/status`, async ({ request }) => {
            body = await request.json();
            return envelope(cat({ status: 'bracket_configured' }));
        }));
        const user = userEvent.setup();

        await user.click(await screen.findByRole('button', { name: "More actions for Men's Singles Open" }));
        await user.click(await screen.findByRole('menuitem', { name: 'Move to an earlier stage…' }));
        const dialog = screen.getByRole('dialog', { name: 'Move to an earlier stage' });
        expect(within(dialog).getByRole('button', { name: 'Move' })).toBeDisabled();
        await user.click(within(dialog).getByRole('radio', { name: /Bracket ready/ }));
        await user.click(within(dialog).getByRole('button', { name: 'Move to Bracket ready' }));

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(body).toEqual({ status: 'bracket_configured' });
        expect(await screen.findByRole('button', { name: 'Start category' })).toBeInTheDocument();
    });

    it('shows a load failure instead of the empty state', async () => {
        server.use(http.get(`${API}/tournaments/t1/categories`, () => HttpResponse.json({ message: 'Server unavailable.' }, { status: 503 })));
        const store = configureStore({ reducer: { category: categoryReducer, registration: registrationReducer } });
        render(<Provider store={store}><CategoriesSection tournamentId="t1" sports={['badminton']} /></Provider>);

        expect(await screen.findByText('Couldn’t load categories')).toBeInTheDocument();
        expect(screen.getByText('Server unavailable.')).toBeInTheDocument();
        expect(screen.queryByText('No categories yet')).not.toBeInTheDocument();
    });

    it('offers Registration form only on paid categories', async () => {
        setup([
            cat(),
            cat({ _id: 'c2', name: 'Free Singles', isPaidRegistration: false }),
            cat({ _id: 'c3', name: 'Zero Fee Singles', registrationFee: 0 }),
        ]);
        server.use(http.get(`${API}/forms/categories/c1`, () => envelope(null)));
        const user = userEvent.setup();

        for (const name of ['Free Singles', 'Zero Fee Singles']) {
            await user.click(await screen.findByRole('button', { name: `More actions for ${name}` }));
            expect(screen.getByRole('menuitem', { name: 'Delete category' })).toBeInTheDocument();
            expect(screen.queryByRole('menuitem', { name: 'Registration form' })).not.toBeInTheDocument();
            await user.keyboard('{Escape}');
        }
        await user.click(screen.getByRole('button', { name: "More actions for Men's Singles Open" }));
        await user.click(await screen.findByRole('menuitem', { name: 'Registration form' }));

        const drawer = screen.getByRole('dialog', { name: 'Registration form' });
        expect(await within(drawer).findByRole('button', { name: 'Publish form' })).toBeInTheDocument();
        await user.click(within(drawer).getByRole('button', { name: 'Close' }));
        expect(screen.queryByRole('dialog', { name: 'Registration form' })).not.toBeInTheDocument();
    });

    it('leaves only analytics when the tournament is locked', async () => {
        setup([cat({ status: 'ongoing' }), cat({ _id: 'c2', name: "Women's Doubles", status: 'completed' })], true);

        await userEvent.click(await screen.findByRole('button', { name: "More actions for Women's Doubles" }));
        expect(screen.getAllByRole('menuitem').map(i => i.textContent)).toEqual(['Analytics & awards']);
        expect(screen.queryByRole('button', { name: "More actions for Men's Singles Open" })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Complete category' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Add category/ })).not.toBeInTheDocument();
    });
});
