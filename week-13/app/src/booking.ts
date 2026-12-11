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

// ---------- Week 12 contract: start + duration, three outputs ----------
// The rules themselves stay in availabilityReason / canBook above. This section only adds the
// fixed fictional room, the result shape the page shows, and a deterministic message per code.

export type Booking = Readonly<{ id: string; start: number; end: number }>;
export type Room = Readonly<{ id: string; name: string; bookings: readonly Booking[] }>;

// Fictional fixed data: Room A-101 with B1 10:00-11:00 and B2 14:00-15:00 on the same day.
// Deep-frozen so no check (or accidental edit) can change the bookings (SC5).
export const ROOM_A101: Room = Object.freeze({
  id: 'a101',
  name: 'Room A-101',
  bookings: Object.freeze([
    Object.freeze({ id: 'B1', start: 600, end: 660 }),
    Object.freeze({ id: 'B2', start: 840, end: 900 }),
  ]),
});

export type AvailabilityResult = { isAvailable: boolean; reasonCode: ReasonCode; message: string };

// Minutes since midnight -> "HH:MM" (1440 -> "24:00").
export const formatMinutes = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// The decision for an already-parsed request. isAvailable comes from canBook and reasonCode from
// availabilityReason, so the two always agree. Pure: never changes `request` or its bookings.
// The message is plain text built only from the reason code, the request times and the room data.
export function checkAvailability(request: BookingRequest, room: Pick<Room, 'name' | 'bookings'>): AvailabilityResult {
  const reasonCode = availabilityReason(request);
  const isAvailable = canBook(request);
  const slot = `${formatMinutes(request.start)}–${formatMinutes(request.end)}`;
  const minutes = request.end - request.start;
  let message: string;
  switch (reasonCode) {
    case 'available':
      message = `${room.name} is available for ${slot} (${minutes} minutes).`;
      break;
    case 'invalid_time':
      message = 'The requested time is not valid: it must start before it ends and end by 24:00.';
      break;
    case 'past_time':
      message = `${room.name} is not available: the start ${formatMinutes(request.start)} is not after the current time ${formatMinutes(request.now)}.`;
      break;
    case 'too_long':
      message = `${minutes} minutes is too long: a booking in ${room.name} can last at most 120 minutes. Choose 120 minutes or less, or split it into two bookings.`;
      break;
    case 'room_blocked':
      message = `${room.name} is not available: the room is blocked.`;
      break;
    case 'overlap': {
      // Same half-open test as availabilityReason; used only to name the booking in the message.
      const hit = room.bookings.find(b => request.start < b.end && request.end > b.start);
      message = hit
        ? `${room.name} is not available: ${slot} overlaps existing booking ${hit.id} (${formatMinutes(hit.start)}–${formatMinutes(hit.end)}).`
        : `${room.name} is not available: ${slot} overlaps an existing booking.`;
      break;
    }
  }
  return { isAvailable, reasonCode, message };
}
