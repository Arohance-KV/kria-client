import { ageAt, isMinor, MIN_AGE } from '@/lib/age';

/** A 10-digit Indian mobile number from however it was typed, or null. The server's rule (utils/phone.ts). */
export function normaliseIndianMobile(raw: string): string | null {
    let digits = raw.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** Whole years old on `today` for a YYYY-MM-DD date of birth; NaN when there is none. */
export const ageOn = (dob: string, today: Date): number => ageAt(dob, today);
export const guardianNeeded = (dob: string, today: Date): boolean => isMinor(dob, today);
export const tooYoung = (dob: string, today: Date): boolean => ageAt(dob, today) < MIN_AGE;

// Tournament dates read in India's time zone, whatever the player's device says.
const DAY = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' });
const partsOf = (date: string | Date) => {
    const parts = DAY.formatToParts(new Date(date));
    const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value ?? '';
    return { day: get('day'), month: get('month'), year: get('year') };
};

/** "16 Jan 2027", "16 to 18 Jan 2027", "30 Jan to 2 Feb 2027" or "30 Dec 2026 to 2 Jan 2027". */
export function dateRange(startIso: string, endIso: string): string {
    const a = partsOf(startIso), b = partsOf(endIso);
    if (a.year !== b.year) return `${a.day} ${a.month} ${a.year} to ${b.day} ${b.month} ${b.year}`;
    if (a.month !== b.month) return `${a.day} ${a.month} to ${b.day} ${b.month} ${b.year}`;
    if (a.day !== b.day) return `${a.day} to ${b.day} ${b.month} ${b.year}`;
    return `${a.day} ${a.month} ${a.year}`;
}

/** The summary strip's form: like dateRange with dashes, and no year when it's this year. */
export function shortDateRange(startIso: string, endIso: string, today: Date): string {
    const a = partsOf(startIso), b = partsOf(endIso);
    if (a.year !== b.year) return `${a.day} ${a.month} ${a.year}–${b.day} ${b.month} ${b.year}`;
    const year = a.year === partsOf(today).year ? '' : ` ${a.year}`;
    if (a.month !== b.month) return `${a.day} ${a.month}–${b.day} ${b.month}${year}`;
    if (a.day !== b.day) return `${a.day}–${b.day} ${b.month}${year}`;
    return `${a.day} ${a.month}${year}`;
}

/** The share of a capped category's places already taken, 0 to 1; null without a cap. */
export function takenShare(spotsLeft: number | null, max?: number): number | null {
    if (spotsLeft === null || !max || max <= 0) return null;
    return (max - spotsLeft) / max;
}
