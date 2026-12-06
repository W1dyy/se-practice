import { test, expect } from 'vitest';
import { ROOMS } from './rooms';

// R2: the shipped catalog is shared by every module, so it must be read-only: no code path (or agent
// change) may push a booking into it or flip a room's blocked flag at runtime.
test('R2: the ROOMS array, every room and every bookings list are frozen', () => {
  expect(Object.isFrozen(ROOMS)).toBe(true);
  for (const room of ROOMS) {
    expect(Object.isFrozen(room)).toBe(true);
    expect(Object.isFrozen(room.bookings)).toBe(true);
  }
});

test('R2: pushing a booking into the catalog throws and leaves it unchanged', () => {
  const before = JSON.stringify(ROOMS);
  expect(() => (ROOMS[0].bookings as { start: number; end: number }[]).push({ start: 0, end: 60 })).toThrow();
  expect(JSON.stringify(ROOMS)).toBe(before);
});
