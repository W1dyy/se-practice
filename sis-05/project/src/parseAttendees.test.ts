import { test, expect } from 'vitest';
import { parseAttendees } from './filter';

// R1: the attendees text must be a whole number from 1 to 500; anything else is rejected with a message
// instead of being coerced to 0, which made every room match.
const rejected = (text: string) => {
  const result = parseAttendees(text);
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
};

test('R1: "abc" is rejected', () => rejected('abc'));
test('R1: empty text is rejected', () => rejected(''));
test('R1: "0" is rejected (below 1)', () => rejected('0'));
test('R1: "-3" is rejected (negative)', () => rejected('-3'));
test('R1: "2.5" is rejected (not a whole number)', () => rejected('2.5'));
test('R1: "501" is rejected (above 500)', () => rejected('501'));
test('R1: "1" is accepted (lower bound)', () => {
  expect(parseAttendees('1')).toEqual({ ok: true, attendees: 1 });
});
test('R1: "12" is accepted', () => {
  expect(parseAttendees('12')).toEqual({ ok: true, attendees: 12 });
});
