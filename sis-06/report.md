# SIS #06 — Report

**Name:** Bakhytzhan Amir
**Group:** MON 16:00-19:00
**Date:** 2026-12-11

**Authorship:** this SIS was carried out by the Claude Code agent (model `claude-opus-5-5`) at the student's request. The main session wrote the code and the Excel workbook, ran every test, and drafted this report. A separate read-only Claude Code subagent (claude-sonnet-5-5) did the review. The student's own review is still pending, and nothing here is signed on the student's behalf (see `AI_USAGE.md`).

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Application (name, and what it does in one line) | Club Seats: a small page where students reserve seats for a fictional club event (Robotics Club Demo Day) |
| The feature (one line) | reserve 1–4 seats under a name, rejecting invalid names and seat counts, duplicates, sold-out requests and requests while registration is closed |
| Starting version (`new`, or the commit hash of the unchanged starting version) | new (first commit 82e8693 holds only the assignment files) |
| Code-based stack (language, framework) | plain JavaScript (ES modules) and HTML, no framework, no third-party dependencies; tests with Node's built-in `node:test` |
| Low-code platform and plan | Microsoft Excel (spreadsheet formulas and data validation), free for students through the KBTU Microsoft 365 licence |
| Assistant (tool) | Claude Code (desktop app): main session for the implementation, a read-only Explore subagent for the review |
| Exact model (with its version, or `not displayed`) | claude-opus-5-5 (main session); claude-sonnet-5-5 (review subagent) |
| Environment (OS, browser, editor, runtime versions) | Windows 11 Home; the Claude desktop app's built-in Chromium browser; no editor (files written by the agent); Node v24.14.1, Python 3.11.9; desktop Excel (Microsoft 365, Office16) |

---

## 2. Task 1 — baseline and requirements

### 2.1 User, problem, feature and scope

<!-- 150-250 words: who uses it, what problem it solves, what the feature does, what is in scope
     and what is out of scope. Write below this line -->
The users are students who want to attend the Robotics Club Demo Day, a fictional campus event with 30 seats. Today the club collects names in a shared chat. People reserve twice under slightly different spellings, ask for more seats than are left, and keep writing after the organisers have closed registration. The organisers then have to clean the list by hand.

The feature is one form: a student enters a name and a number of seats from 1 to 4 and presses Reserve. The page answers with a clear status (confirmed or rejected), a reason code, a message that says what to do, and the number of seats still free. A confirmed reservation is added to the event's list, so a second request under the same name is refused as a duplicate. An organiser switch closes registration, and every request is then refused without changing the list.

In scope: name and seat validation, the duplicate check (case-insensitive, ignoring extra spaces), the capacity check against the 4 seats left out of 30, the closed-registration failure, and one fictional event with fictional sample reservations. Out of scope: accounts and login, payment, e-mail confirmation, cancelling or editing a reservation, several events, and saving anything between page reloads. No real student names or data are used anywhere.

### 2.2 Acceptance criteria

Four to six, AC1–AC6. **Kind:** `normal`, `invalid input` or `failure`. At least one `invalid input`
and one `failure`.

| ID | Observable criterion | Kind | How I check it |
| --- | --- | --- | --- |
| AC1 | a valid name with 1–4 seats while seats are left shows "Confirmed", reason `confirmed`, and the free seats drop by that number | normal | T1, T2 |
| AC2 | 0, 5, a fraction or text as the seat count shows "Choose 1 to 4 seats" (`invalid_seats`) and changes nothing | invalid input | T3, T4, T6 |
| AC3 | an empty name, one character, more than 40 characters, or symbols such as `<script>` shows a name message (`invalid_name`) and changes nothing | invalid input | T5 |
| AC4 | a second request under a name already on the list (any upper/lower case, extra spaces) is refused as `duplicate`, and the free seats stay the same | normal | T7 |
| AC5 | asking for more seats than are left is refused as `not_enough_seats` with the number still free, and nothing changes | normal | T9 |
| AC6 | while registration is closed, every request shows "Registration is closed" (`registration_closed`) and the list stays unchanged | failure | T8 |

### 2.3 Feature contract

| Part | Specification |
| --- | --- |
| Inputs (types, allowed ranges) | `name`: text, 2–40 characters after trimming, only letters (any alphabet), spaces, hyphens and apostrophes. `seats`: a whole number 1–4, typed as text. `registrationOpen`: yes or no (organiser switch). State: the event (capacity 30) and its reservation list (26 seats taken by fictional names) |
| Outputs | `status` (`confirmed` / `rejected`), `reasonCode` (`confirmed`, `registration_closed`, `invalid_name`, `invalid_seats`, `duplicate`, `not_enough_seats`), `message` (a sentence), `seatsLeft` (a whole number) |
| Rules | in this order: 1 registration closed → `registration_closed`; 2 name invalid → `invalid_name`; 3 seats not a whole number 1–4 → `invalid_seats`; 4 the normalised name (lower case, single spaces) is already on the list → `duplicate`; 5 seats > seats left → `not_enough_seats`; 6 otherwise `confirmed`, and the reservation is added. Only rule 6 changes the list |
| Error feedback | registration_closed: "Registration is closed. No seats were reserved."; invalid_name: "Enter your name: 2 to 40 letters."; invalid_seats: "Choose 1 to 4 seats."; duplicate: "<name> already has a reservation."; not_enough_seats: "Only N seats are left. Choose N or fewer." The message is shown as plain text |

Example data, at least three rows:

| # | Input | Expected result |
| --- | --- | --- |
| 1 | name `Mira Ito`, seats `2`, open (4 seats left) | `confirmed`, seatsLeft 2 |
| 2 | name `Mira Ito`, seats `5`, open | `invalid_seats`, seatsLeft 4, list unchanged |
| 3 | name `Ben Ode`, seats `1`, registration closed | `registration_closed`, seatsLeft 4, list unchanged |

---

## 3. Task 2 — code-based implementation

### 3.1 Structure

The file in `code/` for each part (add the function name if you like: `code/logic.js: decide`).

| Part | File in `code/` | What it does |
| --- | --- | --- |
| Input validation | `code/validation.js` (`validateRequest`, `normalizeName`) | trims and normalises the name, checks 2–40 letters/spaces/hyphens/apostrophes, checks seats is a whole number 1–4; returns a clean request or the first reason code |
| Core logic | `code/reservation.js` (`reserve`, `createEvent`, `seatsLeft`) | applies the rules in the contract's order and returns a NEW event state; only a confirmed request adds a reservation |
| User-facing output | `code/view.js` (`messageFor`, `render`) | builds the sentence for each reason code and writes status, reasonCode, message and seatsLeft into the page with `textContent` |

### 3.2 Build and run

The commands, exactly as in `code/README.md`:

```text
cd sis-06/code
node --test

cd sis-06/code
python -m http.server 8000
# then open http://localhost:8000
```

### 3.3 Demonstration

<!-- Name the screenshot(s) in evidence/ (code-....png) and say what each shows. Write below this line -->
`evidence/code-demo.jpg` (1280 px, the built-in browser of the Claude desktop app, page served by `python -m http.server`): after T1 (Mira Ito, 2 seats: confirmed), T7 (duplicate) and T9, the last request `Ben Ode`, 3 seats shows "rejected / not_enough_seats / Only 2 seats are left. Choose 2 or fewer. / 2", and the list now ends with "Mira Ito: 2". Every case run on the page is in `evidence/code-page-run.txt`.

### 3.4 AI prompts, edits and my own decisions

**Kind:** `prompt` (what you asked), `edit` (a substantive change to the AI's output) or `decision`
(a choice you made yourself). At least three rows, at least one `prompt` and one `decision`.

| # | Kind | What | Why |
| --- | --- | --- | --- |
| 1 | prompt | the student's request to do SIS 06, plus the contract of §2.3 that the main session wrote first; the main session then wrote `validation.js`, `reservation.js`, `view.js`, `app.js`, `index.html` and the tests | the assistant built the code; this row records what it was given |
| 2 | decision | no framework and no dependencies: plain ES modules and Node's built-in `node:test` | SCA then has nothing to audit, the page runs from any static server, and the same rules stay readable next to the Excel formulas |
| 3 | decision | `reserve` returns a new event state instead of changing the one it gets | makes "a rejected request changes nothing" (AC2, AC3, AC6) easy to test: the tests compare the list with the frozen sample |
| 4 | edit | the test command was first `node --test tests/`, which fails in Node 24 (a directory is not accepted); changed to `node --test` in `README.md` and `package.json` | found by running it, not by reading |
| 5 | edit | after the review, `validateRequest` guards a missing form (finding 3) and the name pattern accepts combining marks and ’ (finding 1) | both confirmed by tests that failed first (§6.3, §6.4) |

---

## 4. Task 3 — low-code implementation

### 4.1 Platform

| | |
| --- | --- |
| Platform | Microsoft Excel (desktop Microsoft 365) with formulas and data validation |
| Plan (`free` and its name) | free (the Microsoft 365 licence KBTU gives its students; nothing bought) |
| Built-in AI used? (`no` / `yes`: what it generated) | no (Copilot in Excel was not used) |
| Export in `lowcode/` (the file names, or `none`: see `lowcode/README.md`) | `club-seats-lowcode.xlsx`, `formulas.md` (every cell and formula as text), `make_workbook.py`, `README.md` |

### 4.2 Configuration

How each part of the contract (§2.3) is configured in the builder.

| Part | How I configured it |
| --- | --- |
| Inputs | sheet `Form`: `name` in B2, `seats` in B3, `registrationOpen` in B4 as a data-validation drop-down `yes,no` that refuses other values; E2/F2 hold an earlier reservation for the repeated case |
| Rules | one nested `IF` in `Form!B7` in the contract's order: closed → name length 2–40 and no character outside letters (a letter changes under UPPER/LOWER), space, hyphen, apostrophe → seats a number, whole, 1–4 → `COUNTIF` of the trimmed name in `Reservations` (case-insensitive) → seats > seats left → confirmed |
| Outputs | `status` (B6), `reasonCode` (B7), `message` (B8, built with `&`), `seatsLeft` (B9 = 30 − taken − the seats of a confirmed request) |
| Sample data | sheet `Reservations`: the same eight fictional names and seats as `code/reservation.js` (26 of 30) |
| Expressions | `Form!B7` = `=IF(B4<>"yes","registration_closed",IF(OR(LEN(TRIM(B2))<2,LEN(TRIM(B2))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)),LOWER(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1))),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>" "),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>"-"),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(B3)),"invalid_seats",IF(OR(B3<>INT(B3),B3<1,B3>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B2))+IF(LEN(TRIM(E2))>0,--(LOWER(TRIM(E2))=LOWER(TRIM(B2))),0))>0,"duplicate",IF(B3>(30-SUM(Reservations!$B$2:$B$50)-F2),"not_enough_seats","confirmed"))))))`; the message and seatsLeft formulas and the same per-row formulas of the `Tests` sheet are all in `lowcode/formulas.md` |

### 4.3 Restrictions and workarounds

| Restriction | Workaround |
| --- | --- |
| no regular expressions in my Excel version, so "only letters" cannot be written as a pattern | a per-character check with `MID` + `SUMPRODUCT`: a character counts as a letter when `UPPER` and `LOWER` differ. It cannot require the first and last character to be letters, so `-Mira` is accepted in Excel but rejected in code (`evidence/lowcode-excel-results.txt`) |
| a cell turns typed text into numbers: `2e0` becomes 2, `1.5` stays a number | `2e0` is accepted as 2 seats in Excel, rejected in code; `1.5` is caught by the whole-number check on both |
| a spreadsheet has no button and no "submit": formulas recalculate on every change and cannot append a row | the result is shown for the current inputs; a confirmed request is not written to `Reservations`. The repeated case (T7, T9) uses the "earlier reservation" cells E2/F2 to represent the first request |
| no event state between requests | the `Tests` sheet gives each case its own row with its own earlier reservation |

### 4.4 Incomplete, mocked or simulated

<!-- Everything in the low-code version that is incomplete, mocked or simulated, clearly labelled.
     "None" only if it is true. Write below this line -->
- **Incomplete:** a confirmed request is not appended to the reservations sheet (formulas cannot write rows). For T7 and T9 the first request is entered in the "earlier reservation" cells, and Excel computes the second request against it. That is the builder's real calculation, but the "list grows" step is represented, not performed.
- **Built by script:** the workbook's cells and formulas were written by a script (`lowcode/make_workbook.py`, openpyxl) from the Claude Code session, not clicked together in the Excel interface.
- **Inputs set by automation:** the inputs on `Form` were set through COM automation of desktop Excel, which then calculated the outputs. Nothing in the results was typed in by hand or faked.

---

## 5. Task 4 — common test suite

At least eight cases, T1–T8, written **before** either version was built. **Category:** `normal`,
`boundary`, `invalid`, `repeated`, `error`, every one at least once. **Verdict:** `PASS`, `FAIL`,
`SIMULATED` or `NOT RUN`. A simulated result is never `PASS`.

Code-based: `node --test` (12/12, §6.4) and the page (`evidence/code-page-run.txt`). Low-code: computed by Excel, both on the `Form` sheet and the `Tests` sheet (`evidence/lowcode-excel-results.txt`). Counts: code-based 9/9, low-code 9/9.

| ID | Category | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | normal | `Mira Ito`, 2 seats, open, fresh list (4 left) | `confirmed`, seatsLeft 2 | confirmed, "Confirmed: 2 seats for Mira Ito. 2 left.", seatsLeft 2 | PASS | confirmed, same message, seatsLeft 2 | PASS |
| T2 | boundary | `Mira Ito`, 4 seats (the maximum), open, fresh list | `confirmed`, seatsLeft 0 | confirmed, "Confirmed: 4 seats for Mira Ito. 0 left.", seatsLeft 0 | PASS | confirmed, seatsLeft 0 | PASS |
| T3 | boundary | `Mira Ito`, 5 seats (one past the maximum) | `invalid_seats`, seatsLeft 4, list unchanged | invalid_seats, "Choose 1 to 4 seats.", seatsLeft 4, list 8 entries | PASS | invalid_seats, seatsLeft 4 | PASS |
| T4 | boundary | `Mira Ito`, 0 seats (one below the minimum) | `invalid_seats`, seatsLeft 4, list unchanged | invalid_seats, "Choose 1 to 4 seats.", seatsLeft 4 | PASS | invalid_seats, seatsLeft 4 | PASS |
| T5 | invalid | name `<script>alert(1)</script>`, 1 seat; also an empty name | `invalid_name`, seatsLeft 4, nothing rendered as HTML | invalid_name for the script tag and the empty name, "Enter your name: 2 to 40 letters.", 0 script elements in the page | PASS | invalid_name for both, the text stays a plain cell value | PASS |
| T6 | invalid | `Mira Ito`, seats `abc`; also `1.5` | `invalid_seats`, seatsLeft 4 | invalid_seats for `abc` and `1.5` | PASS | invalid_seats for `abc` and `1.5` | PASS |
| T7 | repeated | `Mira Ito` 2 seats, then `  mira   ito ` 1 seat | first `confirmed` (2 left), second `duplicate`, seatsLeft stays 2 | first confirmed (2 left), second duplicate "mira ito already has a reservation.", seatsLeft 2 | PASS | duplicate against the earlier reservation Mira Ito 2, seatsLeft 2 | PASS |
| T8 | error | `Ben Ode`, 1 seat, registration closed | `registration_closed`, message "Registration is closed…", seatsLeft 4, list unchanged | registration_closed, "Registration is closed. No seats were reserved.", seatsLeft 4 | PASS | registration_closed, same message, seatsLeft 4 | PASS |
| T9 | boundary | `Mira Ito` 2 seats, then `Ben Ode` 3 seats | second `not_enough_seats`, message names 2 seats left, seatsLeft stays 2 | not_enough_seats, "Only 2 seats are left. Choose 2 or fewer.", seatsLeft 2 | PASS | not_enough_seats against the earlier reservation, same message, seatsLeft 2 | PASS |

---

## 6. Task 5 — agentic code review

### 6.1 The review

How you made sure the assistant made no automatic changes, and what it was given:

<!-- Write below this line -->
A Claude Code "Explore" subagent on claude-sonnet-5-5 did the review. That agent type has no Edit or Write tool, and the prompt forbade commands that change anything. It was given the path of `code/` and the contract in §2.3. Afterwards `git status --short sis-06/code` showed no change.

What you sent, exactly (only the absolute path shortened):

```text
You are a read-only code reviewer. You may NOT modify, create or delete any file, and you must not run commands that change anything. Code: <project>\sis06\sis-06\code (validation.js, reservation.js, view.js, app.js, index.html, tests/reservation.test.js, README.md). The contract is in ..\report.md section 2.3 (read it). You may run `node --test` in that folder (read-only), but never claim a result you did not run.

Review the code in five areas: correctness, security, maintainability, testing, and failure handling. For each finding give the area, the file and line, what is wrong and its impact, how I can reproduce or verify it (an input, a command, a test), and whether you confirmed it or it is a hypothesis. Aim for 6-10 findings, most important first.
```

The answer, pasted unedited (each line indented by two spaces so its numbered items are not read as this report's headings):

```text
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
```

### 6.2 The findings, investigated

At least **five**. **Area:** `correctness`, `security`, `maintainability`, `testing` or
`failure handling`. **Label:** `confirmed`, `plausible` or `unsupported`. A confirmed finding's
evidence names a file in `code/` or a test case (T1…).

| # | Finding (short) | Area | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | the name pattern rejects valid names (’ apostrophe, combining accents) | correctness | `code/validation.js:6`; a test with `O’Brien`, `Ána Lee` (decomposed), `राज शर्मा` | confirmed | `code/validation.js:6`; the test "finding 1" in `code/tests/reservation.test.js` failed before the fix (`evidence/fixes-fail-before.txt`) |
| 2 | the organiser switch is a checkbox any visitor can tick | security | `code/index.html:27`, `code/app.js:21`; unticked, submitted, ticked again on the page | confirmed | `code/app.js:21` reads the checkbox on every submit: the closed message appears, then the next request goes through; a demo control, not access control (§7.2, §9) |
| 3 | `reserve(event, null)` throws instead of rejecting | failure handling | `code/validation.js:13`; the test "finding 3" | confirmed | `code/validation.js:13`: `TypeError: Cannot read properties of null (reading 'name')` before the fix (test "finding 3") |
| 4 | rule order and the 2/40-character boundaries are not tested | testing | read `code/tests/reservation.test.js` | confirmed | `code/tests/reservation.test.js`: no test pins closed-before-name or the 2- and 40-character names; T5 covers 1 and 41 |
| 5 | `İ Ito` and `ß`/`SS` pairs may slip past the duplicate check | correctness | `code/reservation.js:20` (`toLowerCase`) | plausible | the reviewer ran only `İ Ito`; the `ß` case is its own hypothesis and I did not reproduce a duplicate that slips through |
| 6 | `maxlength="80"` on the name, while the rule is 40 | maintainability | `code/index.html:25` | confirmed | `code/index.html:25` says `maxlength="80"`; a 41–80 character name can be typed, then is rejected |
| 7 | `<script>` names could inject HTML | security | `code/view.js:25-29`, T5 on the page | unsupported | output uses `textContent` only, and T5 on the page left 0 script elements (`evidence/code-page-run.txt`) |

### 6.3 The first fix

**Finding:** #3

**What I changed, and why:** `validateRequest` now treats a missing or non-object form like an empty one, so `reserve(event, null)` returns `rejected / invalid_name` and the list stays unchanged, instead of throwing. A thrown error in the submit handler would leave the page showing the previous result and no message, which is the failure-handling gap the review found. Test first: "finding 3" failed with the TypeError (commit c2a921a). The fix is commit cd9d76d, then f610b69, which reads from a guarded copy instead of reassigning the parameter.

The diff (`git diff`), or `not feasible` and why:

```text
# commit cd9d76d (first version of the fix)
diff --git a/sis-06/code/validation.js b/sis-06/code/validation.js
index 727f316..d947f16 100644
--- a/sis-06/code/validation.js
+++ b/sis-06/code/validation.js
@@ -10,6 +10,8 @@ export function normalizeName(raw) {
 }
 
 export function validateRequest(form) {
+  // Finding 3: a missing or malformed form is rejected like an empty one instead of throwing.
+  form = form && typeof form === 'object' ? form : {};
   const name = normalizeName(form.name);
   if (name.length < 2 || name.length > 40 || !NAME_RE.test(name)) {
     return { ok: false, reasonCode: 'invalid_name' };
# commit f610b69 (read from a guarded copy instead of reassigning the parameter)
diff --git a/sis-06/code/validation.js b/sis-06/code/validation.js
index 5919690..61e978c 100644
--- a/sis-06/code/validation.js
+++ b/sis-06/code/validation.js
@@ -12,12 +12,12 @@ export function normalizeName(raw) {
 
 export function validateRequest(form) {
   // Finding 3: a missing or malformed form is rejected like an empty one instead of throwing.
-  form = form && typeof form === 'object' ? form : {};
-  const name = normalizeName(form.name);
+  const input = form && typeof form === 'object' ? form : {};
+  const name = normalizeName(input.name);
   if (name.length < 2 || name.length > 40 || !NAME_RE.test(name)) {
     return { ok: false, reasonCode: 'invalid_name' };
   }
-  const seatsText = String(form.seats ?? '').trim();
+  const seatsText = String(input.seats ?? '').trim();
   if (!/^\d+$/.test(seatsText)) return { ok: false, reasonCode: 'invalid_seats' };
   const seats = Number(seatsText);
   if (seats < MIN_SEATS || seats > MAX_SEATS) return { ok: false, reasonCode: 'invalid_seats' };
```

The re-test (the real output, or the T-cases run again and their results):

```text
Before the fixes (evidence/fixes-fail-before.txt): pass 10, fail 2 (finding 3 and finding 1)
After this fix: pass 11, fail 1 (only finding 1, fixed next); T1-T9 still pass
```

### 6.4 The second fix

**Finding:** #1

**What I changed, and why:** the name pattern now allows combining marks (`\p{M}`) after a letter and both `'` and `’` as apostrophes, still starting with a letter and ending with a letter or mark. The contract says "letters (any alphabet), spaces, hyphens and apostrophes", and the old pattern refused real names that fit it. T5 (script tag, empty name, 1 and 41 characters) still fails as it should. Fix commit f5c63fc.

The diff (`git diff`), or `not feasible` and why:

```text
diff --git a/sis-06/code/validation.js b/sis-06/code/validation.js
index d947f16..5919690 100644
--- a/sis-06/code/validation.js
+++ b/sis-06/code/validation.js
@@ -5,3 +5,4 @@ export const MIN_SEATS = 1;
 export const MAX_SEATS = 4;
-const NAME_RE = /^[\p{L}][\p{L} '\-]*[\p{L}]$/u;
+// Finding 1: letters may carry combining marks (\p{M}), and both ' and ’ count as apostrophes.
+const NAME_RE = /^\p{L}[\p{L}\p{M} '’\-]*[\p{L}\p{M}]$/u;
```

The re-test (the real output, or the T-cases run again and their results):

```text
$ cd sis-06/code && node --test
✔ T1 normal: Mira Ito reserves 2 seats (2.5112ms)
✔ T2 boundary: 4 seats, the maximum, is confirmed and leaves 0 (0.7737ms)
✔ T3 boundary: 5 seats, one past the maximum, is invalid_seats and changes nothing (0.644ms)
✔ T4 boundary: 0 seats is invalid_seats (0.1663ms)
✔ T5 invalid: a script tag or an empty name is invalid_name (0.268ms)
✔ T6 invalid: seats "abc" or "1.5" is invalid_seats (0.3234ms)
✔ T7 repeated: the same name again, in another case and spacing, is a duplicate (0.3665ms)
✔ T8 error: registration closed refuses the request and keeps the list (0.1499ms)
✔ T9 boundary: asking for more seats than are left is not_enough_seats (0.1817ms)
✔ reserve never changes the event it was given (0.2877ms)
✔ finding 3: malformed input returns a rejected result instead of throwing (0.1233ms)
✔ finding 1: names with a typographic apostrophe or combining accents are accepted (0.9869ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 151.2487
```

---

## 7. Task 6 — security assessment

### 7.1 Threat model

| Element | For this application |
| --- | --- |
| Assets | the reservation list (who has a seat), the seat count (30), the closed/open state, the visitors' names (fictional here) |
| Trust boundaries | the browser form → `validateRequest` (all input is untrusted text); the organiser switch, which today sits on the same page as the visitor's form; the Excel workbook file → whoever can edit it |
| Attack surfaces | the name and seats fields; the organiser checkbox; the page's DOM output; in Excel, every input cell and the Reservations sheet, which any editor can change |
| Likely misuse | reserving under spelling variants to get more than 4 seats; reopening closed registration with the checkbox; HTML or script in the name; a huge seat count or text; in Excel, editing the Reservations sheet or the formula itself |

### 7.2 Inspection

**Result:** `ok`, `issue` or `n/a`.

| Area | What I inspected | Result | Evidence |
| --- | --- | --- | --- |
| Input / output handling | `validation.js`; typed `abc`, `1.5`, `-2`, `0`, `5`, empty and 41-character names on the page and in Excel | ok | both reject them with the right code; Excel accepts `2e0` as 2 and `-Mira` (§4.3) |
| Injection or XSS | searched `code/` for `innerHTML`, `eval`, `document.write`; typed `<script>alert(1)</script>` as the name | ok | only `textContent` is used; the name is rejected and no script element appears (T5) |
| Permissions | who can close registration; who can edit the workbook | issue | any visitor can tick the organiser checkbox (finding 2); anyone with the workbook can edit `Reservations` and the formulas (no sheet protection) |
| Public sharing | where each version is published | ok | the code runs only on localhost; the workbook is a file in the public GitHub repository with fictional data and no personal metadata (`creator` openpyxl); it is not shared from OneDrive |
| Secrets | searched `code/` and the workbook for keys, tokens, `.env` | ok | none; no network calls and no connections in the workbook |

### 7.3 SAST, DAST and SCA

| Kind | What it is, in my words | What I applied to this project | Result |
| --- | --- | --- | --- |
| SAST | reading the source for dangerous patterns without running it | searched `code/*.js` and `index.html` for `innerHTML`, `outerHTML`, `eval`, `new Function`, `document.write` (no linter installed, because the project has no dependencies) | none found; output only through `textContent` |
| DAST | running my own app and feeding it hostile input to see what it does | on my own localhost page: `<script>alert(1)</script>`, an empty and a 41-character name, `abc`, `1.5`, `0`, `5` seats; the same in my own copy of the workbook | all rejected with the right code; nothing executed or rendered as HTML (`evidence/code-page-run.txt`, `evidence/lowcode-excel-results.txt`) |
| SCA | checking the third-party packages a project depends on for known vulnerabilities | `code/package.json` has no dependencies and no lockfile; Excel is patched by Microsoft | n/a for the code: there are no third-party dependencies to audit; nothing to update for the Excel side |

### 7.4 Agent tool permissions and prompt-injection exposure

<!-- At least 30 words: what the coding assistant could read, run and change, and where text a
     user types could reach a model as instructions. Write below this line -->
The Claude Code main session could read, write and run anything in the session's folders, including git and the commands in `code/README.md`. The reviewer subagent was an Explore agent: it could read files and run read-only commands, but had no tool to edit files. Neither had credentials beyond the local git setup. The application itself sends nothing to a model: the name a visitor types never reaches an LLM, so there is no prompt-injection path in the product. The only exposure was the review itself: file contents such as code comments reached the reviewer as data, and nothing in them was followed as an instruction.

---

## 8. Task 7 — compare the approaches

### 8.1 Time, in minutes

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | 1 | 1 |
| Implementation | 2 | 2 |
| Debugging | 1 | 0 |
| Testing | 2 | 1 |

### 8.2 Comparison matrix

Evidence, not opinions. **Test pass count** as `N/M`, exactly as your §5 table counts it.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Test pass count | 9/9 | 9/9 | §5: T1–T9 PASS on both; code also 12/12 unit tests |
| Customization | any rule and message; the name pattern starts and ends with a letter | no regular expressions: `-Mira` slips through; a cell turns `2e0` into 2 | §4.3, `evidence/lowcode-excel-results.txt` |
| Maintainability | rules in three small files, readable diffs, 12 tests run in 0.1 s | the rule is one 600-character nested `IF`, repeated in 10 cells (Form + 9 test rows) | `lowcode/formulas.md`, `git diff` of the two fixes |
| Security controls | validation in one module, `textContent` output, tests for hostile input; the organiser switch is unprotected | no HTML rendering; the yes/no drop-down rejects other values; no sheet protection | §7.2 |
| Portability / versioning | text files in git, runs on any static server and Node 18+ | a binary `.xlsx`; reviewable only through `formulas.md`; needs Excel | `lowcode/` |
| Cost | 0: no dependencies, no hosting used | 0 for the student while the university licence lasts | §4.1 |

### 8.3 My selection

**Selected:** code-based

<!-- At least 40 words: why, for THIS feature, from the evidence above. Write below this line -->
Both versions pass 9/9 cases, so the difference is in what they cannot do. The feature needs a reservation list that grows, and only the code appends a confirmed request. The spreadsheet represents that step with an "earlier reservation" cell. Excel also accepts `-Mira` and `2e0`, which the code rejects, and its rule is a 600-character formula copied into 10 cells, while the code's two fixes were small, tested diffs. For this feature I select the code-based version.

---

## 9. Task 8 — final engineering decision

### 9.1 Summary

| | |
| --- | --- |
| Confirmed defects | finding 1 (valid names refused), finding 3 (`reserve` throws on null), finding 2 (any visitor can reopen registration), finding 4 (rule order and 2/40 boundaries untested), finding 6 (`maxlength` 80 vs 40); in Excel: `-Mira` and `2e0` accepted |
| Fixes | findings 1 and 3, each with a test that failed first (12/12 after) |
| Remaining limitations | state lives only in the page and resets on reload; no cancel or edit; finding 4's missing tests; finding 6; Excel cannot append a reservation |
| Residual security risks | the organiser checkbox (finding 2) is not access control; the workbook has no protection against edits to the list or formulas |

### 9.2 Release decision

**Decision:** Ready with conditions

<!-- Keep one answer above. Ready is not allowed while a code-based case in section 5 is FAIL.
     Then at least 30 words: why, naming the findings or test cases it rests on. -->

<!-- Write your justification below this line -->
Ready with conditions, for the code-based version. No code-based case fails: T1–T9 pass on the page and in 12/12 unit tests, and the two confirmed defects that refused valid input or crashed (findings 1 and 3) are fixed with tests. The conditions: the organiser switch (finding 2) must move behind an organiser-only control before the page is used for a real event, the missing rule-order and boundary tests (finding 4) should be added, and the name field's `maxlength` should match the 40-character rule (finding 6).

---

## 10. Reflection

<!-- 150-200 words, in your own words, without the assistant: how useful the AI was, which of its
     suggestions were wrong, and what you verified yourself.
     Worthless: "The AI was very helpful and saved me a lot of time."
     Worth everything: "Claude (claude-sonnet-5-5) found that seats=2.5 was accepted (finding 1,
     confirmed by T5). It also claimed the counter could go negative; T7 showed it cannot." -->

<!-- Write your reflection below this line -->
*Draft written by the Claude Code agent from this session; the student must rewrite it in their own words.*

The reviewer subagent (claude-sonnet-5-5) was useful because it ran inputs instead of only reading. Its finding 1 showed that `O’Brien` and a name with a decomposed accent were refused, although the contract allows any letters and apostrophes. Its finding 3 showed that `reserve` crashed on a missing form. Both became tests that failed before I changed `validation.js`, and both pass now. Not every claim held. The duplicate check slipping on `ß`/`SS` was its own hypothesis, and I could not reproduce it, so it stays plausible. The worry that a script name could inject HTML was unsupported: the page uses only `textContent`, and T5 left no script element. Writing T1–T9 before either build mattered most. It exposed the real difference between the versions: Excel cannot append a reservation, so T7 and T9 needed an "earlier reservation" cell. It also accepted `-Mira` and `2e0`.

**Next improvement:** move the organiser switch out of the visitor's page (finding 2) and add the rule-order and 2/40-character boundary tests (finding 4).

---

## 11. AI evidence appendix

At least **two** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | Claude Code (desktop app), main session, 2026-12-11 |
| Exact model | claude-opus-5-5 |
| Prompt (summary) | implement the §2.3 contract as plain ES modules with validation, logic and output in separate files, a page, and node:test tests for T1–T9; then build the same contract as an Excel workbook |
| Output I used | `code/validation.js`, `reservation.js`, `view.js`, `app.js`, `index.html`, `tests/reservation.test.js`, `lowcode/make_workbook.py` |
| Problems I found in it | the README test command `node --test tests/` does not work in Node 24; the Excel version cannot append rows or use regular expressions, which the first draft of the plan assumed |
| Changes I made | changed the command to `node --test`; added the earlier-reservation cells for T7/T9 and documented the restrictions in §4.3 |
| Verification sources | `node --test` (10/10, then 12/12), the page run in `evidence/code-page-run.txt`, desktop Excel's computed values in `evidence/lowcode-excel-results.txt` |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | Claude Code, read-only Explore subagent, 2026-12-11 |
| Exact model | claude-sonnet-5-5 |
| Prompt (summary) | the review prompt of §6.1: read-only, five areas (correctness, security, maintainability, testing, failure handling), file and line, how to reproduce, confirmed or hypothesis |
| Output I used | findings 1, 2, 3, 4, 6 and 8 of its answer (§6.2 rows 1–4, 6, 7) |
| Problems I found in it | finding 5's `ß`/`SS` case was a hypothesis it had not run; its finding 10 was about the unfinished report, not the code |
| Changes I made | labelled each finding from my own check; fixed findings 1 and 3 with tests that failed first; left 2, 4 and 6 as conditions in §9.2 |
| Verification sources | the failing run `evidence/fixes-fail-before.txt`, the final run `evidence/final-code-run.txt`, the page run for T5 and the organiser switch |

### 11.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | the checker was run in a clean checkout of the branch; the numbers are in `submission.yml` |
