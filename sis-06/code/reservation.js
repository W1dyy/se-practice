// Core logic: the reservation rules for one event. The event state is passed in and a NEW state
// is returned; the input state is never changed.
import { validateRequest } from './validation.js';

export const CAPACITY = 30;

// Fictional sample reservations: 26 of 30 seats taken.
export const SAMPLE_RESERVATIONS = Object.freeze([
  { name: 'Alex Rivers', seats: 4 }, { name: 'Dana Moss', seats: 3 }, { name: 'Kai Lund', seats: 4 },
  { name: 'Lena Park', seats: 2 }, { name: 'Omar Field', seats: 4 }, { name: 'Sara Vale', seats: 3 },
  { name: 'Tom Reed', seats: 4 }, { name: 'Yuki Stone', seats: 2 },
].map(Object.freeze));

export function createEvent(open = true) {
  return { capacity: CAPACITY, registrationOpen: open, reservations: SAMPLE_RESERVATIONS };
}

export const seatsTaken = (event) => event.reservations.reduce((sum, r) => sum + r.seats, 0);
export const seatsLeft = (event) => event.capacity - seatsTaken(event);
const key = (name) => name.toLowerCase();

// Returns { status, reasonCode, seatsLeft, event } where event is the state after the request.
export function reserve(event, form) {
  const reject = (reasonCode, extra = {}) =>
    ({ status: 'rejected', reasonCode, seatsLeft: seatsLeft(event), event, ...extra });
  if (!event.registrationOpen) return reject('registration_closed');
  const v = validateRequest(form);
  if (!v.ok) return reject(v.reasonCode);
  if (event.reservations.some(r => key(r.name) === key(v.name))) return reject('duplicate', { name: v.name });
  if (v.seats > seatsLeft(event)) return reject('not_enough_seats');
  const next = { ...event, reservations: [...event.reservations, Object.freeze({ name: v.name, seats: v.seats })] };
  return { status: 'confirmed', reasonCode: 'confirmed', seatsLeft: seatsLeft(next), event: next, name: v.name, seats: v.seats };
}
