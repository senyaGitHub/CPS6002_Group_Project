const {
    isValidBookingPeriod,
    bookingsOverlap
} = require('../../src/utils/validation');

describe('UNIT-01 Booking period validation', () => {
    const start = '2026-12-10T10:00:00Z';

    test('accepts an end time after the start', () => {
        expect(isValidBookingPeriod(
            start,
            '2026-12-10T11:00:00Z'
        )).toBe(true);
    });

    test('rejects equal start and end times', () => {
        expect(isValidBookingPeriod(start, start))
            .toBe(false);
    });

    test('rejects an end time before the start', () => {
        expect(isValidBookingPeriod(
            start,
            '2026-12-10T09:59:59Z'
        )).toBe(false);
    });

    test('rejects invalid dates', () => {
        expect(isValidBookingPeriod('invalid', start))
            .toBe(false);
    });

    test('accepts a duration of one second', () => {
        expect(isValidBookingPeriod(
            start,
            '2026-12-10T10:00:01Z'
        )).toBe(true);
    });
});

describe('Booking overlap validation', () => {
    const start = '2026-12-10T10:00:00Z';
    const end = '2026-12-10T11:00:00Z';

    test('detects overlapping bookings', () => {
        expect(bookingsOverlap(
            start, end,
            '2026-12-10T10:30:00Z',
            '2026-12-10T11:30:00Z'
        )).toBe(true);
    });

    test('allows back-to-back bookings', () => {
        expect(bookingsOverlap(
            start, end,
            '2026-12-10T11:00:00Z',
            '2026-12-10T12:00:00Z'
        )).toBe(false);
    });

    test('detects identical booking periods', () => {
        expect(bookingsOverlap(
            start, end, start, end
        )).toBe(true);
    });
});