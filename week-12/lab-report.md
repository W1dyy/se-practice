# Week 12 — Lab report

**Name:** Bakhytzhan Amir
**Group:** MON 16:00-19:00
**Date:** 2026-12-06

**Authorship:** this practice was carried out by the Claude Code agent (model `claude-opus-5-5`) at the student's request: the code build by a Claude Code subagent, the low-code workbook, the tests, the security checks and this report by the main session. The student's own review is still pending, and nothing here is signed on the student's behalf. See `AI_USAGE.md`.

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Starting point (`week-11`, `week-10`, `week-08` or `new`) | week-11 |
| Baseline commit — Part 1, step 5 | 467c867 |
| Code-based stack (language, framework, test runner) | TypeScript, React 18 + Vite 5, Vitest 3.2.4 |
| Low-code builder | Microsoft Excel for the web (spreadsheet formulas, data validation), in the student's KBTU Microsoft 365 OneDrive |
| Assistant (tool) | Claude Code (desktop app): a general-purpose subagent for the code build, a fresh subagent for the comparison prompt, the main session for the rest |
| Its exact model (with its version, or `not displayed`) | claude-opus-5-5 |
| Where the code build ran (Bolt.new / my computer / Codespace) | my computer (Windows 11, Node v24.14.1), run by the Claude Code agent |

---

## 2. Task 1 — the baseline

### 2.1 The frozen version

| | |
| --- | --- |
| Current version (commit hash) | 467c867 (week-11 app brought over unchanged; week-11 head 17f3a64) |
| The availability function (file and name) | `app/src/booking.ts`: `availabilityReason` (six codes) and `canBook`; the page decision `checkRequest` |
| The booking data the page holds now | `app/src/App.tsx` `ROOMS`: Room A-101 with one booking 10:00–11:00 (no B2 yet), Room B-204 with none; current time 09:00 is an input |
| The behaviour I expect, in one sentence | For a start and an END time (not a duration) the page shows Available/Unavailable from `canBook`, with no reason code on screen, and Explain availability adds a generated sentence |

### 2.2 The existing checks

The command you ran and its **real** output, before any change. A project with no checks yet: write
`none:` and why, in the block.

```text
$ cd week-12/app && npx vitest run
RUN  v3.2.4 .../se-practice/week-12/app

 ✓ src/booking.test.ts (33 tests) 47ms
 ✓ src/App.test.tsx (1 test) 9ms
 ✓ src/explain.test.ts (32 tests) 88ms

 Test Files  3 passed (3)
      Tests  66 passed (66)
   Start at  20:07:05
   Duration  1.30s (transform 284ms, setup 0ms, collect 506ms, tests 144ms, environment 0ms, prepare 1.78s)
```

### 2.3 The baseline screenshot

<!-- What evidence/baseline.png shows. Write below this line -->
`evidence/baseline.jpg` (JPEG, 1280 px wide): the week-11 page before any change, Room A-101, now 09:00, 11:00–12:00, after Check availability: "Available", the Explain availability section below, and "Existing bookings: 10:00–11:00" (only B1).

---

## 3. Task 2 — the common contract, before any build

### 3.1 The user story

<!-- One story both builds share: As a ..., I want ..., so that ... -->
As a student, I want to enter a start time and a duration for Room A-101 and see whether it is available and why, so that I only request a slot that does not clash with the existing bookings.

### 3.2 SC1–SC6, for both builds

How each build will **show** the criterion: the field, the message, the rule.

| ID | Criterion (the deck's) | Code-based build | Low-code build |
| --- | --- | --- | --- |
| SC1 | Start time must be in the future. | the `now` input (09:00); `validateRequest` + `availabilityReason` give `past_time` when start ≤ now; message "Choose a start time later than now." | cell `now` (B5, 09:00); the reasonCode formula returns `past_time` when startMin ≤ nowMin; the message cell shows the same sentence |
| SC2 | Duration must be greater than zero and at most 120 minutes. | the duration input (whole minutes); `invalid_time` for non-whole, ≤ 0 or past 24:00, `too_long` for > 120, each with its own message | cell `durationMinutes` (B3); the same formula order: not a whole number, ≤ 0 or end > 1440 → `invalid_time`, > 120 → `too_long` |
| SC3 | Overlapping bookings are unavailable. | `overlap` when start < b.end and end > b.start for B1 or B2; "Overlaps the booking 10:00-11:00." | `SUMPRODUCT((start<Bookings end)*(end>Bookings start))>0` → `overlap` |
| SC4 | Blocked room is unavailable. | the Room blocked checkbox → `room_blocked`, "Room A-101 is blocked." | cell `roomBlocked` (B4, a yes/no drop-down) → `room_blocked` |
| SC5 | Display a clear decision without changing existing bookings. | three separate lines: isAvailable, reasonCode, message; the bookings list is shown and never written | cells isAvailable (B7), reasonCode (B8), message (B9); the Bookings sheet is only read by formulas |
| SC6 | Invalid input receives understandable feedback. | a validation message for each invalid code, shown as plain text (React escapes it) | the message formula gives the sentence for each code; a non-number duration gives `invalid_time` and its message |

### 3.3 Inputs and outputs

| Field | Type and allowed values | Code-based control or value | Low-code control or value |
| --- | --- | --- | --- |
| `start` | time `HH:MM`, same day | `<input type="time">` Start | cell B2, a time value |
| `durationMinutes` | whole number of minutes | `<input type="number" step="1">` Duration (minutes) | cell B3, a number |
| `roomBlocked` | yes / no | checkbox Room blocked | cell B4, drop-down yes / no (data validation) |
| `now` | time `HH:MM`, 09:00 in the tests | `<input type="time">` Current time | cell B5, a time value |
| `bookings` | the fixed list B1 10:00-11:00, B2 14:00-15:00; never changed | `BOOKINGS` constant in `app/src` (B1, B2), listed under the result | sheet `Bookings`, rows B1 and B2 (read only by formulas) |
| `isAvailable` | true / false | line "isAvailable: true/false" | cell B7, TRUE / FALSE |
| `reasonCode` | one of the six codes | line "reasonCode: …" | cell B8, the code as text |
| `message` | a clear sentence | the message line under the code | cell B9, a sentence |

---

## 4. Task 3 — the code-based build

### 4.1 Three parts

| Part | File in `app/` (and function) | What it does |
| --- | --- | --- |
| Validation | `app/src/validation.ts` (`parseAvailabilityForm`, `checkAvailabilityForm`) | parses start, duration (digits only), room blocked and now; returns a numeric request or an `invalid_time` result with a message |
| Availability calculation | `app/src/booking.ts` (`availabilityReason`, `canBook`, `checkAvailability`, `ROOM_A101`) | the six rules in order; `checkAvailability` gives isAvailable, reasonCode and message; B1 and B2 frozen |
| UI display | `app/src/App.tsx` (`App`) | the form (current time, start, duration, room blocked) and three separate lines isAvailable / reasonCode / message, rendered as text |

### 4.2 How to run it

```text
cd week-12/app
npm install
npm run dev        # page on http://localhost:5173 (5176 in this session)
npx vitest run     # the unit tests, including T1-T8
npm run build      # tsc && vite build
```

### 4.3 The implementation prompt and the answer

What you sent, exactly (the deck's prompt with `[environment]` replaced, and the contract if you sent
it). The Claude Code subagent first got the project path, "read AGENTS.md, edit only inside app/, no git, no new packages, keep every existing test" and README §3 restated (the fixed data, inputs, outputs, rules, SC1–SC6, the page requirements and T1–T8); the deck's prompt was the last paragraph:

```text
Act as a software engineering assistant. Implement the Smart Campus availability contract in my Smart Campus project in week-12/app (React 18 + TypeScript, Vite, Vitest). Keep all six acceptance criteria unchanged. Use fictional data only. Separate deterministic booking rules from presentation. Explain limitations and provide tests. Do not invent successful test results.
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long; only the absolute path shortened):

```text
The Week 12 availability contract is in place in `week-12/app` and all six acceptance criteria are unchanged. `npx vitest run` passed 101 of 101 tests in 4 files: the original 66, untouched, plus 35 new ones. `npx tsc --noEmit` finished with no errors. I did not run `npm run build`, and I did not change `AGENTS.md` (it still lists the older AC1–AC6).

**How it is split (all under `...\week-12\app\src\`)**
- **`booking.ts` (the booking rules):** I only appended to this file. `availabilityReason`, `canBook` and the older helpers are unchanged. New additions:
  - `ROOM_A101`, holding fictional bookings B1 10:00–11:00 and B2 14:00–15:00. The room and its bookings are frozen, so nothing can change them.
  - `AvailabilityResult` with `isAvailable`, `reasonCode` and `message`.
  - `checkAvailability(request, room)`: `isAvailable` comes from `canBook` and `reasonCode` from `availabilityReason`, so the two always agree. It also builds a fixed message for each code; an overlap message names the booking it hits, e.g. "...overlaps existing booking B1 (10:00–11:00)."
- **`validation.ts` (new):** turns the form (start "HH:MM", duration text, room blocked, current time "HH:MM") into either a numeric request or an `invalid_time` result with a message saying what to fix.
  - The duration must be digits with an optional sign, so "abc", "1.5", "1e2" and "0x10" are rejected. A value of 0 or less is rejected, and so is an end after 24:00.
  - Messages never repeat what the user typed.
  - `checkAvailabilityForm` runs validation and then the rules; the page and the tests both go through it.
- **`App.tsx` (display only):** the page now takes Start and Duration (minutes) instead of an end time, with current time defaulting to 09:00 and a Room blocked checkbox.
  - `isAvailable`, `reasonCode` and `message` appear on three separate lines.
  - B1 and B2 are listed under Existing bookings, and the Week 11 "Explain availability" section stays.
  - All output is rendered as text, never as HTML.
- **`index.css`:** styles for the three result lines; below 480px they stack.

**Tests**
- **`validation.test.ts` (new):**
  - T1–T8 exactly as specified. T8 runs the seven cases again itself, so it doesn't depend on test order, then checks that the bookings are exactly B1 and B2 and still frozen.
  - "abc", "-5", "1.5" and "<img src=x onerror=alert(1)>" all give `invalid_time`, as do blank, "1e2", "Infinity", "-0" and similar.
  - Edge cases: 120 and 1 minute are allowed, 121 is not; starting exactly at the current time is `past_time`; touching a booking is not an overlap; the rules apply in the contract's order.
  - A grid test checks that the form path always matches `canBook` and `availabilityReason`, and that the same input always gives the same result.
- **`App.test.tsx` (added 3 tests):** the page has start and duration fields and no End field, and lists B1 and B2; the result shows as three lines; a message containing `<img ...>` comes out escaped, and `App.tsx` contains no `innerHTML`.

**In the browser (dev server on localhost:5176)** the page loads with no console errors. At phone width (375px), the `<img ...>` duration showed `false` / `invalid_time` / "The duration must be a whole number of minutes, for example 60.", with nothing injected and no sideways scrolling. At desktop width the default 11:30 + 60 showed `available`, and the bookings stayed B1 and B2. I could not change the time picker by typing in the preview, so I did not check T2 (10:30 + 60) in the browser; it is covered only by the unit tests.

**Limitations**
- It handles one fixed day and one room. There is no saving, no date, no time zone, and nothing about real campus rooms.
- The current time is typed in by hand, not read from a clock.
- A malformed start or current time also gets `invalid_time`. The contract only names duration and end-of-day for that code, so this is my reading.
- Huge durations such as 100000 give `invalid_time` rather than `too_long`, because rule 1 runs first.
- A shown result does not clear when the inputs change; it updates on the next Check click.
- The explain button stays off after `invalid_time` from validation, because there is no valid start and end to describe.
- The older `checkRequest` / `formToRequest` (start/end form) are still in `booking.ts` because existing tests use them, but the page no longer calls them.
```

### 4.4 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| `app/src/booking.ts` | appended `ROOM_A101` (B1, B2, frozen), `AvailabilityResult`, `checkAvailability`; nothing removed | accept | `git diff` shows only added lines: `availabilityReason` and `canBook` are unchanged, so no booking rule changed; all 66 old tests pass |
| `app/src/validation.ts` | new: form parsing and `invalid_time` for non-whole, ≤ 0, past-24:00 durations; `checkAvailabilityForm` | accept | matches rule 1 of README §3.3; tried `abc`, `-5`, `1.5` and the `<img>` string on the page (§8) |
| `app/src/App.tsx` | start + duration form, three result lines, B1 and B2 listed; Week 11 Explain section kept | accept | no `innerHTML`; checked T1–T7 on the page at 1280 px and T2 at 375 px |
| `app/src/index.css` | styles for the three result lines, stacking below 480 px | accept | layout only; no horizontal scroll at 375 px (`scrollWidth` 375) |
| `app/src/validation.test.ts` | new: T1–T8 and the hostile inputs, edge cases, a grid test against `canBook` | accept | the expected values are README §3.5's; the suite ran 101/101 |
| `app/src/App.test.tsx` | 3 static render tests added (fields, three lines, escaped `<img>`) | accept | the 1 old test is kept |

### 4.5 Desktop and narrow screens

<!-- What evidence/code-desktop.png and evidence/code-narrow.png show, and anything you changed so the
     page works at phone width. Write below this line -->
`evidence/code-desktop.jpg` (1280 px): T1, 11:30 + 60 min, "isAvailable true / reasonCode available / message Room A-101 is available for 11:30–12:30 (60 minutes)", and B1, B2 listed. `evidence/code-narrow.jpg` (375 px, portrait viewport): T2, 10:30 + 60, the fields stacked, "false / overlap / … overlaps existing booking B1 (10:00–11:00)"; `scrollWidth` 375 = the viewport, so no sideways scroll. Nothing was changed for phone width beyond the subagent's CSS.

---

## 5. Task 4 — the low-code build

### 5.1 The builder

| | |
| --- | --- |
| Builder | Microsoft Excel (desktop Microsoft 365 / Excel for the web), a workbook with formulas and data validation |
| Plan (must be a free one: say so) | free for the student: the Microsoft 365 licence KBTU gives its students; nothing bought, no add-ins, no macros |
| Built-in AI used (`no`, or `yes` and for what) | no (Copilot in Excel was not used) |
| Export (what is in `lowcode/`) | `smart-campus-lowcode.xlsx` (the workbook itself), `formulas.md` (every cell and formula as text), `README.md` |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | `Check!B2`, a time cell |
| Duration control | `Check!B3`, a number cell |
| Room-status control | `Check!B4`, a data-validation drop-down `yes,no` |
| Current-time control | `Check!B5`, a time cell (09:00) |
| Bookings data (where B1 and B2 live) | sheet `Bookings`, rows 2–3 (id, start, end, and the minutes in D:E); only read by formulas |
| Availability workflow (the rules, in order) | one nested `IF` in `Check!B8` in README §3.3's order: not a number / not whole / ≤ 0 / end > 1440 → `invalid_time`; start ≤ now → `past_time`; > 120 → `too_long`; blocked → `room_blocked`; `SUMPRODUCT` overlap → `overlap`; else `available`. `B7` = `B8="available"`; `B9` builds the message. The `Tests` sheet repeats the same formulas per row |
| Expressions or scripts (paste each one) | D2 `=IF(ISNUMBER(B2),ROUND(B2*1440,0),"")`; D3 `=IF(AND(ISNUMBER(B2),ISNUMBER(B3)),D2+B3,"")`; D5 `=ROUND(B5*1440,0)`; B8 `=IF(OR(NOT(ISNUMBER(B2)),NOT(ISNUMBER(B3))),"invalid_time",IF(OR(B3<>INT(B3),B3<=0,D3>1440),"invalid_time",IF(D2<=D5,"past_time",IF(B3>120,"too_long",IF(B4="yes","room_blocked",IF(SUMPRODUCT((D2<Bookings!$E$2:$E$3)*(D3>Bookings!$D$2:$D$3))>0,"overlap","available"))))))`; B7 `=B8="available"`; B9 `=IF(B8="available","Room A-101 is available "&TEXT(INT(ROUND(B2*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B2*1440,0),60),"00")&"-"&TEXT(INT(D3/60),"00")&":"&TEXT(MOD(D3,60),"00")&".",IF(B8="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(B8="room_blocked","Room A-101 is blocked.",IF(B8="too_long","A booking can last at most 120 minutes.",IF(B8="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))`; Bookings!D2 `=ROUND(B2*1440,0)` (all of them, for every sheet, in `lowcode/formulas.md`) |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| `now` must be a valid time | the formula has no `ISNUMBER` check on `now`: blank `now` counts as 00:00, so `past_time` is never raised (11:30 + 60 came back `available`), and `abc` gives #ЗНАЧ! in all three outputs (`evidence/lowcode-check-sheet-probe.txt`). Left as an unresolved defect |
| `roomBlocked` only yes / no | typing `y` is accepted and treated as not blocked (`available`); the drop-down does not reject typed values. Left as an unresolved defect |
| `isAvailable` shown as `true` / `false` | Excel shows a boolean in the user's locale: in this Russian-locale Excel it reads ИСТИНА / ЛОЖЬ. Left as is and counted as an unresolved defect (§7.2) |
| a page with a button, as on the code build | a spreadsheet has no button: the result recalculates as soon as an input cell changes; the `Check` sheet is the form |
| the time format in the message | `TEXT(x,"hh:mm")` printed a literal `hh:mm` in the Russian locale (format codes are localised: `чч:мм`); replaced by a locale-free `TEXT(INT(m/60),"00")&":"&TEXT(MOD(m,60),"00")` |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->
After the comparison answer pointed out that T4–T7 had only run on the `Tests` sheet, I ran T4–T7 again on the `Check` sheet (the form): `invalid_time`, `too_long`, `past_time`, `available`, the same as §6 (`evidence/lowcode-check-sheet-probe.txt`). A probe with `=WEBSERVICE(...)` typed into the duration was refused by Excel's automation ("Call was rejected by callee") and is not counted. The committed workbook is regenerated from the script after the runs, so it carries no Excel metadata (the Excel-saved copy had the student's name and a local path in its properties). Nothing in the results is mocked or typed in: every value in §6 was computed by Excel's own calculation engine (desktop Excel, Microsoft 365, through COM automation: open, `CalculateFull`, set the input cells, read the output cells), saved in `evidence/lowcode-excel-results.json`. Two things to know: the workbook's cells and formulas were written by a script (openpyxl) from the Claude Code session, not clicked together by hand in the Excel UI, because typing into Excel for the web from the agent's browser did not register; and the inputs on the `Check` sheet were set by the automation, not typed by a person. A first attempt to type the formulas in Excel for the web left an empty `Book.xlsx` in the student's OneDrive.

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min | Available · `available` | true · `available` · "Room A-101 is available for 11:30–12:30 (60 minutes)." | PASS | TRUE (ИСТИНА) · `available` · "Room A-101 is available 11:30-12:30." | PASS |
| T2 | 10:30, 60 min | Unavailable · `overlap` | false · `overlap` · "…10:30–11:30 overlaps existing booking B1 (10:00–11:00)." | PASS | FALSE (ЛОЖЬ) · `overlap` · "Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00)." | PASS |
| T3 | 11:30, 60 min, blocked = yes | Unavailable · `room_blocked` | false · `room_blocked` · "…the room is blocked." | PASS | FALSE · `room_blocked` · "Room A-101 is blocked." | PASS |
| T4 | 11:30, 0 min | validation error · `invalid_time` | false · `invalid_time` · "The duration must be greater than zero minutes." | PASS | FALSE · `invalid_time` · "Enter a whole number of minutes from 1 to 120 that ends by 24:00." | PASS |
| T5 | 11:30, 121 min | validation error · `too_long` | false · `too_long` · "…121 minutes is longer than the 120-minute maximum." | PASS | FALSE · `too_long` · "A booking can last at most 120 minutes." | PASS |
| T6 | 08:00, 30 min | validation error · `past_time` | false · `past_time` · "…the start 08:00 is not after the current time 09:00." | PASS | FALSE · `past_time` · "Choose a start time later than now." | PASS |
| T7 | 13:00, 60 min (ends when B2 starts) | Available · `available` | true · `available` · "Room A-101 is available for 13:00–14:00 (60 minutes)." | PASS | TRUE (ИСТИНА) · `available` · "Room A-101 is available 13:00-14:00." | PASS |
| T8 | run T1–T7, then look at the bookings | still exactly B1 and B2 · `unchanged` | `unchanged`: the page still lists B1 10:00–11:00 and B2 14:00–15:00 after T1–T7; test `T8` passes | PASS | `unchanged`: the Bookings sheet still reads B1 10:00-11:00 and B2 14:00-15:00 after the seven cases and the hostile inputs | PASS |

---

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | 3 | 4 |
| Implementation | 4 | 2 |
| Debugging | 0 | 2 |
| Testing | 2 | 1 |

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | 8/8 | 8/8 |
| Unresolved defects (a number) | 0 | 3 |

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | a `git diff` of `app/src` in the pull request, and `npx vitest run` (101 tests) before merging | the workbook is a binary `.xlsx`: a diff shows nothing readable; the reviewer reads `lowcode/formulas.md` (regenerated from the workbook) or opens both versions side by side |
| How it is exported | it is already plain source files in `app/`; `npm run build` gives a static `dist/` | the `.xlsx` file itself, plus `formulas.md` as a text export |
| How it is version-controlled | git, one commit per step (`git log week-12`) | the `.xlsx` committed to git as a binary, and OneDrive's own version history for the online copy |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| Both builds passed 8/8 of T1–T8 with the same reason codes (§6). | measured |
| Implementation took 4 minutes for the code build (the subagent's run, 221 s) and 2 minutes for the workbook (its formulas written in one script); debugging took 0 against 2 minutes (the locale `hh:mm` defect and the COM write error). | measured |
| The code build will be easier to change safely later, because a diff and 101 tests stand behind every change, while a workbook change is only visible by opening it. | impression |

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | typed `abc`, `-5` and `<img src=x onerror=alert(1)>` as the duration; a blank and `abc` as `now`; `y` as roomBlocked; read how the message is rendered | ok | issue | code: all three give `invalid_time`, React renders the message as text, 0 `<img>` elements injected (`evidence/code-page-run.txt`); Excel: the three durations give `invalid_time` and a cell never renders HTML, but a blank `now` skips `past_time`, `abc` as `now` gives #ЗНАЧ!, and `y` is treated as not blocked (`evidence/lowcode-excel-results.json`, `evidence/lowcode-check-sheet-probe.txt`) |
| Permissions and public sharing | who can open or edit each build | ok | ok | code: runs only on localhost, not deployed; its source is in the public GitHub repository with fictional data only. Excel: the tested workbook is committed to the same public repository (fictional data; its metadata was cleaned of the student's name and local path before the push); no sheet protection, so anyone with a copy can edit the rules; the empty `Book.xlsx` left in OneDrive is private (not shared) |
| Secrets | searched both builds for keys and tokens | ok | ok | no key, token or `.env` in `app/` (checker A2) or in the workbook (no connections, no passwords); screenshots show only fictional data |
| Connector access | which data sources each build connects to | n/a | ok | code: no data source at all (constants in `booking.ts`), so n/a; Excel: the workbook has no external links, queries or connections (openpyxl: `_external_links == []`, no defined names) |
| Dependency and platform updates (SCA) | `npm audit` on the code build; who patches Excel | issue | ok | code: `npm audit --omit=dev` 0 vulnerabilities, but the dev chain (vitest/vite/esbuild) has 5 (2 moderate, 1 high, 2 critical), `evidence/npm-audit.txt`; Excel: patched by Microsoft through the university's Microsoft 365 updates, nothing for the student to update |
| Safe manual runtime checks (DAST) | the three hostile inputs typed into my own running builds, nothing else scanned | ok | ok | code: on my own localhost page; Excel: on my own copy of the workbook in my own Excel; no third-party service was scanned |

**Only my own builds and my own account were tested:** yes

---

## 9. Comparison and recommendation

### 9.1 The comparison matrix

Evidence, not opinions. *Functional tests* is `N/8`, as in §6. *Build and repair time* is
implementation + debugging from §7.1, in minutes.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Functional tests | 8/8 | 8/8 | §6: every T1–T8 reason code matched on both, on the page and on the `Check` sheet; code also has 35 automated Vitest tests, Excel a `Tests` sheet recalculated by Excel |
| Build and repair time | 4 | 4 | §7.1: implementation + debugging = 4 + 0 for code, 2 + 2 for Excel, in minutes |
| Customization | full: any message, layout, booking named in the overlap message, phone layout | limited: cells and formulas only, no button, booleans and formats follow the user's locale (§5.3) | §4.5, §5.3, the screenshots |
| Security controls | input validated in `validation.ts`, text rendering, tests for hostile input; 5 dev-dependency vulnerabilities to patch | no HTML rendering, no connections; but `now` and `roomBlocked` are not validated and nothing protects the rules from edits | §8 rows 1, 2, 4, 5 |
| Versioning / portability | plain text in git, reviewable diffs, runs anywhere Node runs | a binary `.xlsx`, readable only through `formulas.md` or Excel; needs Excel (or a compatible spreadsheet) | §7.3 |
| Ongoing cost | 0: open-source tools, runs locally | 0 for the student while the university pays the Microsoft 365 licence; a paid licence otherwise | §5.1 |

### 9.2 The comparison prompt and the answer

What you sent, exactly (the deck's prompt, then what you attached or pasted). It went to a fresh read-only Claude Code subagent (claude-opus-5-5) that was pointed at this file's §3, §5, §6, §7, §8 and §9.1, `app/src`, `lowcode/` and `evidence/` to read:

```text
Compare these code-based and low-code implementations against the same requirements and test evidence. Assess correctness, maintainability, portability, cost, and security. Identify unsupported assumptions. For each risk, provide the observable evidence needed to verify it. Do not treat a platform as secure merely because it is low-code.
```

The answer, unedited (only the absolute path shortened, every line indented by two spaces so that its headings are not read as this report's):

```text
  ## Code vs low-code builds: comparison of the week-12 evidence

  **Bottom line:** both builds return the right reasonCode for T1–T8, but the evidence behind that is uneven. The code build's claims mostly hold up against the source and the git history. Several of the Excel build's key claims are not backed by evidence, especially the security rows in §8 and the 8/8 on the form sheet. The report treats Excel as "ok" because Microsoft patches it and "a cell never renders HTML". Neither point covers the risks that matter for a spreadsheet: anyone who can edit it can change the rules or the bookings, typed input is barely checked, and the file carries hidden metadata. I edited nothing.

  Base folder for all paths below: `<project>\se-practice\week-12\`

  - `lab-report.md`
  - `app\src\booking.ts`, `validation.ts`, `App.tsx`, `App.test.tsx`, `validation.test.ts`
  - `app\package.json`
  - `lowcode\smart-campus-lowcode.xlsx`, `lowcode\formulas.md`, `lowcode\README.md`
  - `evidence\lowcode-excel-results.json`, `code-page-run.txt`, `npm-audit.txt`, `build-answer.md`, `lowcode-tests.png`

  ### What I checked directly
  - **No rules were changed.** `git diff 467c867 f5d6b64 -- week-12/app/src/booking.ts` has 0 removed lines, which confirms the §4.4 claim.
  - **No protection in the workbook.** Reading its parts with `unzip -p`, no sheet or workbook protection exists anywhere. The only data validation is on `Check!B4`: a list `"yes,no"` with no `showErrorMessage` attribute. `B2`, `B3` and `B5` have no validation.
  - **Personal data in the workbook metadata.**
    - `docProps/core.xml` has `lastModifiedBy` set to the student's real name, in Cyrillic.
    - `xl/workbook.xml` stores `x15ac:absPath` = the local scratchpad path, which includes the Windows username.
    - `AppVersion` is 16.0300, so the file was last saved by desktop Excel, not Excel for the web.
  - **Nothing is pushed yet.** Branch `week-12` (HEAD `e55fd21`) has not been pushed: `origin/main` is still at `a91a790`. The remote is `github.com/W1dyy/se-practice`.

  ---

  ### 1. Correctness

  **Code build:** the rules match the contract order.
  - `availabilityReason` (booking.ts:17–26) treats a booking that ends exactly when another starts as no overlap.
  - `parseAvailabilityForm` rejects bad duration text with `/^[+-]?\d+$/` and rejects anything ending after 24:00.
  - The unit tests check `isAvailable`, `reasonCode` and `message` together.

  **Excel build:** `Check!B8` follows the same order. Its overlap test, `SUMPRODUCT((D2<E)*(D3>D))`, gives the same answer at a shared endpoint. Its defects and gaps:
  - **T4–T7 never ran on the Check sheet.** `evidence/lowcode-excel-results.json` → `checkSheet` only has T1–T3 inputs and the three hostile strings. T4–T7 were checked only on the `Tests` sheet, which has its own copy of the formula in each row (J2:J8). So the §6 PASS for T4–T7 is about the copy, not the form a user fills in.
  - **The Tests sheet only checks reasonCode.** `M2:M8` is `=IF(J=F,"yes","no")`; isAvailable and message are never checked. Booleans show as ИСТИНА/ЛОЖЬ, not the contract's true/false. The report counts this as 1 unresolved defect and still marks 8/8 PASS, which is inconsistent.
  - **Current time is not guarded.** `Check!D5 = ROUND(B5*1440,0)` has no `ISNUMBER` check.
    - If B5 is blank, now becomes 00:00 and the past-time check stops working.
    - If B5 is text, B7, B8 and B9 should all show `#VALUE!` instead of `invalid_time`.
    - The code build gives `invalid_time` for a bad current time (validation.ts:37–38). This difference was never tested.
  - **Room blocked fails open.** `B4="yes"` is the only value that blocks the room. "y", "true", "blocked", a blank cell or a trailing space all count as not blocked. Because `showErrorMessage` is missing, the drop-down probably does not stop typed values (still to be confirmed in Excel; see R3). The code build uses a real checkbox.
  - **One message for every invalid input.** Every `invalid_time` shows the duration sentence, even when the start time is the problem. The code build has a separate message for each case. This makes SC6 weaker in Excel.
  - **The overlap message is less clear.** It says "B1 … or B2 …", while the code build names the booking that clashes. This makes SC5 weaker.

  **Report text that does not match the code:**
  - §3.2 says `validateRequest` and §4.1 says `validateForm`. Neither exists; the function is `parseAvailabilityForm`.
  - §3.2 says the code build's SC1 and SC3 messages are "Choose a start time later than now." and "Overlaps the booking 10:00-11:00.". The real messages are in booking.ts:111 and :123 and are different.
  - §3.3 says the duration field is `<input type="number" step="1">`. It is actually `type="text" inputMode="numeric"` (App.tsx:75).
  - The subagent's answer, accepted in §4.4, says "the page and the tests both go through" `checkAvailabilityForm`. In fact App.tsx:39–40 calls `parseAvailabilityForm` and `checkAvailability` directly. The logic is the same today, but the tests do not cover the page's own code path.
  - `App.test.tsx` only uses `renderToStaticMarkup`. No automated test clicks Check.
  - The page check is a hand-typed text file (`code-page-run.txt`). Screenshots exist only for T1 at 1280 px and T2 at 375 px.

  ### 2. Maintainability
  - **Code:**
    - The rules are in one place (`availabilityReason`).
    - Bookings are a frozen array, and the overlap check goes through every booking.
    - Changes show up as text diffs, and there are 101 tests.
    - The old `checkRequest`/`formToRequest` code is still there but unused by the page (subagent's limitation list).
    - `AGENTS.md` still lists the old AC1–AC6.
  - **Excel:**
    - The rule formula exists in 8 copies (Check!B8 and Tests!J2:J8), so the copies can drift apart.
    - The booking ranges are fixed at `Bookings!$D$2:$E$3`. A third booking in row 4 would be ignored silently. The only thing that would notice is Tests!J9 (`COUNTA(A2:A10)=2`), and nothing on the Check sheet would show a problem.
    - `formulas.md` is "regenerated from the workbook", but the script that produces it is not in the repo. A reviewer cannot recreate it and cannot tell whether it still matches the `.xlsx`.
    - Git only sees the `.xlsx` as a binary file.

  ### 3. Portability
  - **Code:** it is static React. Every browser returns `<input type="time">` as `HH:MM`. It needs Node only to build.
  - **Excel:** the locale defects (ИСТИНА/ЛОЖЬ, and `TEXT(x,"hh:mm")` failing in the Russian locale) show it is already not portable between locales. The claim "or a compatible spreadsheet" (§9.1) was never tried in LibreOffice or Google Sheets. All T1–T8 values come from one desktop Excel install driven through COM, not from Excel for the web, the builder named in §1 and §5.1.

  ### 4. Cost and effort
  - **The minutes were not timed by a person, and the low-code build was not built with the low-code tool.** All minutes are agent wall-clock time. The Excel "implementation 2 min" is an openpyxl Python script (§5.4), so it is code-generated, not built in the Excel interface. The §9.1 tie of "4 vs 4" therefore does not compare the two approaches as a person would use them. Setup time is also left out of that row (3 vs 4 in §7.1).
  - **"Ongoing cost 0" has gaps on both sides.**
    - Code: it ignores hosting (it is not deployed) and the work of patching the dev toolchain.
    - Excel: the cost depends on the university licence. Sharing the workbook with others also means giving them edit rights, which in turn lets them edit the rules (see R1).

  ### 5. Security
  **Code:**
  - Output is rendered as text. There is no `innerHTML` (this is tested), and the explanation feature uses `mockAdapter`, so it makes no network calls.
  - The §8 "issue" is real but small:
    - All 5 vulnerabilities are in dev dependencies; `--omit=dev` finds 0.
    - The esbuild advisory GHSA-67mh does matter while `npm run dev` is running, which they did on port 5176.
    - `vitest` is pinned exactly to `3.2.4`, so the fix (3.2.7) is a patch-level bump.

  **Excel:** the "ok" verdicts in §8 rest on the wrong tests.
  - **The hostile inputs tested the wrong threat.** They were HTML/XSS strings, which only matter on a web page. A spreadsheet's threats are different: formulas typed into input cells (`=WEBSERVICE(...)`, `=HYPERLINK`, DDE), external links, and saving as `.xlsm`. They were also set through COM, not typed, so Excel's own conversion of typed input was never exercised.
  - **Integrity is not protected.** There is no sheet or workbook protection, so anyone who can edit can change `Bookings`, `Check!B8` or the expected values. Excel's T8 "unchanged" only shows that formulas do not write to cells. It does not stop a person from changing the data.
  - **The permissions row checks the wrong file.** It describes the empty leftover `Book.xlsx` in OneDrive, not the workbook that was actually tested and committed.
  - **"Patched by Microsoft" has no evidence.** The local Office build and update channel were not recorded.
  - **"Secrets: ok / fictional data only" is wrong for the workbook.** Its metadata contains the student's name and a local path that includes the Windows username. It would become public on push, if the repo is public.

  ---

  ### Unsupported assumptions in the report
  1. That Excel T1–T8 = 8/8 PASS applies to the form users fill in. Only T1–T3 were run on `Check`.
  2. That 8/8 PASS is consistent with the contract's `true/false` output, when isAvailable was never compared.
  3. That "low-code effort" was measured. The workbook was generated by a script, and the minutes are agent time.
  4. That Excel is "ok" on patching and permissions. The Office version, its update channel, and the sharing settings of the file actually used were never checked.
  5. That the Bookings sheet is "only read". That holds for formulas, but nothing stops a person from editing it.
  6. That the drop-down limits roomBlocked to yes/no. `showErrorMessage` is missing, and the formula treats any other value as not blocked.
  7. That a cell not rendering HTML makes Excel's input handling "ok". The test does not match the platform's threats.
  8. That the workbook contains no personal data. Its metadata says otherwise.
  9. That the page and the tests share the code path `checkAvailabilityForm`. App.tsx inlines it instead.
  10. That the workbook works in "a compatible spreadsheet". This was never tried.
  11. That the repo is public, and therefore that the "public" exposure in §8 applies. Not verified, and the branch is not pushed yet.

  ### Risks and the evidence needed to confirm each one

  | # | Risk | Build | Observable evidence that would confirm or rule it out |
  |---|---|---|---|
  | R1 | Rules or bookings can be edited by anyone with edit access | Excel | In the xlsx XML, check for `<sheetProtection>` / `<workbookProtection>` (none today). Change Bookings!B2 to 10:45 as an editor and see whether Excel refuses. Screenshot the OneDrive "Manage access" panel for the actual workbook. |
  | R2 | T4–T7 unproven on the Check sheet | Excel | Rerun the COM script setting Check!B2/B3/B4 to each of T4–T7. Record B7, B8 and B9 in a JSON file that parses cleanly. |
  | R3 | roomBlocked fails open | Excel | Type `y`, `Yes `, `true` and a blank into B4 by hand in Excel. Screenshot whether an error alert appears and what B8 shows. |
  | R4 | A blank or text current time breaks the decision | Excel | Set B5 blank, then to `abc`. Record B7–B9; expect `past_time` to stop working and then `#VALUE!`. Compare with the code build using the same now values. |
  | R5 | isAvailable does not meet the contract | Excel | Read `Check!B7`'s `.Value` (not `.Text`) and the displayed text in en-US and ru-RU Excel. Add an isAvailable column to the Tests check. |
  | R6 | Formulas can be typed into input cells | Excel | Type `=WEBSERVICE("http://localhost:9/x")` and `=HYPERLINK(...)` into B3 in your own copy. Record whether Excel shows a warning and what B8 becomes. Confirm the file is `.xlsx`, not `.xlsm`. |
  | R7 | Personal metadata in a file headed for a public repo | Excel | `unzip -p smart-campus-lowcode.xlsx docProps/core.xml` and `xl/workbook.xml`: look at `lastModifiedBy` and `absPath`. Check whether the repo is public on GitHub before pushing `week-12`. |
  | R8 | A third booking would be ignored | Excel | Add booking B3 at 12:00–13:00 in Bookings row 4, then enter 11:30 + 60 on Check. Expect `available`, which would be wrong; expect Tests!J9 to show `changed`. |
  | R9 | formulas.md has drifted from the xlsx | Excel | Commit the script that writes formulas.md, regenerate it, and confirm `git diff --exit-code lowcode/formulas.md` shows no changes. |
  | R10 | The page's code path is untested | Code | Add a DOM test (jsdom + Testing Library) that types into the form, clicks Check and checks T1–T7. Or record screenshots of each T case at 1280 px. |
  | R11 | Dev toolchain vulnerabilities | Code | After bumping vitest to 3.2.7 and planning the vite upgrade, run `npm ls vitest vite esbuild tinypool` and `npm audit`. Run `npm audit --omit=dev` to show what ships has 0. Check that the dev server listens on localhost only, e.g. with `netstat -ano` while `npm run dev` runs. |
  | R12 | Excel patch level unknown | Excel | Screenshot File > Account > About Excel: version, build and update channel. Check the build against Microsoft's security update list for that month. |
  | R13 | The JSON evidence file cannot be parsed | Excel | `python -c "import json;json.load(open('evidence/lowcode-excel-results.json',encoding='utf-8-sig'))"`. It should fail today, because the file starts with four stray `True` lines from the PowerShell run. |
  | R14 | The effort numbers are not comparable | Both | Have a person time the work with a stopwatch, building in the Excel web UI by hand versus coding, setup included. Otherwise label §7.1 as agent time and the §9.1 "4 vs 4" as `impression`. |

  Overall: the code build's rules, validation and output escaping are backed by its own source and tests. The Excel build's reason codes agree on the cases where its form sheet was actually run. Its correctness on the form sheet for T4–T7, its isAvailable output, and every security "ok" in §8 rest on assumptions until the evidence above is collected.
```

### 9.3 Its claims, checked

**Label:** `confirmed`, `plausible` or `unsupported`.

| Claim (from the answer) | What I checked | Label |
| --- | --- | --- |
| The workbook's metadata holds the student's real name and a local path with the Windows username | unzipped the Excel-saved copy: `docProps/core.xml` `lastModifiedBy` and `x15ac:absPath` were there; the committed copy is regenerated and now has `creator` openpyxl and no `absPath` | confirmed |
| Room blocked fails open: values other than `yes` count as not blocked | set `Check!B4` to `y`: B8 `available`; `Yes`: `room_blocked` (`evidence/lowcode-check-sheet-probe.txt`) | confirmed |
| A blank `now` turns off the past-time check, text gives #VALUE! | `now` blank with 11:30 + 60: `available`; `now` `abc`: #ЗНАЧ! in B7–B9 (same file) | confirmed |
| T4–T7 never ran on the Check sheet | true for the first run (only T1–T3 and the hostile strings); I then ran T4–T7 on `Check`: all four match §6 | confirmed |
| The page and the tests share `checkAvailabilityForm` | `App.tsx` calls `parseAvailabilityForm` and `checkAvailability` directly, as the answer says; the tests call `checkAvailabilityForm`, which is those two in sequence | confirmed |
| The JSON evidence file cannot be parsed | it started with four stray `True` lines from the PowerShell run; I stripped them and `json.loads` now parses it | confirmed |
| The esbuild advisory matters while `npm run dev` runs | the dev server ran on localhost:5176; I did not test a cross-site request against it | plausible |
| The repository is public, so the §8 exposure applies | the earlier pull requests' API could be read without a token, so the repository is public | confirmed |

### 9.4 My recommendation

**Recommended:** code-based

<!-- At least 40 words, citing your own numbers from §6, §7 and §8. Write below this line -->
Both builds passed 8/8 of T1–T8 with the same reason codes, and implementation plus debugging took 4 minutes on each side (§7.1). The difference is in what is left: the code build has 0 unresolved defects, 101 automated tests and reviewable text diffs, while the Excel build has 3 unresolved defects (a blank `now` skips `past_time`, `y` is not blocked, booleans in the user's locale), no protection for its rules, and a binary file that a diff cannot show (§7.2, §7.3, §8). For a rule that must not drift, the code build is the safer choice; the code side's one open issue is the 5 dev-dependency vulnerabilities from `npm audit`.

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | the checker was run in a clean checkout of the branch (without the local `node_modules/`); the numbers are in `submission.yml` |

---

## 10. Reflection

<!-- 80-150 words, in your own words, without the assistant: what the AI produced, what it got
     wrong, and what you verified yourself. Name at least one test case (T1...).
     Worthless: "Low-code was easier but code is more flexible. AI helped a lot."
     Worth everything: "The builder's AI wrote the overlap rule with <=, so T7 (13:00, 60 min) came
     back Unavailable; I fixed the expression to <. The comparison answer said the builder 'encrypts
     all data', which I marked unsupported: nothing on the free plan's settings page says so. Setup
     took 34 minutes against 6." -->

<!-- Write your reflection below this line -->
Draft by the Claude Code agent from this session; the student must rewrite it in their own words. The subagent wrote `validation.ts`, the start-and-duration page and 35 tests. I checked that `booking.ts` only gained lines and ran T1–T7 on the page myself. The workbook was generated from a script and recalculated in Excel, and testing it found the `TEXT(x,"hh:mm")` locale bug that printed `hh:mm` literally in T1's message. The comparison answer was right that T4–T7 had only run on the Tests sheet, and that a blank `now` and `y` for roomBlocked slip through; I reran them on the Check sheet. It also caught personal metadata in the Excel-saved file before the push.
