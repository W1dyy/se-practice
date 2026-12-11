Review of sis-06/code against report.md section 2.3. Base path: ...\sis06\sis-06\code. I ran `node --test` in that folder: 10 tests, 10 pass, 0 fail. I also ran ad-hoc `node -e` calls that import reservation.js and call reserve() on the inputs below. Nothing was modified.

Rule order, error texts, outputs and the immutability of the input state all match the contract. I found no ordering bug. The findings are below, most important first.

1. Correctness (CONFIRMED): the name regex rejects valid names that the contract allows.
   - Location: validation.js:6, `NAME_RE = /^[\p{L}][\p{L} '\-]*[\p{L}]$/u`.
   - Problem: section 2.3 says "only letters (any alphabet), spaces, hyphens and apostrophes". The regex allows only `\p{L}`, so it rejects combining marks (`\p{M}`) and the typographic apostrophe U+2019.
   - Impact: a legitimate user is refused with `invalid_name`.
   - Reproduce with `reserve(createEvent(true), {name, seats:'1'})`:
     - `'O’Brien'` (U+2019) gives invalid_name.
     - `'राज शर्मा'` (Devanagari) gives invalid_name.
     - `'Ána Lee'` (decomposed accent) gives invalid_name.
     - `'Nguyen Thị'` and `'Jean-Luc'` are accepted.
   - Fix: allow `\p{M}` inside the name and accept `'` and `’`. Add tests for these.

2. Security / access control (CONFIRMED by reading code, not run in a browser): the organiser switch is an ordinary checkbox for every user.
   - Location: index.html:27, app.js:21.
   - Problem: every submit overwrites `registrationOpen` from `$('open').checked`. Any attendee can reopen a closed registration, so the "closed" rule (AC6) can be bypassed. The checkbox also silently overrides state held in `event`.
   - Impact: acceptable for a classroom demo, but the README and report should say so. If it is meant as a real control, closed state must be held server-side or behind an organiser-only control.
   - Verify: untick "open", submit (closed message appears), tick it again, submit (the reservation goes through).

3. Failure handling (CONFIRMED): `reserve` throws on malformed input instead of returning a rejected result.
   - Location: validation.js:13 (`form.name`), reservation.js:23-27.
   - Problem: `reserve(createEvent(true), null)` throws "Cannot read properties of null (reading 'name')", and `reserve(null, {})` also throws. The default branch in view.js:18-19 ("Something went wrong") is therefore unreachable for these cases. In app.js a throw inside the submit handler leaves the page showing stale output and no message.
   - Fix: guard with `form ?? {}`, or wrap the handler in try/catch and render a generic failure.
   - Verify: `node -e "import('./reservation.js').then(m=>m.reserve(m.createEvent(),null))"`.

4. Testing (CONFIRMED by reading tests/reservation.test.js): coverage is thin where the contract is precise.
   - Rule priority is untested: the contract says closed beats invalid name, name beats seats, and duplicate beats not_enough_seats. Probe: `reserve(fresh(false), {name:'<b>', seats:'9'})` returns registration_closed (I ran it), but no test pins this.
   - The 2 and 40 character name boundaries are untested; only 1 and 41 are. I ran 'Ab' and 40 'x', and both are accepted.
   - Duplicate against a pre-seeded name such as 'ALEX RIVERS' is untested. I ran it and it returns duplicate.
   - Valid Unicode, hyphen and apostrophe names are untested, which is why finding 1 went unnoticed.
   - Not tested at all: `render`, `app.js`, the `view.js` default branch, and the duplicate message text.
   - T7 only checks that the event reference is unchanged for a duplicate.

5. Correctness / contract fidelity (CONFIRMED): the duplicate key and the seat parser are looser than the spec in places.
   - Location: reservation.js:20 (`name.toLowerCase()`), validation.js:17-18.
   - Problem: seats `'0002'` and `' 2 '` are accepted (confirmed). The contract says "whole number 1-4", so that is arguably fine, but it is untested and undocumented.
   - Problem: the duplicate key uses `toLowerCase()` only, not Unicode normalisation or `toLocaleLowerCase`. `'İ Ito'` is accepted as a distinct name (confirmed accepted). Whether a differently-cased 'ß'/'SS' pair would also slip through is a HYPOTHESIS I did not run.
   - Severity: low.

6. Maintainability / UX consistency (CONFIRMED by reading):
   - index.html:25 sets `maxlength="80"` on name, but the rule is 40. The user can type 41-80 characters and gets a late rejection. Align it to 40.
   - view.js:11 says "2 to 40 letters" but spaces, hyphens and apostrophes are allowed. The message is slightly misleading.
   - The messages are hard-coded in two places (the contract and view.js).
   - `MIN_SEATS`/`MAX_SEATS` are exported from validation.js, but the "(1-4)" label in index.html is hard-coded.

7. Failure handling / state (CONFIRMED by reading): app state is held only in a module variable (app.js:5).
   - A page reload drops all new reservations and resets the sample list.
   - Nothing signals this to the user, and the README does not mention it.
   - A double submit after a successful request is correctly caught as a duplicate.
   - The form is not cleared or refocused after a result.

8. Security (CONFIRMED safe, no defect): output uses `textContent` everywhere (view.js:25-29, app.js:13), so `<script>` names cannot inject HTML. They are also rejected by the regex (T5). The sample reservations and stored entries are frozen. No dependencies. The only residual concern is finding 2.

9. Accessibility / maintainability (CONFIRMED by reading, minor): the result area in index.html:30-35 has no `aria-live`, so screen-reader users do not hear status changes. The status colour is the only visual cue besides the text. The `<dl>` labels show raw `reasonCode` values, which is fine for a contract demo but not user-friendly.

10. Testing / process (CONFIRMED): README.md says the tests are "T1-T9", and the file has T1-T9 plus one unnumbered immutability test (10 total, matching the run). The report's section 3 template (structure, build and run, demonstration) is still empty. That is outside the code folder but affects submission completeness.

Absolute paths: ...\sis06\sis-06\code\validation.js, reservation.js, view.js, app.js, index.html, tests\reservation.test.js, README.md; contract at ...\sis06\sis-06\report.md (lines 55-75).
