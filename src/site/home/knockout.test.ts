import { expect, it } from 'vitest';
import { DRAW_ROUNDS } from './data';
import { knockoutLayout } from './knockout';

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
