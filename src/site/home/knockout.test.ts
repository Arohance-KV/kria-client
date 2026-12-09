import { expect, it } from 'vitest';
import { DRAW_ROUNDS } from './data';
import { knockoutLayout, knockoutRounds } from './knockout';

const { boxes, lines } = knockoutLayout(DRAW_ROUNDS);

it('lays out eight players to a champion', () => {
    expect(boxes).toHaveLength(15);
    expect(lines).toHaveLength(14);
    expect(lines[0]).toEqual({ round: 1, d: 'M200 60H260V86H320' });
    expect(boxes[boxes.length - 1]).toEqual({ name: 'Asha R.', x: 960, y: 242, round: 4, won: true });
});

it('marks who went through', () => {
    expect(boxes.filter(b => b.round === 1 && b.won).map(b => b.name)).toEqual(['Asha R.', 'Rohit P.', 'Kavya N.', 'Arjun M.']);
});

it("gives each round's matches and who won", () => {
    const rounds = knockoutRounds(DRAW_ROUNDS);
    expect(rounds.map(r => r.length)).toEqual([4, 2, 1, 1]);
    expect(rounds[0][0]).toEqual({ players: ['Asha R.', 'Meera S.'], winner: 'Asha R.' });
    expect(rounds[1][1]).toEqual({ players: ['Kavya N.', 'Arjun M.'], winner: 'Kavya N.' });
    expect(rounds[3]).toEqual([{ players: ['Asha R.'], winner: 'Asha R.' }]);
});
