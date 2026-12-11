import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEvent, reserve, seatsLeft, SAMPLE_RESERVATIONS } from '../reservation.js';
import { messageFor } from '../view.js';

// Each case starts from a fresh fictional event: capacity 30, 26 seats taken, 4 left.
const fresh = (open = true) => createEvent(open);
const unchanged = (event) => assert.deepEqual(event.reservations, SAMPLE_RESERVATIONS);

test('T1 normal: Mira Ito reserves 2 seats', () => {
  const r = reserve(fresh(), { name: 'Mira Ito', seats: '2' });
  assert.equal(r.status, 'confirmed');
  assert.equal(r.reasonCode, 'confirmed');
  assert.equal(r.seatsLeft, 2);
  assert.match(messageFor(r), /Confirmed: 2 seats for Mira Ito\. 2 left\./);
});

test('T2 boundary: 4 seats, the maximum, is confirmed and leaves 0', () => {
  const r = reserve(fresh(), { name: 'Mira Ito', seats: '4' });
  assert.equal(r.reasonCode, 'confirmed');
  assert.equal(r.seatsLeft, 0);
});

test('T3 boundary: 5 seats, one past the maximum, is invalid_seats and changes nothing', () => {
  const r = reserve(fresh(), { name: 'Mira Ito', seats: '5' });
  assert.equal(r.reasonCode, 'invalid_seats');
  assert.equal(r.seatsLeft, 4);
  unchanged(r.event);
});

test('T4 boundary: 0 seats is invalid_seats', () => {
  const r = reserve(fresh(), { name: 'Mira Ito', seats: '0' });
  assert.equal(r.reasonCode, 'invalid_seats');
  assert.equal(messageFor(r), 'Choose 1 to 4 seats.');
});

test('T5 invalid: a script tag or an empty name is invalid_name', () => {
  for (const name of ['<script>alert(1)</script>', '', '   ', 'A', 'x'.repeat(41)]) {
    const r = reserve(fresh(), { name, seats: '1' });
    assert.equal(r.reasonCode, 'invalid_name', name);
    unchanged(r.event);
  }
});

test('T6 invalid: seats "abc" or "1.5" is invalid_seats', () => {
  for (const seats of ['abc', '1.5', '', '-2', '2e0']) {
    assert.equal(reserve(fresh(), { name: 'Mira Ito', seats }).reasonCode, 'invalid_seats', seats);
  }
});

test('T7 repeated: the same name again, in another case and spacing, is a duplicate', () => {
  const first = reserve(fresh(), { name: 'Mira Ito', seats: '2' });
  const second = reserve(first.event, { name: '  mira   ito ', seats: '1' });
  assert.equal(first.reasonCode, 'confirmed');
  assert.equal(second.reasonCode, 'duplicate');
  assert.equal(second.seatsLeft, 2);
  assert.equal(second.event, first.event);
});

test('T8 error: registration closed refuses the request and keeps the list', () => {
  const r = reserve(fresh(false), { name: 'Ben Ode', seats: '1' });
  assert.equal(r.reasonCode, 'registration_closed');
  assert.equal(messageFor(r), 'Registration is closed. No seats were reserved.');
  assert.equal(r.seatsLeft, 4);
  unchanged(r.event);
});

test('T9 boundary: asking for more seats than are left is not_enough_seats', () => {
  const first = reserve(fresh(), { name: 'Mira Ito', seats: '2' });
  const r = reserve(first.event, { name: 'Ben Ode', seats: '3' });
  assert.equal(r.reasonCode, 'not_enough_seats');
  assert.equal(r.seatsLeft, 2);
  assert.equal(messageFor(r), 'Only 2 seats are left. Choose 2 or fewer.');
});

test('reserve never changes the event it was given', () => {
  const event = fresh();
  const before = JSON.stringify(event);
  reserve(event, { name: 'Mira Ito', seats: '2' });
  assert.equal(JSON.stringify(event), before);
  assert.equal(seatsLeft(event), 4);
});

test('finding 3: malformed input returns a rejected result instead of throwing', () => {
  const r = reserve(fresh(), null);
  assert.equal(r.status, 'rejected');
  assert.equal(r.reasonCode, 'invalid_name');
  unchanged(r.event);
});

test('finding 1: names with a typographic apostrophe or combining accents are accepted', () => {
  for (const name of ['O’Brien', 'Ána Lee', 'राज शर्मा', "O'Neil", 'Jean-Luc']) {
    assert.equal(reserve(fresh(), { name, seats: '1' }).reasonCode, 'confirmed', name);
  }
});
