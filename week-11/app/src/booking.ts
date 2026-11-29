export type BookingRequest = {
  start: number;
  end: number;
  now: number;
  blocked: boolean;
  bookings: { start: number; end: number }[];
};

// Every reason availabilityReason can return. 'available' is the only one that means canBook is true.
export const REASON_CODES = ['available', 'invalid_time', 'past_time', 'too_long', 'room_blocked', 'overlap'] as const;
export type ReasonCode = (typeof REASON_CODES)[number];

// The authoritative booking rule. Checks run in a fixed order and the first failing rule wins:
// AC1 interval inside the day, AC1 not in the past, AC2 at most 120 minutes, AC3 not blocked,
// AC4 no overlap (half-open intervals, so touching endpoints is not an overlap).
// Pure: reads the request, never changes it.
export function availabilityReason({ start, end, now, blocked, bookings }: BookingRequest): ReasonCode {
  if (!(0 <= start && start < end && end <= 1440)) return 'invalid_time';
  if (!(start > now)) return 'past_time';
  if (end - start > 120) return 'too_long';
  if (blocked) return 'room_blocked';
  for (const b of bookings) {
    if (start < b.end && end > b.start) return 'overlap';
  }
  return 'available';
}

// Available exactly when availabilityReason finds no failing rule, so the two can never disagree.
export function canBook(request: BookingRequest): boolean {
  return availabilityReason(request) === 'available';
}

export type BookingForm = { now: string; start: string; end: string; endOfDay: boolean };
export type RoomState = { blocked: boolean; bookings: { start: number; end: number }[] };
export type CheckOutcome = { error: string; result: boolean | null };

// Parses an "HH:MM" value from <input type="time"> into minutes since midnight.
const toMinutes = (value: string) => {
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
};

// Turns the page's form into the numeric request canBook / availabilityReason take, or null
// when a required field is empty. Pure: the returned request shares `room.bookings` read-only.
export function formToRequest(form: BookingForm, room: RoomState): BookingRequest | null {
  if (!form.start || !form.now || (!form.end && !form.endOfDay)) return null;
  return {
    start: toMinutes(form.start),
    end: form.endOfDay ? 1440 : toMinutes(form.end),
    now: toMinutes(form.now),
    blocked: room.blocked,
    bookings: room.bookings,
  };
}

// The page's whole availability decision: validate the form, parse the times, then ask canBook.
// Pure: reads `room` but never changes it. A validation error always comes with result: null,
// so the page never shows an error and a verdict together.
export function checkRequest(form: BookingForm, room: RoomState): CheckOutcome {
  const request = formToRequest(form, room);
  if (!request) {
    return { error: 'Fill in the current time, the start and the end.', result: null };
  }
  if (!(request.start < request.end)) {
    return { error: 'The end time must be after the start time.', result: null };
  }
  return { error: '', result: canBook(request) };
}
