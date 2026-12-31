import { describe, expect, it } from 'vitest';
import { ageOn, dateRange, guardianNeeded, normaliseIndianMobile, shortDateRange, takenShare, tooYoung } from './enterView';

// Spec 5.2.9: dates in India's time zone, as compact as the range allows.
describe('dateRange', () => {
    it.each([
        ['2027-01-16T04:00:00.000Z', '2027-01-16T10:00:00.000Z', '16 Jan 2027'],
        ['2027-01-10T00:00:00.000Z', '2027-01-12T00:00:00.000Z', '10 to 12 Jan 2027'],
        ['2027-01-30T00:00:00.000Z', '2027-02-02T00:00:00.000Z', '30 Jan to 2 Feb 2027'],
        ['2026-12-30T00:00:00.000Z', '2027-01-02T00:00:00.000Z', '30 Dec 2026 to 2 Jan 2027'],
        ['2027-01-15T20:00:00.000Z', '2027-01-17T20:00:00.000Z', '16 to 18 Jan 2027'], // past midnight in India
    ])('%s to %s reads %s', (a, b, out) => expect(dateRange(a, b)).toBe(out));
});

describe('shortDateRange', () => {
    const today = new Date('2027-01-01T06:00:00.000Z');
    it.each([
        ['2027-01-10T00:00:00.000Z', '2027-01-12T00:00:00.000Z', '10–12 Jan'],
        ['2027-01-30T00:00:00.000Z', '2027-02-02T00:00:00.000Z', '30 Jan–2 Feb'],
        ['2027-01-16T04:00:00.000Z', '2027-01-16T10:00:00.000Z', '16 Jan'],
        ['2028-01-10T00:00:00.000Z', '2028-01-12T00:00:00.000Z', '10–12 Jan 2028'],
        ['2027-12-30T00:00:00.000Z', '2028-01-02T00:00:00.000Z', '30 Dec 2027–2 Jan 2028'],
    ])('%s to %s reads %s', (a, b, out) => expect(shortDateRange(a, b, today)).toBe(out));
});

describe('takenShare', () => {
    it('is the share of places taken', () => expect(takenShare(5, 32)).toBe(27 / 32));
    it('is null without a cap', () => { expect(takenShare(null)).toBeNull(); expect(takenShare(5)).toBeNull(); });
});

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
