import { test, expect } from 'vitest';
import { availabilityReason, canBook, checkRequest } from './booking';

const fixture = () => ({ now: 540, blocked: false, bookings: [{ start: 600, end: 660 }] });

test('T01 AC4: The existing interval ends at 660, so no occupied minute is shared.', () => {
  expect(canBook({ ...fixture(), start: 660, end: 720 })).toBe(true);
});

test('T02 AC1: Start equals the supplied current time; it must be strictly later.', () => {
  expect(canBook({ ...fixture(), start: 540, end: 570 })).toBe(false);
});

test('T03 AC1: Equal endpoints give an empty interval.', () => {
  expect(canBook({ ...fixture(), start: 720, end: 720 })).toBe(false);
});

test('T04 AC1: The end precedes the start.', () => {
  expect(canBook({ ...fixture(), start: 750, end: 720 })).toBe(false);
});

test('T05 AC1: The end exceeds the inclusive 1440 day boundary.', () => {
  expect(canBook({ ...fixture(), start: 1380, end: 1441 })).toBe(false);
});

test('T06 AC2: The duration is exactly 120 minutes, which is permitted.', () => {
  expect(canBook({ ...fixture(), start: 720, end: 840 })).toBe(true);
});

test('T07 AC2: The duration is 121 minutes, exceeding the cap by one.', () => {
  expect(canBook({ ...fixture(), start: 720, end: 841 })).toBe(false);
});

test('T08 AC4: The request ends where the existing booking starts, sharing no occupied time.', () => {
  expect(canBook({ ...fixture(), start: 570, end: 600 })).toBe(true);
});

test('T09 AC4: Both occupy minutes from 630 to 660.', () => {
  expect(canBook({ ...fixture(), start: 630, end: 690 })).toBe(false);
});

test('T10 AC4: The request contains the entire existing booking.', () => {
  expect(canBook({ ...fixture(), start: 570, end: 690 })).toBe(false);
});

test('T11 AC4: The request lies inside the occupied interval.', () => {
  expect(canBook({ ...fixture(), start: 615, end: 645 })).toBe(false);
});

test('T12 AC4: Identical intervals share their entire duration.', () => {
  expect(canBook({ ...fixture(), start: 600, end: 660 })).toBe(false);
});

test('T13 AC3: The blocked flag overrides an otherwise valid touching request.', () => {
  expect(canBook({ ...fixture(), start: 660, end: 720, blocked: true })).toBe(false);
});

test('T14 AC4: With no existing bookings there can be no overlap.', () => {
  expect(canBook({ ...fixture(), start: 630, end: 690, bookings: [] })).toBe(true);
});

test('X1 AC1: The end is exactly the inclusive day limit and duration is 60.', () => {
  expect(canBook({ ...fixture(), start: 1380, end: 1440 })).toBe(true);
});

test('X2 AC1: A negative start is outside the day even when now is earlier.', () => {
  expect(canBook({ ...fixture(), start: -1, end: 30, now: -2, bookings: [] })).toBe(false);
});

test('AC5: an Available decision leaves booking data unchanged', () => {
  const { bookings, ...rest } = fixture();
  const before = structuredClone(bookings);
  expect(canBook({ ...rest, start: 660, end: 720, bookings })).toBe(true);
  expect(bookings).toEqual(before);
});

test('PAST AC1: start before now is rejected', () => {
  expect(canBook({ ...fixture(), start: 539, end: 570 })).toBe(false);
});

test('REPEAT AC5: non-touching checks are pure and repeatable', () => {
  const { bookings, ...rest } = fixture();
  const before = structuredClone(bookings);
  const request = { ...rest, start: 720, end: 780, bookings };
  expect(canBook(request)).toBe(true);
  expect(bookings).toEqual(before);
  expect(canBook(request)).toBe(true);
  expect(bookings).toEqual(before);
});

test('REJECTED AC5: an overlapping request preserves data', () => {
  const { bookings, ...rest } = fixture();
  const before = structuredClone(bookings);
  expect(canBook({ ...rest, start: 630, end: 690, bookings })).toBe(false);
  expect(bookings).toEqual(before);
});

test('BUG-A AC4: a free gap may touch bookings on both sides', () => {
  const bookings = [{ start: 600, end: 660 }, { start: 720, end: 780 }];
  expect(canBook({ start: 660, end: 720, now: 540, blocked: false, bookings })).toBe(true);
});

test('BUG-B AC5: a non-touching Available request must not mutate bookings', () => {
  const bookings = [{ start: 600, end: 660 }];
  const before = structuredClone(bookings);
  expect(canBook({ start: 720, end: 780, now: 540, blocked: false, bookings })).toBe(true);
  expect(bookings).toEqual(before);
});

const room = () => ({ blocked: false, bookings: [{ start: 600, end: 660 }] });

test('R3 AC1 AC6: a reversed interval shows only the error, with no Available/Unavailable verdict', () => {
  expect(checkRequest({ now: '09:00', start: '12:00', end: '11:00', endOfDay: false }, room()))
    .toEqual({ error: 'The end time must be after the start time.', result: null });
});

test('R3 AC6: a missing field asks for input and gives no verdict', () => {
  expect(checkRequest({ now: '09:00', start: '', end: '11:00', endOfDay: false }, room()))
    .toEqual({ error: 'Fill in the current time, the start and the end.', result: null });
});

test('R3 AC4 AC5: a valid touching request is Available, has no error and leaves bookings unchanged', () => {
  const r = room();
  const before = structuredClone(r.bookings);
  expect(checkRequest({ now: '09:00', start: '11:00', end: '12:00', endOfDay: false }, r))
    .toEqual({ error: '', result: true });
  expect(r.bookings).toEqual(before);
});

// ---------- availabilityReason: same rules and order as canBook ----------

test('REASON AC1: start >= end, or outside the day, is invalid_time', () => {
  expect(availabilityReason({ ...fixture(), start: 720, end: 720 })).toBe('invalid_time');
  expect(availabilityReason({ ...fixture(), start: 750, end: 720 })).toBe('invalid_time');
  expect(availabilityReason({ ...fixture(), start: 1380, end: 1441 })).toBe('invalid_time');
  expect(availabilityReason({ ...fixture(), start: -1, end: 30, now: -2, bookings: [] })).toBe('invalid_time');
});

test('REASON AC1: a start not after now is past_time', () => {
  expect(availabilityReason({ ...fixture(), start: 540, end: 570 })).toBe('past_time');
  expect(availabilityReason({ ...fixture(), start: 539, end: 570 })).toBe('past_time');
});

test('REASON AC2: 121 minutes is too_long, 120 is available', () => {
  expect(availabilityReason({ ...fixture(), start: 720, end: 841 })).toBe('too_long');
  expect(availabilityReason({ ...fixture(), start: 720, end: 840 })).toBe('available');
});

test('REASON AC3: a blocked room is room_blocked', () => {
  expect(availabilityReason({ ...fixture(), start: 660, end: 720, blocked: true })).toBe('room_blocked');
});

test('REASON AC4: overlap vs touching endpoints', () => {
  expect(availabilityReason({ ...fixture(), start: 630, end: 690 })).toBe('overlap');
  expect(availabilityReason({ ...fixture(), start: 660, end: 720 })).toBe('available');
  expect(availabilityReason({ ...fixture(), start: 570, end: 600 })).toBe('available');
});

test('REASON order: the first failing rule wins', () => {
  // past AND too long AND blocked AND overlapping -> past_time (checked before the others)
  expect(availabilityReason({ now: 900, start: 500, end: 700, blocked: true, bookings: [{ start: 600, end: 660 }] })).toBe('past_time');
  // too long AND blocked AND overlapping -> too_long
  expect(availabilityReason({ now: 0, start: 500, end: 700, blocked: true, bookings: [{ start: 600, end: 660 }] })).toBe('too_long');
  // blocked AND overlapping -> room_blocked
  expect(availabilityReason({ now: 0, start: 630, end: 690, blocked: true, bookings: [{ start: 600, end: 660 }] })).toBe('room_blocked');
});

test('REASON F1: canBook is true exactly when availabilityReason is available (grid)', () => {
  const bookings = [{ start: 600, end: 660 }];
  for (let start = -30; start <= 1470; start += 15) {
    for (let end = start - 30; end <= start + 150; end += 15) {
      for (const blocked of [false, true]) {
        const request = { start, end, now: 540, blocked, bookings };
        expect(canBook(request)).toBe(availabilityReason(request) === 'available');
      }
    }
  }
  expect(bookings).toEqual([{ start: 600, end: 660 }]);
});

test('REASON AC5: availabilityReason is deterministic and does not mutate bookings', () => {
  const { bookings, ...rest } = fixture();
  const before = structuredClone(bookings);
  const request = { ...rest, start: 630, end: 690, bookings };
  expect(availabilityReason(request)).toBe('overlap');
  expect(availabilityReason(request)).toBe('overlap');
  expect(bookings).toEqual(before);
});
