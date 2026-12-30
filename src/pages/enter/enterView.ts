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
