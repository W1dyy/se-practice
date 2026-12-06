import { checkAvailability, type AvailabilityResult, type BookingRequest, type Room } from './booking';

// Input validation for the Week 12 page. Turns the raw form strings into the numeric request that
// availabilityReason / canBook take, or into an invalid_time result with a message that says what
// to fix (SC2, SC6). It never decides availability itself and never echoes the raw input back.

export type AvailabilityForm = {
  start: string; // "HH:MM", same day
  durationMinutes: string; // raw text from the duration field
  roomBlocked: boolean;
  now: string; // "HH:MM"
};

export type ParseResult =
  | { ok: true; request: BookingRequest }
  | { ok: false; result: AvailabilityResult };

const DAY_END = 1440; // 24:00
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
// Optional sign, then digits only: "1.5", "1e2", "0x10", "abc" and "" do not match.
const WHOLE_NUMBER_RE = /^[+-]?\d+$/;

const invalid = (message: string): ParseResult => ({
  ok: false,
  result: { isAvailable: false, reasonCode: 'invalid_time', message },
});

// "HH:MM" -> minutes since midnight, or null if the text is not a valid time of day.
export function parseTime(value: string): number | null {
  const m = TIME_RE.exec(value.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function parseAvailabilityForm(form: AvailabilityForm, room: Pick<Room, 'bookings'>): ParseResult {
  const start = parseTime(form.start);
  if (start === null) return invalid('Enter the start time as HH:MM, for example 11:30.');
  const now = parseTime(form.now);
  if (now === null) return invalid('Enter the current time as HH:MM, for example 09:00.');

  const raw = form.durationMinutes.trim();
  if (raw === '') return invalid('Enter a duration in whole minutes, for example 60.');
  if (!WHOLE_NUMBER_RE.test(raw)) return invalid('The duration must be a whole number of minutes, for example 60.');
  const duration = Number(raw);
  if (duration <= 0) return invalid('The duration must be greater than zero minutes.');

  const end = start + duration;
  if (end > DAY_END) return invalid('The booking must end by 24:00 on the same day; choose an earlier start or a shorter duration.');

  return {
    ok: true,
    // A copy of the list, so nothing downstream holds the room's own array (SC5).
    request: { start, end, now, blocked: form.roomBlocked, bookings: room.bookings.map(b => ({ start: b.start, end: b.end })) },
  };
}

// The page's whole decision: validate the form, then ask the deterministic checker.
// Pure: reads `room`, never changes it.
export function checkAvailabilityForm(form: AvailabilityForm, room: Pick<Room, 'name' | 'bookings'>): AvailabilityResult {
  const parsed = parseAvailabilityForm(form, room);
  return parsed.ok ? checkAvailability(parsed.request, room) : parsed.result;
}
