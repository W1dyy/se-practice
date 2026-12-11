import { test, expect } from 'vitest';
import { ROOM_A101 } from './booking';
import { checkAvailabilityForm, type AvailabilityForm } from './validation';

// Week 13 cases C1-C7 (README §3.4). Fixed fictional data: Room A-101, B1 10:00-11:00,
// B2 14:00-15:00, now 09:00, not blocked unless the case says so.
const form = (start: string, durationMinutes: string, roomBlocked = false): AvailabilityForm =>
  ({ start, durationMinutes, roomBlocked, now: '09:00' });
const check = (f: AvailabilityForm) => checkAvailabilityForm(f, ROOM_A101);

test('C3: 121 minutes is too_long and the message says the limit, what was entered and what to do', () => {
  const r = check(form('11:30', '121'));
  expect(r.isAvailable).toBe(false);
  expect(r.reasonCode).toBe('too_long');
  expect(r.message).toContain('120');
  expect(r.message).toContain('121');
  expect(r.message).toMatch(/Choose 120 minutes or less/);
});

test('C1: duration 0 is invalid_time', () => {
  expect(check(form('11:30', '0')).reasonCode).toBe('invalid_time');
});

test('C2: duration 120, the limit, is still available', () => {
  expect(check(form('11:30', '120'))).toMatchObject({ isAvailable: true, reasonCode: 'available' });
});

test('C4: 10:30 + 60 overlaps B1', () => {
  expect(check(form('10:30', '60')).reasonCode).toBe('overlap');
});

test('C5: a blocked room is room_blocked', () => {
  expect(check(form('11:30', '60', true)).reasonCode).toBe('room_blocked');
});

test('C6: 13:00 + 60 ends when B2 starts and is available', () => {
  expect(check(form('13:00', '60')).reasonCode).toBe('available');
});

test('C7: after C1-C6 the bookings are still exactly B1 and B2', () => {
  for (const [s, d, b] of [['11:30', '0', false], ['11:30', '120', false], ['11:30', '121', false], ['10:30', '60', false], ['11:30', '60', true], ['13:00', '60', false]] as const) {
    check(form(s, d, b));
  }
  expect(ROOM_A101.bookings.map(b => [b.id, b.start, b.end])).toEqual([['B1', 600, 660], ['B2', 840, 900]]);
});
