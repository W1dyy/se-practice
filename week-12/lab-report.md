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
| Validation | | |
| Availability calculation | | |
| UI display | | |

### 4.2 How to run it

```text
(paste here)
```

### 4.3 The implementation prompt and the answer

What you sent, exactly (the deck's prompt with `[environment]` replaced, and the contract if you sent
it):

```text
(paste here)
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
(paste here)
```

### 4.4 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| | | | |
| | | | |

### 4.5 Desktop and narrow screens

<!-- What evidence/code-desktop.png and evidence/code-narrow.png show, and anything you changed so the
     page works at phone width. Write below this line -->

---

## 5. Task 4 — the low-code build

### 5.1 The builder

| | |
| --- | --- |
| Builder | |
| Plan (must be a free one: say so) | |
| Built-in AI used (`no`, or `yes` and for what) | |
| Export (what is in `lowcode/`) | |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | |
| Duration control | |
| Room-status control | |
| Current-time control | |
| Bookings data (where B1 and B2 live) | |
| Availability workflow (the rules, in order) | |
| Expressions or scripts (paste each one) | |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| | |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min | Available · `available` | | | | |
| T2 | 10:30, 60 min | Unavailable · `overlap` | | | | |
| T3 | 11:30, 60 min, blocked = yes | Unavailable · `room_blocked` | | | | |
| T4 | 11:30, 0 min | validation error · `invalid_time` | | | | |
| T5 | 11:30, 121 min | validation error · `too_long` | | | | |
| T6 | 08:00, 30 min | validation error · `past_time` | | | | |
| T7 | 13:00, 60 min (ends when B2 starts) | Available · `available` | | | | |
| T8 | run T1–T7, then look at the bookings | still exactly B1 and B2 · `unchanged` | | | | |

---

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | | |
| Implementation | | |
| Debugging | | |
| Testing | | |

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | | |
| Unresolved defects (a number) | | |

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | | |
| How it is exported | | |
| How it is version-controlled | | |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| | |
| | |

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | | | | |
| Permissions and public sharing | | | | |
| Secrets | | | | |
| Connector access | | | | |
| Dependency and platform updates (SCA) | | | | |
| Safe manual runtime checks (DAST) | | | | |

**Only my own builds and my own account were tested:** yes / no

---

## 9. Comparison and recommendation

### 9.1 The comparison matrix

Evidence, not opinions. *Functional tests* is `N/8`, as in §6. *Build and repair time* is
implementation + debugging from §7.1, in minutes.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Functional tests | | | |
| Build and repair time | | | |
| Customization | | | |
| Security controls | | | |
| Versioning / portability | | | |
| Ongoing cost | | | |

### 9.2 The comparison prompt and the answer

What you sent, exactly (the deck's prompt, then what you attached or pasted):

```text
(paste here)
```

The answer, unedited:

```text
(paste here)
```

### 9.3 Its claims, checked

**Label:** `confirmed`, `plausible` or `unsupported`.

| Claim (from the answer) | What I checked | Label |
| --- | --- | --- |
| | | |
| | | |
| | | |

### 9.4 My recommendation

**Recommended:** code-based / low-code

<!-- At least 40 words, citing your own numbers from §6, §7 and §8. Write below this line -->

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |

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
