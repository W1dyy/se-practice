import { describe, test, expect } from 'vitest';
import { ROOM_A101, REASON_CODES, availabilityReason, canBook, checkAvailability } from './booking';
import { checkAvailabilityForm, parseAvailabilityForm, parseTime, type AvailabilityForm } from './validation';

// Week 12 contract cases. Fixed fictional data: Room A-101, B1 10:00-11:00, B2 14:00-15:00,
// current time 09:00, room not blocked unless the case says so. Each case goes through the same
// path as the page: validation.ts parses the form, booking.ts decides.

const EXPECTED_BOOKINGS = [
  { id: 'B1', start: 600, end: 660 },
  { id: 'B2', start: 840, end: 900 },
];

const form = (start: string, durationMinutes: string, over: Partial<AvailabilityForm> = {}): AvailabilityForm => ({
  start,
  durationMinutes,
  roomBlocked: false,
  now: '09:00',
  ...over,
});
const check = (f: AvailabilityForm) => checkAvailabilityForm(f, ROOM_A101);

// The seven cases T1-T7, reused by T8 to check the bookings afterwards.
const CASES: [string, AvailabilityForm, boolean, string][] = [
  ['T1', form('11:30', '60'), true, 'available'],
  ['T2', form('10:30', '60'), false, 'overlap'],
  ['T3', form('11:30', '60', { roomBlocked: true }), false, 'room_blocked'],
  ['T4', form('11:30', '0'), false, 'invalid_time'],
  ['T5', form('11:30', '121'), false, 'too_long'],
  ['T6', form('08:00', '30'), false, 'past_time'],
  ['T7', form('13:00', '60'), true, 'available'],
];

const expectMessage = (message: string) => {
  expect(typeof message).toBe('string');
  expect(message.trim().length).toBeGreaterThan(10);
  expect(message).toMatch(/[.]$/);
};

describe('Week 12 contract cases', () => {
  test('T1 SC1 SC3: 11:30 + 60 min (11:30-12:30) is available', () => {
    const r = check(form('11:30', '60'));
    expect(r).toMatchObject({ isAvailable: true, reasonCode: 'available' });
    expect(r.message).toBe('Room A-101 is available for 11:30–12:30 (60 minutes).');
  });

  test('T2 SC3: 10:30 + 60 min overlaps B1 10:00-11:00', () => {
    const r = check(form('10:30', '60'));
    expect(r).toMatchObject({ isAvailable: false, reasonCode: 'overlap' });
    expect(r.message).toContain('B1');
    expect(r.message).toContain('overlaps');
    expectMessage(r.message);
  });

  test('T3 SC4: 11:30 + 60 min with the room blocked is room_blocked', () => {
    const r = check(form('11:30', '60', { roomBlocked: true }));
    expect(r).toMatchObject({ isAvailable: false, reasonCode: 'room_blocked' });
    expect(r.message).toContain('blocked');
  });

  test('T4 SC2 SC6: 11:30 + 0 min is invalid_time with understandable feedback', () => {
    const r = check(form('11:30', '0'));
    expect(r).toMatchObject({ isAvailable: false, reasonCode: 'invalid_time' });
    expect(r.message).toBe('The duration must be greater than zero minutes.');
  });

  test('T5 SC2: 11:30 + 121 min is too_long', () => {
    const r = check(form('11:30', '121'));
    expect(r).toMatchObject({ isAvailable: false, reasonCode: 'too_long' });
    expect(r.message).toContain('at most 120 minutes');
  });

  test('T6 SC1: 08:00 + 30 min at current time 09:00 is past_time', () => {
    const r = check(form('08:00', '30'));
    expect(r).toMatchObject({ isAvailable: false, reasonCode: 'past_time' });
    expect(r.message).toContain('09:00');
  });

  test('T7 SC3: 13:00 + 60 min ends exactly when B2 starts (touching) and is available', () => {
    const r = check(form('13:00', '60'));
    expect(r).toMatchObject({ isAvailable: true, reasonCode: 'available' });
    expect(r.message).toContain('13:00–14:00');
  });

  test('T8 SC5: after T1-T7 the bookings are still exactly B1 and B2', () => {
    // Runs after T1-T7 above (Vitest runs a file's tests in order), and repeats them here so it
    // does not depend on that order.
    for (const [name, f, isAvailable, reasonCode] of CASES) {
      expect(check(f), name).toMatchObject({ isAvailable, reasonCode });
    }
    expect(ROOM_A101.bookings).toEqual(EXPECTED_BOOKINGS);
    expect(ROOM_A101.bookings).toHaveLength(2);
    expect(Object.isFrozen(ROOM_A101.bookings)).toBe(true);
    expect(ROOM_A101.bookings.every(b => Object.isFrozen(b))).toBe(true);
  });
});

describe('SC6 invalid input gives invalid_time with understandable feedback', () => {
  test.each([
    ['abc', 'The duration must be a whole number of minutes, for example 60.'],
    ['-5', 'The duration must be greater than zero minutes.'],
    ['1.5', 'The duration must be a whole number of minutes, for example 60.'],
    ['<img src=x onerror=alert(1)>', 'The duration must be a whole number of minutes, for example 60.'],
  ])('duration %j is invalid_time', (duration, message) => {
    const r = check(form('11:30', duration));
    expect(r).toEqual({ isAvailable: false, reasonCode: 'invalid_time', message });
    // The raw input is never echoed back into the message.
    expect(r.message).not.toContain('<');
    expect(r.message).not.toContain('onerror');
  });

  test.each(['', '   ', '1e2', '0x10', '60 min', 'Infinity', 'NaN', '-0', '+0'])('duration %j is invalid_time', duration => {
    expect(check(form('11:30', duration))).toMatchObject({ isAvailable: false, reasonCode: 'invalid_time' });
  });

  test('an end after 24:00 is invalid_time (rule 1 runs before too_long)', () => {
    expect(check(form('23:30', '60'))).toMatchObject({ isAvailable: false, reasonCode: 'invalid_time' });
    expect(check(form('11:30', '100000'))).toMatchObject({ isAvailable: false, reasonCode: 'invalid_time' });
    // Ending exactly at 24:00 is allowed.
    expect(check(form('23:00', '60'))).toMatchObject({ isAvailable: true, reasonCode: 'available' });
  });

  test('a missing or malformed start or current time is invalid_time', () => {
    expect(check(form('', '60')).message).toMatch(/start time/);
    expect(check(form('25:00', '60')).reasonCode).toBe('invalid_time');
    expect(check(form('11:30', '60', { now: '' })).message).toMatch(/current time/);
    expect(check(form('11:30', '60', { now: '9:00' })).reasonCode).toBe('invalid_time');
  });

  test('parseTime accepts HH:MM within the day only', () => {
    expect(parseTime('00:00')).toBe(0);
    expect(parseTime('23:59')).toBe(1439);
    for (const bad of ['24:00', '12:60', '9:00', '', 'abc', '12:00:00']) expect(parseTime(bad), bad).toBeNull();
  });
});

describe('boundaries and rule order', () => {
  test('SC2: 120 minutes and 1 minute are allowed; 121 is too_long', () => {
    expect(check(form('11:30', '120')).reasonCode).toBe('available'); // 11:30-13:30, before B2
    expect(check(form('11:30', '1')).reasonCode).toBe('available');
    expect(check(form('16:00', '121')).reasonCode).toBe('too_long');
  });

  test('SC1: a start equal to the current time is past_time', () => {
    expect(check(form('09:00', '30')).reasonCode).toBe('past_time');
    expect(check(form('09:01', '30')).reasonCode).toBe('available');
  });

  test('SC3: touching B1 at its end is available; 1 minute into B2 is overlap', () => {
    expect(check(form('11:00', '60')).reasonCode).toBe('available');
    expect(check(form('13:01', '60')).reasonCode).toBe('overlap');
  });

  test('rule order: past before too_long before room_blocked before overlap', () => {
    expect(check(form('08:00', '200', { roomBlocked: true })).reasonCode).toBe('past_time');
    expect(check(form('10:00', '121', { roomBlocked: true })).reasonCode).toBe('too_long');
    expect(check(form('10:30', '60', { roomBlocked: true })).reasonCode).toBe('room_blocked');
    // invalid_time (duration) wins over everything, even a past start.
    expect(check(form('08:00', '0', { roomBlocked: true })).reasonCode).toBe('invalid_time');
  });
});

describe('validation and the checker agree', () => {
  test('a valid form becomes exactly the numeric request availabilityReason takes', () => {
    const parsed = parseAvailabilityForm(form('11:30', '60'), ROOM_A101);
    expect(parsed).toEqual({
      ok: true,
      request: { start: 690, end: 750, now: 540, blocked: false, bookings: [{ start: 600, end: 660 }, { start: 840, end: 900 }] },
    });
  });

  test('isAvailable equals canBook and reasonCode equals availabilityReason for valid forms (grid)', () => {
    for (let start = 0; start < 1440; start += 15) {
      for (const duration of [1, 15, 30, 60, 119, 120, 121, 180]) {
        for (const roomBlocked of [false, true]) {
          const hh = String(Math.floor(start / 60)).padStart(2, '0');
          const mm = String(start % 60).padStart(2, '0');
          const f = form(`${hh}:${mm}`, String(duration), { roomBlocked });
          const parsed = parseAvailabilityForm(f, ROOM_A101);
          const r = check(f);
          expect(REASON_CODES).toContain(r.reasonCode);
          expect(r.isAvailable).toBe(r.reasonCode === 'available');
          if (parsed.ok) {
            expect(r.isAvailable).toBe(canBook(parsed.request));
            expect(r.reasonCode).toBe(availabilityReason(parsed.request));
          } else {
            expect(r.reasonCode).toBe('invalid_time');
          }
        }
      }
    }
    expect(ROOM_A101.bookings).toEqual(EXPECTED_BOOKINGS);
  });

  test('checkAvailability does not change the request it is given', () => {
    const request = { start: 630, end: 690, now: 540, blocked: false, bookings: [{ start: 600, end: 660 }] };
    const before = structuredClone(request);
    expect(checkAvailability(request, ROOM_A101).reasonCode).toBe('overlap');
    expect(request).toEqual(before);
  });

  test('the same input always gives the same result', () => {
    for (const [name, f] of CASES) expect(check(f), name).toEqual(check(f));
  });
});
