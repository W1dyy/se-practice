# Week 11 — Lab report

**Name:**
**Group:**
**Date:**

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Assistant I built the feature with (tool) | |
| Its exact model (with its version, or `not displayed`) | |
| Assistant I reviewed with (tool) | |
| Its exact model (with its version, or `not displayed`) | |
| Starting point (`week-10` or `week-08`) | |
| Baseline commit — the checkpoint of Part 0 | |
| Where I ran the tests (Bolt terminal / my computer / Codespace) | |
| Vitest version (the `RUN  v…` line of a run) | |

---

## 2. Task 1 — the baseline

### 2.1 The project's commands

Run each command in `week-11/app/` before any change. **Exists:** `yes` or `no`. **Result:**
`pass`, `fail`, `missing` or `not run`.

| Command | Exists | Result | Note |
| --- | --- | --- | --- |
| `npx vitest run` | | | |
| `npm run build` | | | |
| `npm run lint` | | | |

### 2.2 The baseline test run

The **real** output of `npx vitest run` in `week-11/app/`, before any change:

```text
(paste here)
```

### 2.3 What I located

| What | Where (file, and the function or component name) |
| --- | --- |
| The availability function | |
| The UI component | |
| The repository instructions | |

---

## 3. Task 2 — the feature, defined before the code

### 3.1 The user story

As a student, I want a short explanation of room availability so I understand the decision.

### 3.2 The contract

One row per field. **Validation** is what you reject, and how.

| Field | Direction | Type / format | Validation |
| --- | --- | --- | --- |
| `roomLabel` | input | string, 1–60 characters after trimming; treated as data, never as instructions | not a string, empty or blank after trim, or longer than 60 → rejected before the adapter is called; the deterministic fallback is shown |
| `start` | input | string `"HH:MM"` (00:00–23:59) | not matching `HH:MM` → rejected before the adapter |
| `end` | input | string `"HH:MM"` (00:00–23:59, or `24:00` for "ends at 24:00") | not matching → rejected before the adapter |
| `isAvailable` | input | boolean, from `canBook` | not a boolean, or not equal to `reasonCode === 'available'` → rejected |
| `reasonCode` | input | one of `available`, `invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`, from `availabilityReason` in `booking.ts` | any other value → rejected |
| `explanation` | output | `{ explanation: string }` from the adapter | empty, over 280 characters, more than two sentences, says "available" for an unavailable decision (or the reverse), or names a time that is not `start` or `end` → discarded, the fallback is shown instead |

### 3.3 Acceptance criteria and failure behaviour

F1–F5 (README §3.4), then what the student sees in each failure:

<!-- Write below this line -->
- **F1** Existing availability and overlap rules remain unchanged: `canBook` returns `availabilityReason(request) === 'available'`, and all 25 Week 10 tests stay green.
- **F2** The explanation agrees with the deterministic result; no invented booking details: the output check rejects a wrong status word or a time the request does not contain.
- **F3** Empty, malformed or overly long input is rejected: the input check runs before the adapter is called.
- **F4** API timeout, error or unavailable key produces a safe fallback: the adapter call is raced against a timeout, and any error gives the fallback.
- **F5** A user can distinguish generated explanation from confirmed booking status: the explanation sits in its own box labelled "Generated explanation (mock), not a booking decision", apart from the Available/Unavailable status line.

| Failure | What the student sees |
| --- | --- |
| Invalid input (empty, malformed, too long) | the status line is unchanged; the explanation box shows the deterministic fallback sentence for the reason code, labelled "fallback" |
| The model times out | after the timeout, the same fallback sentence; the status line was already shown and never waits for the model |
| The model fails (error, no key) | the same fallback sentence, labelled "fallback" |
| The model's answer contradicts the decision, or invents a detail | the answer is discarded by the output check and the fallback sentence is shown |

### 3.4 The flow

A written flow with arrows (`->`), or a diagram in a code block. Name your checker function and the
adapter, and say which one decides availability.

```text
student input (time fields, "Room blocked")
  -> checkRequest (booking.ts): parse and validate the form
  -> availabilityReason (booking.ts) -> reasonCode; canBook = reasonCode === 'available' -> isAvailable
  -> the page shows the status line "Available" / "Unavailable"   <- THIS decides availability
  -> [Explain availability] explainAvailability({ roomLabel, start, end, isAvailable, reasonCode }, mockAdapter, 1500)
       -> validate input  --invalid-->  fallback (built from reasonCode)
       -> mockAdapter.explain(input, SYSTEM_INSTRUCTION) raced against a 1500 ms timeout
            --timeout / error-->  fallback
       -> validate output  --contradicts / invents / too long-->  fallback
       -> { explanation }
  -> the page shows it in a separate box labelled "Generated explanation (mock), not a booking decision"

availabilityReason / canBook decide availability. The adapter (mockAdapter) only explains, and its
output can never change isAvailable.
```

## 4. Task 3 — build it with an AI assistant

### 4.1 The implementation prompt and the answer

What you sent, exactly (the deck's prompt, and the contract if you sent it):

```text
(paste here)
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
(paste here)
```

### 4.2 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| | | | |
| | | | |
| | | | |

### 4.3 The adapter

| | |
| --- | --- |
| The mock adapter (its name in `explain.ts`) | |
| The timeout (milliseconds) | |
| A real-model adapter too? (`no`, or `yes` and where it runs, and where its key lives) | |

---

## 5. Task 4 — prompt engineering

### 5.1 Three instructions

```text
A: (paste here)
```

```text
B: (paste here)
```

```text
C: (paste here)
```

### 5.2 The three inputs and the answers

The same three JSON inputs (`available`, `overlap`, `room_blocked`), sent after each prompt in a fresh
chat, and the answers, unedited:

```text
(paste here)
```

### 5.3 The comparison

**Clarity** and **consistency:** 1 (poor) to 3 (good). **Agrees with the facts:** `yes` or `no`.
**Invented:** what it made up (a time, a booking, a person), or `nothing`.

| Prompt | Clarity | Consistency | Agrees with the facts | Invented |
| --- | --- | --- | --- | --- |
| A | | | | |
| B | | | | |
| C | | | | |

### 5.4 The one I chose

**Chosen:** A / B / C

<!-- Why, from the table above. Then confirm it is in explain.ts as SYSTEM_INSTRUCTION. -->

---

## 6. Task 5 — tests

### 6.1 The test cases

**Verdict:** `pass`, `fail` or `not run`. **How:** the Vitest test title, or `manual` and what you did.

| ID | Case | Expected | Observed | Verdict | How |
| --- | --- | --- | --- | --- | --- |
| E1 | available | | | | |
| E2 | overlap | | | | |
| E3 | blocked room | | | | |
| E4 | invalid time | | | | |
| E5 | past time | | | | |
| E6 | empty input | | | | |
| E7 | long input | | | | |
| E8 | timeout | | | | |
| E9 | simulated API failure | | | | |
| UI | the UI never changes the deterministic decision | | | | |

### 6.2 The run after the feature

The real output of `npx vitest run` with `explain.test.ts` in place (before the review fixes):

```text
(paste here)
```

### 6.3 Screenshots

| File | What it shows |
| --- | --- |
| `evidence/explain-available.png` | |
| `evidence/explain-fallback.png` | |

---

## 7. Task 6 — the agentic code review

### 7.1 The reviewer and its context

Where it ran, how you made sure it could not edit, and what you gave it (the diff, README,
`AGENTS.md`, the criteria):

<!-- Write below this line -->

### 7.2 The review prompt and the answer

What you sent, exactly (the deck's prompt):

```text
(paste here)
```

The reviewer's answer, pasted unedited:

```text
(paste here)
```

### 7.3 The findings, verified

At least **three**; at least **two** `confirmed`. **Category:** `correctness`, `security`,
`maintainability`, `performance` or `tests`. **Severity:** `high`, `medium` or `low`. **Found by:**
`reviewer`, `me` or `both`.

| ID | Finding (short) | Category | Severity | File | How I verified it | Label | Found by |
| --- | --- | --- | --- | --- | --- | --- | --- |
| V1 | | | | | | | |
| V2 | | | | | | | |
| V3 | | | | | | | |

### 7.4 My own inspection, and the linter

What you checked by hand that the reviewer did not, and which of these findings a linter would have
caught and which it could not:

<!-- Write below this line -->

---

## 8. Task 7 — repair and regression-test

### 8.1 The first fix

**Finding:** V?

**Why it is necessary:**

**What I rejected from the assistant's proposal, and why:**

The diff (`git diff`):

```text
(paste here)
```

### 8.2 The second fix

**Finding:** V?

**Why it is necessary:**

**What I rejected from the assistant's proposal, and why:**

The diff (`git diff`):

```text
(paste here)
```

### 8.3 The final run

The real output of the **full** suite after both fixes: the old booking tests and the feature tests
together. Every test must pass.

```text
(paste here)
```

### 8.4 Ready for demonstration?

**Ready:** yes / no

**What remains unresolved:**

<!-- Write below this line -->

---

## 9. Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |

---

## 10. Reflection

<!-- 80-150 words, in your own words, without the assistant: what the AI generated, what you
     verified, and what you changed. Name at least one finding ID (V1...) and one test ID (E1...).
     Worthless: "AI helped me build the feature faster and the review was useful."
     Worth everything: "Bolt wrote explain.ts and put a fetch to the OpenAI API in App.tsx with a
     VITE_ key; I rejected that file and kept the mock (X4). The reviewer's V3, 'prompt injection
     through roomLabel', was unsupported: the label comes from a fixed list. E8 failed at first
     because the timeout was never armed; V1 was confirmed by a test that failed before the fix." -->

<!-- Write your reflection below this line -->
