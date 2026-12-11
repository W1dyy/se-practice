// User-facing output: turns a result into the sentence the student sees. No rules here.
import { MIN_SEATS, MAX_SEATS } from './validation.js';

export function messageFor(result) {
  switch (result.reasonCode) {
    case 'confirmed':
      return `Confirmed: ${result.seats} seat${result.seats === 1 ? '' : 's'} for ${result.name}. ${result.seatsLeft} left.`;
    case 'registration_closed':
      return 'Registration is closed. No seats were reserved.';
    case 'invalid_name':
      return 'Enter your name: 2 to 40 letters.';
    case 'invalid_seats':
      return `Choose ${MIN_SEATS} to ${MAX_SEATS} seats.`;
    case 'duplicate':
      return `${result.name} already has a reservation.`;
    case 'not_enough_seats':
      return `Only ${result.seatsLeft} seat${result.seatsLeft === 1 ? ' is' : 's are'} left. Choose ${result.seatsLeft} or fewer.`;
    default:
      return 'Something went wrong. No seats were reserved.';
  }
}

// Writes the result into the page as text (never as HTML).
export function render(el, result) {
  el.status.textContent = result.status;
  el.reasonCode.textContent = result.reasonCode;
  el.message.textContent = messageFor(result);
  el.seatsLeft.textContent = String(result.seatsLeft);
  el.status.className = result.status === 'confirmed' ? 'ok' : 'bad';
}
