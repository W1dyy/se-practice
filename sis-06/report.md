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
| Inputs (types, allowed ranges) | `name`: text, 2–40 characters after trimming, only letters (any alphabet), spaces, hyphens and apostrophes. `seats`: a whole number 1–4, typed as text. `registrationOpen`: yes / no (organiser switch). State: the event (capacity 30) and its reservation list (26 seats taken by fictional names) |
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
| Input validation | | |
| Core logic | | |
| User-facing output | | |

### 3.2 Build and run

The commands, exactly as in `code/README.md`:

```text
(paste here)
```

### 3.3 Demonstration

<!-- Name the screenshot(s) in evidence/ (code-....png) and say what each shows. Write below this line -->

### 3.4 AI prompts, edits and my own decisions

**Kind:** `prompt` (what you asked), `edit` (a substantive change to the AI's output) or `decision`
(a choice you made yourself). At least three rows, at least one `prompt` and one `decision`.

| # | Kind | What | Why |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |
| 3 | | | |

---

## 4. Task 3 — low-code implementation

### 4.1 Platform

| | |
| --- | --- |
| Platform | |
| Plan (`free` and its name) | |
| Built-in AI used? (`no` / `yes`: what it generated) | |
| Export in `lowcode/` (the file names, or `none`: see `lowcode/README.md`) | |

### 4.2 Configuration

How each part of the contract (§2.3) is configured in the builder.

| Part | How I configured it |
| --- | --- |
| Inputs | |
| Rules | |
| Outputs | |
| Sample data | |
| Expressions | |

### 4.3 Restrictions and workarounds

| Restriction | Workaround |
| --- | --- |
| | |

### 4.4 Incomplete, mocked or simulated

<!-- Everything in the low-code version that is incomplete, mocked or simulated, clearly labelled.
     "None" only if it is true. Write below this line -->

---

## 5. Task 4 — common test suite

At least eight cases, T1–T8, written **before** either version was built. **Category:** `normal`,
`boundary`, `invalid`, `repeated`, `error`, every one at least once. **Verdict:** `PASS`, `FAIL`,
`SIMULATED` or `NOT RUN`. A simulated result is never `PASS`.

| ID | Category | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | normal | `Mira Ito`, 2 seats, open, fresh list (4 left) | `confirmed`, seatsLeft 2 | | | | |
| T2 | boundary | `Mira Ito`, 4 seats (the maximum), open, fresh list | `confirmed`, seatsLeft 0 | | | | |
| T3 | boundary | `Mira Ito`, 5 seats (one past the maximum) | `invalid_seats`, seatsLeft 4, list unchanged | | | | |
| T4 | boundary | `Mira Ito`, 0 seats (one below the minimum) | `invalid_seats`, seatsLeft 4, list unchanged | | | | |
| T5 | invalid | name `<script>alert(1)</script>`, 1 seat; also an empty name | `invalid_name`, seatsLeft 4, nothing rendered as HTML | | | | |
| T6 | invalid | `Mira Ito`, seats `abc`; also `1.5` | `invalid_seats`, seatsLeft 4 | | | | |
| T7 | repeated | `Mira Ito` 2 seats, then `  mira   ito ` 1 seat | first `confirmed` (2 left), second `duplicate`, seatsLeft stays 2 | | | | |
| T8 | error | `Ben Ode`, 1 seat, registration closed | `registration_closed`, message "Registration is closed…", seatsLeft 4, list unchanged | | | | |
| T9 | boundary | `Mira Ito` 2 seats, then `Ben Ode` 3 seats | second `not_enough_seats`, message names 2 seats left, seatsLeft stays 2 | | | | |

---

## 6. Task 5 — agentic code review

### 6.1 The review

How you made sure the assistant made no automatic changes, and what it was given:

<!-- Write below this line -->

What you sent, exactly:

```text
(paste here)
```

The answer, pasted unedited:

```text
(paste here)
```

### 6.2 The findings, investigated

At least **five**. **Area:** `correctness`, `security`, `maintainability`, `testing` or
`failure handling`. **Label:** `confirmed`, `plausible` or `unsupported`. A confirmed finding's
evidence names a file in `code/` or a test case (T1…).

| # | Finding (short) | Area | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |

### 6.3 The first fix

**Finding:** #?

**What I changed, and why:**

The diff (`git diff`), or `not feasible` and why:

```text
(paste here)
```

The re-test (the real output, or the T-cases run again and their results):

```text
(paste here)
```

### 6.4 The second fix

**Finding:** #?

**What I changed, and why:**

The diff (`git diff`), or `not feasible` and why:

```text
(paste here)
```

The re-test (the real output, or the T-cases run again and their results):

```text
(paste here)
```

---

## 7. Task 6 — security assessment

### 7.1 Threat model

| Element | For this application |
| --- | --- |
| Assets | |
| Trust boundaries | |
| Attack surfaces | |
| Likely misuse | |

### 7.2 Inspection

**Result:** `ok`, `issue` or `n/a`.

| Area | What I inspected | Result | Evidence |
| --- | --- | --- | --- |
| Input / output handling | | | |
| Injection or XSS | | | |
| Permissions | | | |
| Public sharing | | | |
| Secrets | | | |

### 7.3 SAST, DAST and SCA

| Kind | What it is, in my words | What I applied to this project | Result |
| --- | --- | --- | --- |
| SAST | | | |
| DAST | | | |
| SCA | | | |

### 7.4 Agent tool permissions and prompt-injection exposure

<!-- At least 30 words: what the coding assistant could read, run and change, and where text a
     user types could reach a model as instructions. Write below this line -->

---

## 8. Task 7 — compare the approaches

### 8.1 Time, in minutes

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | | |
| Implementation | | |
| Debugging | | |
| Testing | | |

### 8.2 Comparison matrix

Evidence, not opinions. **Test pass count** as `N/M`, exactly as your §5 table counts it.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Test pass count | | | |
| Customization | | | |
| Maintainability | | | |
| Security controls | | | |
| Portability / versioning | | | |
| Cost | | | |

### 8.3 My selection

**Selected:** code-based / low-code

<!-- At least 40 words: why, for THIS feature, from the evidence above. Write below this line -->

---

## 9. Task 8 — final engineering decision

### 9.1 Summary

| | |
| --- | --- |
| Confirmed defects | |
| Fixes | |
| Remaining limitations | |
| Residual security risks | |

### 9.2 Release decision

**Decision:** Ready / Ready with conditions / Not ready

<!-- Keep one answer above. Ready is not allowed while a code-based case in section 5 is FAIL.
     Then at least 30 words: why, naming the findings or test cases it rests on. -->

<!-- Write your justification below this line -->

---

## 10. Reflection

<!-- 150-200 words, in your own words, without the assistant: how useful the AI was, which of its
     suggestions were wrong, and what you verified yourself.
     Worthless: "The AI was very helpful and saved me a lot of time."
     Worth everything: "Claude (claude-sonnet-5-5) found that seats=2.5 was accepted (finding 1,
     confirmed by T5). It also claimed the counter could go negative; T7 showed it cannot." -->

<!-- Write your reflection below this line -->

**Next improvement:**

---

## 11. AI evidence appendix

At least **two** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| Verification sources | |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| Verification sources | |

### 11.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |
