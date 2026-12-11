// Input validation: turns the raw form values into a clean request, or names the first problem.
// Pure: no state, no DOM.

export const MIN_SEATS = 1;
export const MAX_SEATS = 4;
// Finding 1: letters may carry combining marks (\p{M}), and both ' and ’ count as apostrophes.
const NAME_RE = /^\p{L}[\p{L}\p{M} '’\-]*[\p{L}\p{M}]$/u;

export function normalizeName(raw) {
  return String(raw ?? '').trim().replace(/\s+/g, ' ');
}

export function validateRequest(form) {
  // Finding 3: a missing or malformed form is rejected like an empty one instead of throwing.
  const input = form && typeof form === 'object' ? form : {};
  const name = normalizeName(input.name);
  if (name.length < 2 || name.length > 40 || !NAME_RE.test(name)) {
    return { ok: false, reasonCode: 'invalid_name' };
  }
  const seatsText = String(input.seats ?? '').trim();
  if (!/^\d+$/.test(seatsText)) return { ok: false, reasonCode: 'invalid_seats' };
  const seats = Number(seatsText);
  if (seats < MIN_SEATS || seats > MAX_SEATS) return { ok: false, reasonCode: 'invalid_seats' };
  return { ok: true, name, seats };
}
