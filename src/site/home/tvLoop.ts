import { LOTS, PURSES } from './data';

/** The venue screen's example auction: a lot opens, bids climb to its price, a team buys, the next lot opens. */
export type TvState = { lot: number; lotNo: number; bid: number; bidder: number; purses: number[]; phase: 'open' | 'bidding' | 'sold' };

export const TV_START: TvState = { lot: 0, lotNo: 14, bid: LOTS[0].base, bidder: 0, purses: PURSES, phase: 'open' };

/** One beat of the loop, and how long to show it. Never mutates `s`. */
export function tvStep(s: TvState): { next: TvState; delay: number } {
    const lot = LOTS[s.lot];
    if (s.phase === 'sold') {
        const i = (s.lot + 1) % LOTS.length;
        return { next: { ...s, lot: i, lotNo: s.lotNo >= 48 ? 1 : s.lotNo + 1, bid: LOTS[i].base, phase: 'open' }, delay: 1400 };
    }
    if (s.bid < lot.price) {
        const bid = Math.min(lot.price, s.bid + (s.bid < 5000 ? 1000 : 1500));
        const bidder = bid === lot.price ? lot.buyer : (s.bidder + 1) % PURSES.length;
        return { next: { ...s, bid, bidder, phase: 'bidding' }, delay: 1000 };
    }
    const purses = s.purses.map((p, i) => (i === lot.buyer ? p - lot.price : p));
    return { next: { ...s, bidder: lot.buyer, purses: purses.some(p => p < 8000) ? PURSES : purses, phase: 'sold' }, delay: 2600 };
}
