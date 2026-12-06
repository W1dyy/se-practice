import type { Room } from './rooms';

// F1: capacity >= attendees. F2: the room has ALL the selected items (every, not some).
// Blocked rooms are NOT removed here: they stay listed and checkRoom reports them Unavailable (F3).
// Pure: returns a new array and never changes the catalog.
export function filterRooms(rooms: Room[], criteria: { attendees: number; equipment: string[] }): Room[] {
  return rooms.filter(room =>
    room.capacity >= criteria.attendees &&
    criteria.equipment.every(item => room.equipment.includes(item)));
}

// R1: the attendees text must be a whole number from 1 to 500. Anything else is rejected with a message
// instead of being coerced to 0 (which would make every room match). Pure.
export const MAX_ATTENDEES = 500;

export function parseAttendees(text: string): { ok: true; attendees: number } | { ok: false; error: string } {
  const trimmed = text.trim();
  const value = /^\d+$/.test(trimmed) ? Number(trimmed) : NaN;
  if (!Number.isInteger(value) || value < 1 || value > MAX_ATTENDEES) {
    return { ok: false, error: `Enter a whole number of attendees from 1 to ${MAX_ATTENDEES}.` };
  }
  return { ok: true, attendees: value };
}
