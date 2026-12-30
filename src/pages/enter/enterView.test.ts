import { describe, expect, it } from 'vitest';
import { ageOn, guardianNeeded, normaliseIndianMobile, tooYoung } from './enterView';

// The server's cases (server/test/phone.test.ts): the page must accept and refuse the same numbers.
describe('normaliseIndianMobile', () => {
    it.each([['9876543210', '9876543210'], ['+91 98765 43210', '9876543210'], ['098765-43210', '9876543210'], ['919876543210', '9876543210']])(
        'normalises %s', (a, b) => expect(normaliseIndianMobile(a)).toBe(b));

    it.each(['12345', '5876543210', '98765432101'])('refuses %s', a => expect(normaliseIndianMobile(a)).toBeNull());
});

describe('age rules', () => {
    const today = new Date(2026, 11, 30);

    it('counts whole years, turning on the birthday', () => {
        expect(ageOn('2013-12-30', today)).toBe(13);
        expect(ageOn('2013-12-31', today)).toBe(12);
    });

    it.each([
        ['2013-12-31', true, false], // 12
        ['2013-12-30', false, true], // exactly 13
        ['2008-12-31', false, true], // 17
        ['2008-12-30', false, false], // exactly 18
        ['', false, false],
    ])('%s: too young %s, guardian %s', (dob, young, guardian) => {
        expect(tooYoung(dob, today)).toBe(young);
        expect(guardianNeeded(dob, today)).toBe(guardian);
    });
});
