import { expect, it } from 'vitest';
import { TV_START, tvStep, type TvState } from './tvLoop';

it('raises the bid to the lot price, then sells to its buyer', () => {
    let s: TvState = TV_START;
    const bids: number[] = [];
    while (s.phase !== 'sold') {
        s = tvStep(s).next;
        bids.push(s.bid);
    }
    expect(bids.slice(0, 4)).toEqual([3000, 4000, 5000, 6500]);
    expect(s.purses).toEqual([45500, 48000, 71000, 35000]);
    expect(TV_START.purses).toEqual([62000, 48000, 71000, 35000]); // not mutated
});

it('opens the next lot after a sale', () => {
    const r = tvStep({ ...TV_START, bid: 16500, phase: 'sold' });
    expect(r.next).toMatchObject({ lot: 1, lotNo: 15, bid: 1500, phase: 'open' });
    expect(r.delay).toBe(1400);
});

it('refills the purses when one runs low', () => {
    const r = tvStep({ lot: 3, lotNo: 20, bid: 7000, bidder: 3, purses: [62000, 48000, 71000, 9000], phase: 'bidding' });
    expect(r.next.purses).toEqual([62000, 48000, 71000, 35000]);
});

it('goes back to lot 1 after lot 48', () => {
    expect(tvStep({ ...TV_START, lotNo: 48, phase: 'sold' }).next.lotNo).toBe(1);
});
