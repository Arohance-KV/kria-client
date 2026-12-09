/** A box in the knockout draw: `x` is its column's left edge, `y` its centre, `round` counts from 1. */
export type KoBox = { x: number; y: number; name: string; round: number; won: boolean };
export type KoLine = { d: string; round: number };

const COL = 320;
const W = 200;

/**
 * Lays out a single-elimination draw given each round's names, first round first.
 * First-round boxes sit 52 apart from y=60; each later box is centred between its two feeders.
 */
export function knockoutLayout(rounds: string[][]): { boxes: KoBox[]; lines: KoLine[] } {
    const cy: number[][] = [rounds[0].map((_, i) => 60 + 52 * i)];
    for (let r = 1; r < rounds.length; r++) cy[r] = rounds[r].map((_, i) => (cy[r - 1][2 * i] + cy[r - 1][2 * i + 1]) / 2);

    const last = rounds.length - 1;
    const boxes: KoBox[] = [];
    const lines: KoLine[] = [];
    rounds.forEach((names, r) => names.forEach((name, i) => {
        const next = Math.floor(i / 2);
        boxes.push({ x: r * COL, y: cy[r][i], name, round: r + 1, won: r === last || rounds[r + 1][next] === name });
        if (r < last) {
            const x0 = r * COL + W;
            lines.push({ round: r + 1, d: `M${x0} ${cy[r][i]}H${x0 + 60}V${cy[r + 1][next]}H${(r + 1) * COL}` });
        }
    }));
    return { boxes, lines };
}

export type KoMatch = { players: string[]; winner: string };

/** Each round's matches, first round first: pairs of names, the winner being whoever is in the next round. The last round is the champion alone. */
export function knockoutRounds(rounds: string[][]): KoMatch[][] {
    return rounds.map((names, r) => {
        const next = rounds[r + 1];
        if (!next) return [{ players: names, winner: names[0] }];
        return next.map((winner, i) => ({ players: names.slice(2 * i, 2 * i + 2), winner }));
    });
}
