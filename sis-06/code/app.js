// Wires the page to the rules: keeps the event state and renders each result.
import { createEvent, reserve, seatsLeft } from './reservation.js';
import { render } from './view.js';

let event = createEvent(true);
const $ = (id) => document.getElementById(id);
const out = { status: $('status'), reasonCode: $('reasonCode'), message: $('message'), seatsLeft: $('seatsLeft') };

function showList() {
  const list = $('list');
  list.replaceChildren(...event.reservations.map(r => {
    const li = document.createElement('li');
    li.textContent = `${r.name}: ${r.seats}`;
    return li;
  }));
  $('free').textContent = String(seatsLeft(event));
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  event = { ...event, registrationOpen: $('open').checked };
  const result = reserve(event, { name: $('name').value, seats: $('seats').value });
  event = result.event;
  render(out, result);
  showList();
});
showList();
