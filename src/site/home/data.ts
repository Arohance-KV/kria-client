// Example data for the home page's mock screens. Every section that shows it says so.

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');

export const TEAMS = ['Thunder Smashers', 'Court Kings', 'Net Ninjas', 'Rally Riders'];
export const PURSES = [62000, 48000, 71000, 35000];

export type Lot = { initials: string; name: string; role: string; base: number; price: number; buyer: number };
export const LOTS: Lot[] = [
    { initials: 'VK', name: 'Vikram K.', role: 'All-rounder', base: 2000, price: 16500, buyer: 0 },
    { initials: 'AM', name: 'Arjun M.', role: 'Batter', base: 1500, price: 9000, buyer: 2 },
    { initials: 'KD', name: 'Kiran D.', role: 'Bowler', base: 2500, price: 12500, buyer: 1 },
    { initials: 'SR', name: 'Sameer R.', role: 'Wicket-keeper', base: 1000, price: 7000, buyer: 3 },
];

export const DRAW_ROUNDS: string[][] = [
    ['Asha R.', 'Meera S.', 'Rohit P.', 'Dev A.', 'Kavya N.', 'Sana I.', 'Arjun M.', 'Nikhil T.'],
    ['Asha R.', 'Rohit P.', 'Kavya N.', 'Arjun M.'],
    ['Asha R.', 'Kavya N.'],
    ['Asha R.'],
];
