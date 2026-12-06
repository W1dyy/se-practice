# SIS #05 — Report

**Name:** Bakhytzhan Amir
**Group:** MON 16:00-19:00
**Date:** 2026-12-06

**Authorship:** this SIS was carried out by the Claude Code agent (model `claude-opus-5-5`) at the student's request. Separate read-only Claude Code subagents (claude-sonnet-5-5) acted as the assistant for the risk review, the AGENTS.md check and a mitigation proposal. The main session ran every command, checked each finding, scored the register and drafted this report. The student's own review is still pending, and nothing here is signed on the student's behalf (see `AI_USAGE.md`).

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup and the project

| | |
| --- | --- |
| Project (name, and what it does in one line) | smart-campus-availability: filters a fictional catalog of four rooms by capacity and equipment and checks whether the chosen room is free for a time |
| Language and stack | TypeScript, React 18 + Vite 5, Vitest 3.2.4 |
| Where it comes from (my own / Smart Campus / other: say what) | Smart Campus: my own SIS #04 app (`sis-04/app` on branch `sis-04`), copied without `node_modules`; everything in this SIS is new work on it |
| Baseline commit — the project brought in unchanged (§3 of the README) | adb0253 |
| Assistant (tool) | Claude Code (desktop app): read-only Explore/Plan subagents for the review, the AGENTS.md check and a mitigation proposal; the main session for the rest |
| Exact model (with its version, or `not displayed`) | claude-sonnet-5-5 (reviewer subagents); claude-opus-5-5 (main session) |
| Where I ran the commands (my computer / Codespace / Bolt terminal / …) | my computer (Windows 11, Node v24.14.1), run by the Claude Code agent |

---

## 2. Task 1 — baseline and context

### 2.1 Repository map

Real paths in `project/`.

| Part | Where (paths) and what it does |
| --- | --- |
| Entry points | `project/index.html` → `src/main.tsx` (renders `App`) |
| Modules | `src/rooms.ts` (Room type, `EQUIPMENT`, `ROOMS` data), `src/booking.ts` (`canBook`, `checkRoom`), `src/filter.ts` (`filterRooms`), `src/time.ts` (`toMinutes`, `fmt`, `readTimes`), `src/App.tsx` (the page), `src/index.css` |
| Dependencies (and where they are declared) | `project/package.json`: react, react-dom; dev: typescript, vite, @vitejs/plugin-react, vitest 3.2.4, @types/*; versions locked in `project/package-lock.json` |
| Tests | `src/booking.test.ts` (22), `src/catalog.test.ts` (10), `src/filter.test.ts` (9): Vitest |
| Build / run scripts | `package.json` scripts: `dev` (vite), `build` (tsc && vite build), `preview`, `test` (vitest run) |

### 2.2 Commands

At least three. **Kind:** `test`, `lint`, `type`, `build` or `run`. **Exists:** `yes` / `no`.
**Result:** `pass`, `fail`, `missing` or `not run` (say why in the note).

| Command | Kind | Exists | Result | Note |
| --- | --- | --- | --- | --- |
| `npx vitest run` | test | yes | pass | 41 passed (41), §2.3 |
| `npx tsc --noEmit` | type | yes | pass | no output, exit code 0 |
| `npm run build` | build | yes | pass | `tsc && vite build`, "✓ built in 534ms" |
| `npm run lint` | lint | no | missing | `npm error Missing script: "lint"`; no ESLint in `package.json` |
| `npm audit` | test | yes | fail | 0 vulnerabilities in runtime dependencies (`--omit=dev`), 5 in dev dependencies (2 moderate, 1 high, 2 critical): `evidence/npm-audit.txt` |

### 2.3 Baseline output

The **real** output of the baseline test run (or of running the program, if there were no tests):

```text
$ cd sis-05/project && npx vitest run
RUN  v3.2.4 .../se-practice/sis-05/project

 ✓ src/catalog.test.ts (10 tests) 10ms
 ✓ src/booking.test.ts (22 tests) 24ms
 ✓ src/filter.test.ts (9 tests) 11ms

 Test Files  3 passed (3)
      Tests  41 passed (41)
   Start at  20:16:47
   Duration  1.05s (transform 230ms, setup 0ms, collect 396ms, tests 45ms, environment 1ms, prepare 1.24s)
```

### 2.4 Weaknesses and missing checks

At least three. **Evidence:** a file and line, or a command and its output. **Kind:** `fact` (you saw
it) or `assumption` (not yet shown).

| # | Weakness or missing check | Evidence | Kind |
| --- | --- | --- | --- |
| 1 | the attendees field is never validated: any text becomes a number or 0 and every room "matches" | `src/App.tsx:20` `filterRooms(ROOMS, { attendees: Number(attendees) \|\| 0, equipment })`; `Number("abc") \|\| 0` is 0 and `filterRooms` keeps every room with capacity ≥ 0 | fact |
| 2 | the catalog is plain mutable data shared by every module | `src/rooms.ts:17` `export const ROOMS: Room[] = [` with no `Object.freeze`; any importer can push into `ROOMS[0].bookings` | fact |
| 3 | no linter and no CI | `npm run lint` → `Missing script: "lint"`; there is no `.github/workflows/` in the repository | fact |
| 4 | dev dependencies with known vulnerabilities | `npm audit`: 5 vulnerabilities (2 moderate, 1 high, 2 critical) in the vitest/vite/esbuild chain; 0 with `--omit=dev` | fact |
| 5 | `toMinutes` trusts the `HH:MM` format | `src/time.ts:4` `value.split(':').map(Number)`; a malformed value would give NaN, but `<input type="time">` only sends valid times, so I have not shown a failure | assumption |

### 2.5 Acceptance criteria

Three to five things that must still be true after every change, and how you check each one.

| ID | Must remain true | How I check it (a test, a command, a step) |
| --- | --- | --- |
| AC1 | `canBook` keeps its rules: start < end inside the day, start after now, at most 120 minutes, not blocked, no overlap (touching allowed) | the 22 tests in `src/booking.test.ts` (`npx vitest run`) |
| AC2 | `filterRooms` keeps capacity ≥ attendees and ALL selected equipment | the 9 tests in `src/filter.test.ts` |
| AC3 | `checkRoom` uses the chosen room's own blocked flag and bookings, and never changes the catalog | the 10 tests in `src/catalog.test.ts` |
| AC4 | the project type-checks and builds | `npx tsc --noEmit` and `npm run build` exit 0 |

---

## 3. Task 2 — agent instructions

### 3.1 The file and how the assistant reads it

| | |
| --- | --- |
| File (`project/AGENTS.md` or `project/CLAUDE.md`) | `project/AGENTS.md` |
| Created or improved? | created (the project had none) |
| Does the assistant load it by itself? (`yes` / `no, I pasted it` / `not sure, I pasted it`) | not sure, I pasted it: I did not rely on automatic loading; every subagent prompt told it to read `AGENTS.md` first as a file, and the review answer confirms it did |

### 3.2 What it covers

Where each topic is in the file (the heading, or the line).

| Topic | Where in the file |
| --- | --- |
| Purpose | `## Purpose` |
| Architecture | `## Architecture` (one line per file in `src/`) |
| Setup | `## Setup` (`npm install`, Node 18+) |
| Safe commands | `## Safe commands` (`npx vitest run`, `npx tsc --noEmit`, `npm run build`, `npm run dev`; all exist) |
| Coding conventions | `## Coding conventions` |
| Test expectations | `## Test expectations` |
| Forbidden actions | `## Forbidden actions`: secrets, production deploys, destructive commands, unreviewed dependency changes, merging to `main` |

---

## 4. Task 3 — a focused pattern decision

### 4.1 The maintainability problem

<!-- One problem: the file and lines, and why it makes the code harder to change. Write below this line -->
`src/filter.ts:6-9`, `filterRooms`: the two filter rules (F1 capacity, F2 equipment) are hard-wired into one `rooms.filter(room => a && b)` expression. Adding a third criterion (say, a floor or accessibility) means editing this function and its callers' criteria type, so the filter is closed to extension.

### 4.2 The pattern I evaluated

<!-- Strategy, Adapter, or another you can name; what it would change for this problem. Write below this line -->
Strategy: each criterion becomes a `RoomRule = (room, criteria) => boolean` object in a list, and `filterRooms` keeps a room when every rule in the list accepts it. A new criterion would then be a new list entry instead of an edit to the expression.

### 4.3 My decision, before and after

**Decision:** not warranted

<!-- Why, and the structure before and after (functions, modules, or a diagram in a code block). Write below this line -->
There are exactly two criteria, both fixed by the requirements (F1, F2), and no third one is planned. The function is four lines, and both rules are covered by named tests (B5, B6, F1, F2). A Strategy would add a type, a list of two rule objects and a loop: more code to read for the same behaviour, and the criteria type would still have to change for a new rule. I kept the structure, so before and after are the same:

```text
filter.ts:  filterRooms(rooms, { attendees, equipment }) -> rooms.filter(capacity >= attendees && every(equipment in room))
App.tsx  -> filterRooms (unchanged)
```

The one real problem near it, the unvalidated attendees text in `App.tsx:20`, is a correctness risk, not a pattern problem; it is mitigated in §8.1.

### 4.4 The acceptance criteria still hold

The real output of the same checks, run after the decision:

```text
$ npx vitest run
RUN  v3.2.4 .../se-practice/sis-05/project

 ✓ src/booking.test.ts (22 tests) 5ms
 ✓ src/catalog.test.ts (10 tests) 4ms
 ✓ src/filter.test.ts (9 tests) 6ms

 Test Files  3 passed (3)
      Tests  41 passed (41)
   Start at  20:19:01
   Duration  796ms (transform 117ms, setup 0ms, collect 170ms, tests 15ms, environment 0ms, prepare 932ms)
$ npx tsc --noEmit   (no output, exit code 0)
```

---

## 5. Task 4 — read-only AI risk review

### 5.1 The review

How you made sure the assistant could not modify files, and what it was given:

<!-- Write below this line -->

What you sent, exactly:

```text
(paste here)
```

The answer, pasted unedited:

```text
(paste here)
```

### 5.2 The findings, investigated

At least **five**, across at least **three** categories: `correctness`, `maintainability`, `security`,
`dependency`, `agent operations`. **Label:** `confirmed`, `plausible` or `unsupported`.

| # | Finding (short) | Category | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |

---

## 6. Task 5 — risk register

### 6.1 The register

At least five risks, at least two `confirmed`. **Component:** a path in `project/`, or
`missing: <check>`. **Score = L × I.**

| ID | Category | Cause → event → consequence | Component | Evidence | Status | L | I | Score | Mitigation | Owner | Verification plan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | | | | | | | | | | | |
| R2 | | | | | | | | | | | |
| R3 | | | | | | | | | | | |
| R4 | | | | | | | | | | | |
| R5 | | | | | | | | | | | |

### 6.2 The top two for action

Two confirmed risks, highest score first, each with the evidence that justifies its score.

1. **R?** —
2. **R?** —

---

## 7. Task 6 — agent-readiness audit

### 7.1 The rows

`yes` or `no`, and the evidence (README §10).

| Row | What | yes / no | Evidence |
| --- | --- | --- | --- |
| 1a | Tests, one command | | |
| 1b | Lint or type check | | |
| 1c | Build or run from a clean copy | | |
| 1d | Pinned dependencies | | |
| 2a | README accurate | | |
| 2b | Reproducible setup | | |
| 2c | `AGENTS.md` with safe commands and forbidden actions | | |
| 3a | CI | | |
| 3b | Logging an agent can read | | |
| 3c | Security safeguards | | |
| 3d | Review gate before merge | | |

### 7.2 The level and the missing evidence

**Level:** (0, 1, 2 or 3 — by the 80% rule)

**Missing evidence for the next level:**

<!-- Name the rows and what would have to exist. -->
-

---

## 8. Task 7 — two mitigations and verification

### 8.1 The first mitigation

**Risk:** R?

**What I changed, and what I rejected from the assistant's proposal:**

The test that fails before the fix (or why a test is not feasible):

```text
(paste here)
```

The diff (`git diff`):

```text
(paste here)
```

### 8.2 The second mitigation

**Risk:** R?

**What I changed, and what I rejected from the assistant's proposal:**

The test that fails before the fix (or why a test is not feasible):

```text
(paste here)
```

The diff (`git diff`):

```text
(paste here)
```

### 8.3 The final checks

The real output of the final test run (and any other check you ran):

```text
(paste here)
```

Tests and checks I did not run, and why:

<!-- Write below this line. "None" only if it is true. -->

### 8.4 Updated scores and what remains

| ID | L before | I before | Score before | L after | I after | Score after | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |
| | | | | | | | |

**Remaining limitations and trade-offs:**

<!-- Write below this line -->

---

## 9. Tasks 8–9 — background-agent safeguards and the release decision

### 9.1 A hypothetical background-agent task

| Safeguard | For this project |
| --- | --- |
| The task | |
| Isolation (branch or worktree) | |
| Allowed files | |
| Commands | |
| Time limit | |
| Prohibited operations | |
| Required artifacts | |
| Human approval, failure and rollback | |

### 9.2 Release decision

**Decision:** GO / CONDITIONAL / NO-GO

<!-- Keep one word above. GO is not allowed while any confirmed risk still scores 6 or more.
     Then 80-150 words: the test evidence, the register, the readiness level. Name at least two
     risk IDs. -->

<!-- Write your justification below this line -->

---

## 10. AI reflection

<!-- 200-300 words, in your own words, without the assistant. Answer all four:
     1. Which assistant and model did you use, and what context did it receive?
     2. One useful AI suggestion, and one inaccurate, weak or unverified one.
     3. What did you personally check, and how did the tests change your decisions?
     4. Did AGENTS.md improve the process? What should improve next?
     Worthless: "The AI was very helpful and saved me a lot of time."
     Worth everything: "Claude (claude-sonnet-5-5) got the README, AGENTS.md and the diff. Its R1,
     eval on the shares field, was right: test_R1 failed before the fix. Its claim that the tests
     were flaky was unsupported: ten runs, ten passes." -->

<!-- Write your reflection below this line -->

---

## 11. AI evidence appendix

At least **three** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| How I verified it | |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| How I verified it | |

### 11.3 Exchange 3

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| How I verified it | |

### 11.4 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |
