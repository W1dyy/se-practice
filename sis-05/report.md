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
It ran in a Claude Code "Explore" subagent on claude-sonnet-5-5: that agent type has no Edit or Write tool, and the prompt forbade commands that change anything. It was given the project path and told to read `AGENTS.md`, the README, `package.json`, the lockfile and `src/`. Afterwards `git status --short sis-05/project` showed no change.

What you sent, exactly (only the absolute path shortened):

```text
You are a read-only reviewer. Project: <project>\sis05\sis-05\project (ignore node_modules and dist). First read its AGENTS.md (it is not loaded automatically; read the file) and README.md, then package.json, package-lock.json (versions only), src/*.ts and src/*.tsx.

You must not modify, create or delete any file, and you must not run commands that change anything (no npm install, no npm audit fix, no git commands that write). You may run read-only commands such as `npx vitest run`, `npx tsc --noEmit` and `npm audit` if you want to, but never claim a test or command result you did not actually run — say "not run" instead.

Propose risks in this project in five categories: correctness, maintainability, security, dependency, agent operations. For each risk give: the category, the exact file and function or line (or "missing: <check>"), what could go wrong and its impact, how I can verify it myself (a command, an input, a test), and how sure you are (confirmed by something you saw vs. hypothesis). Aim for 8–12 risks, most important first.
```

The answer, pasted unedited (only the path shortened; every line indented by two spaces so its numbered items are not read as this report's headings):

```text
  Risk review of sis-05/project (read-only). Nothing was modified.

  Commands I actually ran:
  - `npx vitest run`: 3 files, 41 tests, all passed.
  - `npx tsc --noEmit`: no output. My exit-code line was `$?` after a `| tail` pipe, so it reflects tail, not tsc. Treat "tsc clean" as no errors printed.
  - `npm audit`: 5 vulnerabilities (2 moderate, 1 high, 2 critical). The report listed vitest, @vitest/mocker, esbuild, vite and tinypool. I did not see the "high" entry; the output I read named only moderate and critical items.
  - Not run: `npm run build`, `npm run dev`, any browser or UI check.

  Locked versions (package-lock.json): react 18.3.1, vite 5.4.21, vitest 3.2.4 (pinned exactly), esbuild 0.21.5, rollup 4.68.0, typescript 5.9.3.

  Risks, most important first:

  1. **Correctness: `canBook` accepts non-integer or NaN times in the `readTimes` → `canBook` path.**
     - Where: `src/time.ts` `readTimes` / `toMinutes`; `src/booking.ts` `canBook` line 10. Related: `readTimes` has no 24-hour cap and no test.
     - What goes wrong: `readTimes` checks only `start < end`. If an input is malformed, `toMinutes` returns NaN. `!(start < end)` is then true, so you get the "end must be after start" message, which is misleading. NaN in `now` is worse: `start > NaN` is false, so the result is "Unavailable" with no explanation. `canBook` itself does not check `Number.isFinite` or integers, so any other caller passing fractional minutes can get odd overlap results.
     - Impact: wrong or misleading verdict for edge inputs.
     - Verify: `canBook({start:NaN,end:60,now:0,blocked:false,bookings:[]})` returns false (by reading, not run). Also call `readTimes({now:'',start:'10:00',end:'11:00',endOfDay:false})`, which should return the fill-in error, and `readTimes` with `now:'xx'`.
     - Confidence: hypothesis from reading the code; not run.

  2. **Correctness: the "now" input is user-editable, and "start after now" has no date.**
     - Where: `src/App.tsx` lines 14 and 65 (`now` state defaults to '09:00'); `src/booking.ts` line 11.
     - What goes wrong: the page does not use the real clock, so a student can type any "current time". The rules also have no notion of a date. A booking at 00:30 "tomorrow" cannot be expressed, and the 1440 limit blocks cross-midnight bookings.
     - Impact: the verdict can be wrong for the real world. This may be intentional for a teaching project, but the README never says so.
     - Verify: open the page, set Current time to 23:50 and Start to 23:55, and note that the date is never considered.
     - Confidence: confirmed from code; the intent is unknown.

  3. **Correctness / UX: the verdict never says why it is "Unavailable", and a stale result persists.**
     - Where: `src/App.tsx` lines 18, 27 and 70. `checked` becomes true on the first click and is never reset.
     - What goes wrong: the verdict is recomputed live on every change after the first click, so it stops being tied to a deliberate click. Also, `canBook` returns only a boolean, so the user cannot tell blocked from overlap from over 120 minutes. Only the blocked case gets extra text.
     - Impact: confusing UI; the "Check availability" button becomes meaningless after the first use.
     - Verify: click Check once, then change Start, and watch the result change without clicking again.
     - Confidence: confirmed from code.

  4. **Correctness: the attendee filter handles bad input silently.**
     - Where: `src/App.tsx` line 20: `Number(attendees) || 0`. `filter.ts` has no validation.
     - What goes wrong: an empty, "0", negative, fractional or "1e3" value is accepted. Empty or 0 means "all rooms match". The empty-state message prints `attendees || 0`. `min="1"` on the input is only a browser hint.
     - Impact: minor wrong results or misleading text; no crash.
     - Verify: type -5, 2.5 or 1e3 in Attendees.
     - Confidence: confirmed from code; behaviour not run in a browser.

  5. **Dependency: known vulnerabilities in the dev toolchain (`npm audit`).**
     - Where: `package.json` / `package-lock.json`: vite 5.4.21 → esbuild 0.21.5 (moderate; esbuild <=0.24.2 lets any website send requests to the dev server and read the response), and vitest 3.2.4 → tinypool (critical, prototype pollution to RCE) and @vitest/mocker (moderate).
     - Impact: these are dev-only dependencies, so no production exposure. The esbuild issue matters only while `npm run dev` is running on a machine that browses other sites. The vitest issues matter only if untrusted tests or mocks are run.
     - Verify: run `npm audit`, or `npm audit --omit=dev` (expect 0, which I did not run).
     - Note: `npm audit fix --force` would jump to vite 8 (breaking). AGENTS.md forbids dependency changes without human review, so do not let an agent run it.
     - Confidence: confirmed (audit output seen); real-world exploitability is a hypothesis.

  6. **Dependency: version pinning and a mismatch with the Node requirement.**
     - Where: `package.json`. vitest is pinned exactly to "3.2.4" while everything else uses caret ranges, so audit's suggested fix (3.2.7) is "outside the stated range". There is no `engines` field, but AGENTS.md says "Node 18 or newer". vite 5 supports Node 18+, but a lockfile refresh could pull newer minors.
     - Impact: friction when patching; the Node requirement is not enforced.
     - Verify: `node -v`; `npm ls vitest vite`.
     - Confidence: confirmed from files; the Node-version impact is a hypothesis.

  7. **Maintainability: rule duplication and an unvalidated catalog.**
     - Where: `src/booking.ts` `canBook` takes an inline object type instead of the exported `Interval`. `Room.equipment` is `string[]`, while `EQUIPMENT` is a separate untyped `string[]`. The magic numbers 120 and 1440 are inline. `rooms.ts` has no check for overlapping or invalid `bookings`.
     - What goes wrong: a typo such as 'projecter' in a room compiles fine and silently never matches. Changing the 120-minute cap means editing code and about 5 tests by hand.
     - Verify: add a bad equipment string in `ROOMS`; `tsc` still passes.
     - Confidence: confirmed from code.

  8. **Maintainability / test gap: no tests for `src/time.ts`, `src/App.tsx` or the real `ROOMS`.**
     - Where: missing: a test for `readTimes`, `toMinutes` and `fmt`, and a UI test. All three suites use their own fixed catalogs, so the shipped `ROOMS` data (including the four-room count, and that D-012 is blocked) is never exercised. There is also no `@testing-library` or jsdom in the dev dependencies.
     - Impact: regressions in the form helpers, `endOfDay` handling and "selected room always one of the matches" (F4/F5 in the `App.tsx` comment) would pass the 41 tests.
     - Verify: `npx vitest run --coverage` (not run; needs a coverage package, which would be a dependency change). A cheaper check is `grep -l "time'" src/*.test.ts`, which returns nothing.
     - Confidence: confirmed.

  9. **Maintainability: there is no lint or format config and no CI.**
     - Where: missing: ESLint config, a CI workflow, and any `lint` or `typecheck` script. `npm test` runs only vitest, so `tsc` runs only through `npm run build`. The project directory is not a git repository (`git` not available here), so there is no history or pre-commit hook.
     - Impact: AGENTS.md's "run vitest and tsc before done" is a manual rule that nothing enforces.
     - Verify: `ls -a` and check `package.json` scripts (I did).
     - Confidence: confirmed. The parent folder has a `.gitignore` covering node_modules, dist and .env, but I did not inspect the parent's other files.

  10. **Security: low overall, but there are gaps.**
      - Where: missing: a Content-Security-Policy in `index.html`; `src/main.tsx` line 6 uses `getElementById('root')!`, a non-null assertion. React escapes all rendered text, and there is no `dangerouslySetInnerHTML`, network call or secret in the files I read. The only user text rendered is the numeric `attendees` string.
      - Impact: minimal. Without a CSP, a future XSS or third-party script would have no second layer of defence. The `!` assertion would give an unhelpful crash if the root element is renamed.
      - Verify: `grep -rn "dangerouslySetInnerHTML\|fetch(\|innerHTML" src` (I read the files; I did not run this exact grep). I did not check `dist/` contents or `src/index.css`.
      - Confidence: confirmed for the absence of risky patterns in the files I read; hypothesis for the future-risk part.

  11. **Agent operations: AGENTS.md says to read the files, but nothing enforces its rules, and some wording is loose or stale.**
      - Where: `AGENTS.md` / `README.md`.
        - The README title says "SIS #04" and AGENTS.md lives under "sis-05", so the two disagree on identity.
        - AGENTS.md says "Read this file before you change anything" but it is not auto-loaded (the task brief says so); no `CLAUDE.md` pointer exists to load it.
        - "Never run destructive commands" and "do not merge or push" are only prose. There is no sandbox, permission config or hook, and the folder is not a git repo, so the push/merge rule cannot even be checked.
        - AGENTS.md lists safe commands but not `npm audit`, so an agent may be tempted to "fix" the audit findings with `npm audit fix`, which conflicts with its own dependency rule.
      - Impact: an agent that skips the read, or follows its general habits, could change dependencies or delete files with nothing to stop it.
      - Verify: `ls -a` the project and parent for `CLAUDE.md` or `.claude/` (none seen in `project/`; the parent also lists `AI_USAGE.md`, `report.md` and `submission.yml`, which I did not read).
      - Confidence: confirmed for the file facts; the behavioural impact is a hypothesis.

  12. **Agent operations: the test rule can be gamed.**
      - Where: AGENTS.md "Test expectations" and `src/booking.test.ts`. The suite includes tests named `BUG-A`, `BUG-B`, `PAST` and `REPEAT`, which look like regression markers. Some are near-duplicates (`REPEAT AC5` and `AC5`, `BUG-B` and `T14`), and `X2`'s `now: -2` assumption makes it pass either way. The rule "all tests must pass" is not checked by any test-count or coverage gate.
      - What goes wrong: an agent could remove or edit a weak or duplicate test without a visible effect on pass/fail. "Never delete, skip or weaken" is only a rule on paper.
      - Impact: silent loss of coverage.
      - Verify: record the 41-test count now and compare it after any agent change. Run `npx vitest run --reporter=verbose` and diff the test names.
      - Confidence: hypothesis; the near-duplicates are confirmed by reading.

  One more thing to know: `dist/` already exists in the project (contents: `assets`, `index.html`). It is gitignored in the parent but may be stale, so don't treat it as evidence that the build is current.
```

### 5.2 The findings, investigated

At least **five**, across at least **three** categories: `correctness`, `maintainability`, `security`,
`dependency`, `agent operations`. **Label:** `confirmed`, `plausible` or `unsupported`.

| # | Finding (short) | Category | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | (AI 4) the attendees filter accepts bad input silently | correctness | `src/App.tsx:20`; test `R1` with "abc", "", "0", "-3", "2.5" | confirmed | `Number("abc") \|\| 0` is 0, so every room matched; the R1 tests failed before the fix (`evidence/R1-fails-before.txt`) |
| 2 | (AI 5) known vulnerabilities in the dev toolchain | dependency | ran `npm audit` and `npm audit --omit=dev` | confirmed | 5 vulnerabilities (2 moderate, 1 high, 2 critical) in vitest/vite/esbuild; 0 in runtime dependencies (`evidence/npm-audit.txt`) |
| 3 | (AI 8) no tests for `src/time.ts` | maintainability | listed `src/*.test.ts` and searched them for `./time` | confirmed | no test file imports `./time`; `readTimes`, `toMinutes`, `fmt` are untested |
| 4 | (AI 9) no lint and no CI | agent operations | `npm run lint`; looked for `.github/workflows/` | confirmed | `Missing script: "lint"`; no workflow folder in the repository |
| 5 | (AI 1) NaN or malformed times give a misleading verdict | correctness | read `src/time.ts` `toMinutes`/`readTimes` and the inputs in `App.tsx` | plausible | the code would pass NaN on, but the inputs are `<input type="time">`, which only sends valid `HH:MM` or empty; I could not produce a malformed value from the page |
| 6 | (AI 10) no Content-Security-Policy in `index.html` | security | read `index.html`; searched `src/` for `innerHTML` and `dangerouslySetInnerHTML` | plausible | there is no CSP, but no rendered text is HTML and no third-party script is loaded, so no attack path was shown |
| 7 | (AI 9, AI 11) "the project directory is not a git repository, so the push/merge rule cannot be checked" | agent operations | `git -C sis-05/project rev-parse --show-toplevel` and `git log --oneline -3` | unsupported | `project/` is inside the se-practice repository; it has history from the baseline commit adb0253 on, and the merge rule is enforced by the pull-request flow |
| 8 | (my own) the shared `ROOMS` catalog is mutable | correctness | `src/rooms.ts:17`; test `R2` pushing into `ROOMS[0].bookings` | confirmed | before the fix the push succeeded and nothing was frozen (`evidence/R2-fails-before.txt`) |

---

## 6. Task 5 — risk register

### 6.1 The register

At least five risks, at least two `confirmed`. **Component:** a path in `project/`, or
`missing: <check>`. **Score = L × I.**

| ID | Category | Cause → event → consequence | Component | Evidence | Status | L | I | Score | Mitigation | Owner | Verification plan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | correctness | the attendees text is coerced with `Number(x) \|\| 0` → "abc", "0" or "-3" make every room match with no message → a student picks a room too small for the group | `src/App.tsx` | `App.tsx:20`; R1 tests failed before the fix | confirmed | 3 | 2 | 6 | `parseAttendees` (whole number 1–500) and an error instead of the list | me (student) | R1 tests pass; typing 0 / -3 / 600 on the page shows the message |
| R2 | correctness | `ROOMS` is a plain shared array → any module or agent change pushes a booking or flips `blocked` at runtime → every later check silently uses changed data | `src/rooms.ts` | `rooms.ts:17` no freeze; the R2 push succeeded before the fix | confirmed | 2 | 2 | 4 | freeze the array, rooms, bookings and equipment lists | me (student) | R2 tests pass |
| R3 | dependency | vitest/vite/esbuild versions with published advisories → a malicious page could query the dev server, or untrusted tests run code → a developer machine is exposed while developing | `package-lock.json` | `npm audit`: 5 (2 moderate, 1 high, 2 critical); `--omit=dev`: 0 | confirmed | 2 | 2 | 4 | a reviewed upgrade of vitest (3.2.7+) and vite, as one dependency change | me (student) | `npm audit` shows 0 after the upgrade, the suite still passes |
| R4 | agent operations | no CI and no lint → an agent's change is never re-checked on push → a red suite can reach a pull request unnoticed | missing: CI workflow and linter | no `.github/workflows/`; `npm run lint` missing | confirmed | 2 | 2 | 4 | a CI workflow running `npx vitest run`, `npx tsc --noEmit` and `npm run build` | me (student) | a green workflow run on the PR |
| R5 | maintainability | the form helpers in `time.ts` have no tests → a change to `readTimes` or `toMinutes` breaks the page while all tests stay green | `src/time.ts` | no test file imports `./time` | confirmed | 2 | 1 | 2 | unit tests for `readTimes`, `toMinutes`, `fmt` | me (student) | the new tests fail if `readTimes` changes |
| R6 | correctness | malformed time text reaches `canBook` as NaN → a misleading message or a silent Unavailable | `src/time.ts` | `toMinutes` does no validation; not reproducible from `<input type="time">` | plausible | 1 | 2 | 2 | validate `HH:MM` in `readTimes` | me (student) | a test with "xx" as now |

### 6.2 The top two for action

Two confirmed risks, highest score first, each with the evidence that justifies its score.

1. **R1**: 3 × 2 = 6. Any non-number, 0 or a negative value in the field triggers it, and the field is free text the student types every time (likelihood 3). The cost is a wrong room list, not lost data (impact 2). Shown by the R1 tests failing before the fix.
2. **R2**: 2 × 2 = 4. Today no code writes to `ROOMS`, but any future change or agent that "books" a room would (likelihood 2). Every later check would then use changed data (impact 2). Shown by the R2 push succeeding before the fix. R3 and R4 also score 4 and are not higher.

---

## 7. Task 6 — agent-readiness audit

### 7.1 The rows

`yes` or `no`, and the evidence (README §10).

| Row | What | yes / no | Evidence |
| --- | --- | --- | --- |
| 1a | Tests, one command | yes | `npx vitest run` (= `npm test`): 41 tests at the baseline |
| 1b | Lint or type check | yes | type check: `npx tsc --noEmit` with `tsconfig.json` (`strict`); no linter |
| 1c | Build or run from a clean copy | yes | the project was copied without `node_modules`; `npm install` then `npm run build` passed |
| 1d | Pinned dependencies | yes | `package-lock.json` committed |
| 2a | README accurate | yes | `project/README.md`: `npm install`, `npm run dev`, `npx vitest run` all worked as written (its title still says SIS #04) |
| 2b | Reproducible setup | yes | the clean copy above was set up from the README's commands alone |
| 2c | `AGENTS.md` with safe commands and forbidden actions | yes | `project/AGENTS.md`, sections Safe commands and Forbidden actions |
| 3a | CI | no | no `.github/workflows/` in the repository |
| 3b | Logging an agent can read | no | the app logs nothing; errors only appear as text on the page |
| 3c | Security safeguards | no | input validation for attendees now exists (R1), but there is no secret scanning and no dependency audit in a pipeline |
| 3d | Review gate before merge | yes | `AGENTS.md`: "a human reviews and approves every pull request before merge"; the course flow keeps every PR open for review |

### 7.2 The level and the missing evidence

**Level:** 2

**Missing evidence for the next level:**

<!-- Name the rows and what would have to exist. -->
- Level 1 4 of 4 and Level 2 3 of 3 are reached; Level 3 has 1 of 4 (25%), below the 80% rule.
- 3a: a CI workflow that runs `npx vitest run`, `npx tsc --noEmit` and `npm run build` on every push.
- 3b: error output an agent can read, for example a console error when the page gets invalid input.
- 3c: secret scanning and `npm audit` in that CI workflow, failing on new advisories.

---

## 8. Task 7 — two mitigations and verification

### 8.1 The first mitigation

**Risk:** R1

**What I changed, and what I rejected from the assistant's proposal:** I took the Plan subagent's `parseAttendees` (whole number 1–500) and its App.tsx change: invalid text never reaches `filterRooms`, and an error replaces the room list. I rejected its placing of the tests in a file of their own named after the function? No: I kept `src/parseAttendees.test.ts`, but added a `501` case for the upper bound, and I rejected leaving leading zeros and spaces unremarked: they are accepted, noted in §8.4. Commits ada04f2 (test) and fa9d3de (fix).

The test that fails before the fix (or why a test is not feasible):

```text
RUN  v3.2.4 .../se-practice/sis-05/project

 ❯ src/parseAttendees.test.ts (8 tests | 8 failed) 13ms
   × R1: "abc" is rejected 7ms
     → parseAttendees is not a function
   × R1: empty text is rejected 1ms
     → parseAttendees is not a function
   × R1: "0" is rejected (below 1) 1ms
     → parseAttendees is not a function
   × R1: "-3" is rejected (negative) 0ms
     → parseAttendees is not a function
   × R1: "2.5" is rejected (not a whole number) 1ms
     → parseAttendees is not a function
   × R1: "501" is rejected (above 500) 0ms
     → parseAttendees is not a function
   × R1: "1" is accepted (lower bound) 0ms
     → parseAttendees is not a function
   × R1: "12" is accepted 2ms
     → parseAttendees is not a function

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 8 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/parseAttendees.test.ts > R1: "abc" is rejected
TypeError: parseAttendees is not a function
 ❯ rejected src/parseAttendees.test.ts:7:18
      5| // instead of being coerced to 0, which made every room match.
      6| const rejected = (text: string) => {
      7|   const result = parseAttendees(text);
       |                  ^
      8|   expect(result.ok).toBe(false);
      9|   if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
 ❯ src/parseAttendees.test.ts:12:37

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/8]⎯

 FAIL  src/parseAttendees.test.ts > R1: empty text is rejected
TypeError: parseAttendees is not a function
 ❯ rejected src/parseAttendees.test.ts:7:18
      5| // instead of being coerced to 0, which made every room match.
      6| const rejected = (text: string) => {
      7|   const result = parseAttendees(text);
       |                  ^
      8|   expect(result.ok).toBe(false);
      9|   if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
 ❯ src/parseAttendees.test.ts:13:42

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/8]⎯

 FAIL  src/parseAttendees.test.ts > R1: "0" is rejected (below 1)
TypeError: parseAttendees is not a function
 ❯ rejected src/parseAttendees.test.ts:7:18
      5| // instead of being coerced to 0, which made every room match.
      6| const rejected = (text: string) => {
      7|   const result = parseAttendees(text);
       |                  ^
      8|   expect(result.ok).toBe(false);
      9|   if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
 ❯ src/parseAttendees.test.ts:14:45

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/8]⎯

 FAIL  src/parseAttendees.test.ts > R1: "-3" is rejected (negative)
TypeError: parseAttendees is not a function
 ❯ rejected src/parseAttendees.test.ts:7:18
      5| // instead of being coerced to 0, which made every room match.
      6| const rejected = (text: string) => {
      7|   const result = parseAttendees(text);
       |                  ^
      8|   expect(result.ok).toBe(false);
      9|   if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
 ❯ src/parseAttendees.test.ts:15:47

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/8]⎯

 FAIL  src/parseAttendees.test.ts > R1: "2.5" is rejected (not a whole number)
TypeError: parseAttendees is not a function
 ❯ rejected src/parseAttendees.test.ts:7:18
      5| // instead of being coerced to 0, which made every room match.
      6| const rejected = (text: string) => {
      7|   const result = parseAttendees(text);
       |                  ^
      8|   expect(result.ok).toBe(false);
      9|   if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
 ❯ src/parseAttendees.test.ts:16:58

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/8]⎯

 FAIL  src/parseAttendees.test.ts > R1: "501" is rejected (above 500)
TypeError: parseAttendees is not a function
 ❯ rejected src/parseAttendees.test.ts:7:18
      5| // instead of being coerced to 0, which made every room match.
      6| const rejected = (text: string) => {
      7|   const result = parseAttendees(text);
       |                  ^
      8|   expect(result.ok).toBe(false);
      9|   if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
 ❯ src/parseAttendees.test.ts:17:49

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/8]⎯

 FAIL  src/parseAttendees.test.ts > R1: "1" is accepted (lower bound)
TypeError: parseAttendees is not a function
 ❯ src/parseAttendees.test.ts:19:10
     17| test('R1: "501" is rejected (above 500)', () => rejected('501'));
     18| test('R1: "1" is accepted (lower bound)', () => {
     19|   expect(parseAttendees('1')).toEqual({ ok: true, attendees: 1 });
       |          ^
     20| });
     21| test('R1: "12" is accepted', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/8]⎯

 FAIL  src/parseAttendees.test.ts > R1: "12" is accepted
TypeError: parseAttendees is not a function
 ❯ src/parseAttendees.test.ts:22:10
     20| });
     21| test('R1: "12" is accepted', () => {
     22|   expect(parseAttendees('12')).toEqual({ ok: true, attendees: 12 });
       |          ^
     23| });
     24| 

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/8]⎯


 Test Files  1 failed | 3 passed (4)
      Tests  8 failed | 41 passed (49)
   Start at  20:23:23
   Duration  909ms (transform 133ms, setup 0ms, collect 236ms, tests 32ms, environment 1ms, prepare 1.46s)
```

The diff (`git diff`):

```text
diff --git a/sis-05/project/src/App.tsx b/sis-05/project/src/App.tsx
index a3ff5bd..248cab9 100644
--- a/sis-05/project/src/App.tsx
+++ b/sis-05/project/src/App.tsx
@@ -1,6 +1,6 @@
 import { useState } from 'react';
 import { ROOMS, EQUIPMENT } from './rooms';
-import { filterRooms } from './filter';
+import { filterRooms, parseAttendees } from './filter';
 import { checkRoom } from './booking';
 import { fmt, readTimes } from './time';
 
@@ -17,7 +17,9 @@ export default function App() {
   const [endOfDay, setEndOfDay] = useState(false);
   const [checked, setChecked] = useState(false);
 
-  const matches = filterRooms(ROOMS, { attendees: Number(attendees) || 0, equipment });
+  // R1: invalid attendees text never reaches filterRooms; the page shows the error instead of rooms.
+  const parsed = parseAttendees(attendees);
+  const matches = parsed.ok ? filterRooms(ROOMS, { attendees: parsed.attendees, equipment }) : [];
   // The selected room is always one of the matches, so a filter can never leave a stale room (F4, F5).
   const room = matches.find(r => r.id === roomId) ?? matches[0];
 
@@ -45,7 +47,9 @@ export default function App() {
         </div>
       </fieldset>
 
-      {matches.length === 0 ? (
+      {!parsed.ok ? (
+        <p className="error" role="alert">{parsed.error}</p>
+      ) : matches.length === 0 ? (
         <p className="empty" role="status">
           No room fits {attendees || 0} attendees{equipment.length ? ` with ${equipment.join(' + ')}` : ''}. Lower the number of attendees or remove an equipment item.
         </p>
diff --git a/sis-05/project/src/filter.ts b/sis-05/project/src/filter.ts
index 5496ab4..ee8ffa8 100644
--- a/sis-05/project/src/filter.ts
+++ b/sis-05/project/src/filter.ts
@@ -8,3 +8,16 @@ export function filterRooms(rooms: Room[], criteria: { attendees: number; equipm
     room.capacity >= criteria.attendees &&
     criteria.equipment.every(item => room.equipment.includes(item)));
 }
+
+// R1: the attendees text must be a whole number from 1 to 500. Anything else is rejected with a message
+// instead of being coerced to 0 (which would make every room match). Pure.
+export const MAX_ATTENDEES = 500;
+
+export function parseAttendees(text: string): { ok: true; attendees: number } | { ok: false; error: string } {
+  const trimmed = text.trim();
+  const value = /^\d+$/.test(trimmed) ? Number(trimmed) : NaN;
+  if (!Number.isInteger(value) || value < 1 || value > MAX_ATTENDEES) {
+    return { ok: false, error: `Enter a whole number of attendees from 1 to ${MAX_ATTENDEES}.` };
+  }
+  return { ok: true, attendees: value };
+}
```

### 8.2 The second mitigation

**Risk:** R2

**What I changed, and what I rejected from the assistant's proposal:** my own finding, so no assistant patch. `ROOMS` is now built through `freezeCatalog`, which freezes the array, each room, its bookings and its equipment. I rejected changing the `Room` type to `readonly` fields: that would ripple into `filterRooms`, `checkRoom` and every test catalog, more than this risk needs. Commits 2797a3b (test) and 63c7e98 (fix).

The test that fails before the fix (or why a test is not feasible):

```text
RUN  v3.2.4 .../se-practice/sis-05/project

 ❯ src/rooms.test.ts (2 tests | 2 failed) 19ms
   × R2: the ROOMS array, every room and every bookings list are frozen 14ms
     → expected false to be true // Object.is equality
   × R2: pushing a booking into the catalog throws and leaves it unchanged 4ms
     → expected [Function] to throw an error

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/rooms.test.ts > R2: the ROOMS array, every room and every bookings list are frozen
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ src/rooms.test.ts:7:34
      5| // change) may push a booking into it or flip a room's blocked flag at…
      6| test('R2: the ROOMS array, every room and every bookings list are froz…
      7|   expect(Object.isFrozen(ROOMS)).toBe(true);
       |                                  ^
      8|   for (const room of ROOMS) {
      9|     expect(Object.isFrozen(room)).toBe(true);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  src/rooms.test.ts > R2: pushing a booking into the catalog throws and leaves it unchanged
AssertionError: expected [Function] to throw an error
 ❯ src/rooms.test.ts:16:101
     14| test('R2: pushing a booking into the catalog throws and leaves it unch…
     15|   const before = JSON.stringify(ROOMS);
     16|   expect(() => (ROOMS[0].bookings as { start: number; end: number }[])…
       |                                                                                                     ^
     17|   expect(JSON.stringify(ROOMS)).toBe(before);
     18| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 4 passed (5)
      Tests  2 failed | 49 passed (51)
   Start at  20:23:48
   Duration  943ms (transform 148ms, setup 0ms, collect 288ms, tests 50ms, environment 1ms, prepare 1.84s)
```

The diff (`git diff`):

```text
diff --git a/sis-05/project/src/rooms.ts b/sis-05/project/src/rooms.ts
index a3f7e4a..cfdff26 100644
--- a/sis-05/project/src/rooms.ts
+++ b/sis-05/project/src/rooms.ts
@@ -14,9 +14,20 @@ export type Room = {
 
 export const EQUIPMENT = ['projector', 'whiteboard', 'computers', 'video-call'];
 
-export const ROOMS: Room[] = [
+// R2: the catalog is shared by every module, so it is frozen (array, rooms and bookings lists):
+// a push or an assignment throws in strict mode instead of silently changing the data.
+const freezeCatalog = (rooms: Room[]): Room[] => {
+  for (const room of rooms) {
+    Object.freeze(room.bookings);
+    Object.freeze(room.equipment);
+    Object.freeze(room);
+  }
+  return Object.freeze(rooms) as Room[];
+};
+
+export const ROOMS: Room[] = freezeCatalog([
   { id: 'a101', name: 'Room A-101', capacity: 12, equipment: ['projector', 'whiteboard'], blocked: false, bookings: [{ start: 600, end: 660 }] },
   { id: 'b204', name: 'Room B-204', capacity: 30, equipment: ['projector', 'whiteboard', 'video-call'], blocked: false, bookings: [] },
   { id: 'c310', name: 'Lab C-310', capacity: 20, equipment: ['computers', 'projector'], blocked: false, bookings: [{ start: 660, end: 780 }] },
   { id: 'd012', name: 'Seminar D-012', capacity: 8, equipment: ['whiteboard'], blocked: true, bookings: [] },
-];
+]);
```

### 8.3 The final checks

The real output of the final test run (and any other check you ran). The baseline was 41/41 (§2.3); the final suite keeps all 41 and adds 8 R1 and 2 R2 tests:

```text
$ npx vitest run

 RUN  v3.2.4 .../se-practice/sis-05/project

 ✓ src/filter.test.ts (9 tests) 7ms
 ✓ src/parseAttendees.test.ts (8 tests) 7ms
 ✓ src/rooms.test.ts (2 tests) 5ms
 ✓ src/booking.test.ts (22 tests) 9ms
 ✓ src/catalog.test.ts (10 tests) 9ms

 Test Files  5 passed (5)
      Tests  51 passed (51)
   Start at  20:24:24
   Duration  993ms (transform 263ms, setup 0ms, collect 456ms, tests 36ms, environment 1ms, prepare 1.82s)

$ npx tsc --noEmit   (no output, exit code 0)
$ npm run build
dist/index.html                   0.43 kB │ gzip:  0.29 kB
dist/assets/index-CfYftzI4.css    1.25 kB │ gzip:  0.51 kB
dist/assets/index-B4T-s2AB.js   146.83 kB │ gzip: 47.49 kB
✓ built in 601ms
```

Tests and checks I did not run, and why:

<!-- Write below this line. "None" only if it is true. -->
- No rendered UI test of `App.tsx` (no jsdom or testing-library; adding them is a dependency change that `AGENTS.md` requires review for). The R1 message was checked by hand on the page instead: 0, -3 and 600 show "Enter a whole number of attendees from 1 to 500.", 12 shows "3 of 4 rooms match."
- `npm audit` was not re-run after the mitigations; no dependency changed, so R3 is unchanged.
- No CI run (there is none, R4) and no lint (no linter).

### 8.4 Updated scores and what remains

| ID | L before | I before | Score before | L after | I after | Score after | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 3 | 2 | 6 | 1 | 2 | 2 | 8 R1 tests pass; the page shows the message for 0, -3, 600; invalid text can no longer reach `filterRooms` |
| R2 | 2 | 2 | 4 | 1 | 2 | 2 | 2 R2 tests pass: the catalog is frozen and a push throws; a new catalog built without `freezeCatalog` would still be mutable |

**Remaining limitations and trade-offs:**

<!-- Write below this line -->
`parseAttendees` accepts leading zeros and spaces ("007" is 7), and 500 is an arbitrary upper limit. The freeze is shallow per level and only covers the shipped `ROOMS`; the test catalogs are not frozen, on purpose, so the AC5 tests can still check that nothing is changed. R3 (dev-dependency advisories, 4) and R4 (no CI, 4) stay open because each needs a reviewed dependency or workflow change.

---

## 9. Tasks 8–9 — background-agent safeguards and the release decision

### 9.1 A hypothetical background-agent task

| Safeguard | For this project |
| --- | --- |
| The task | add unit tests for `src/time.ts` (`readTimes`, `toMinutes`, `fmt`) to close R5, without changing any rule |
| Isolation (branch or worktree) | its own branch `agent/time-tests` cut from `sis-05`, in a separate git worktree; never `main` |
| Allowed files | only the new `sis-05/project/src/time.test.ts`; reading any file in `project/` is fine; `time.ts` itself only with written approval |
| Commands | `npx vitest run`, `npx tsc --noEmit`, `npm run build`; no `npm install`, `npm update` or `npm audit fix` |
| Time limit | 30 minutes of run time; if not done by then, it stops and reports what it has |
| Prohibited operations | editing `package.json`/`package-lock.json`, deleting or weakening any test, pushing to `main`, force-push, deploying, adding secrets or `.env` |
| Required artifacts | a change summary, the full `git diff`, the `npx vitest run` log with the count (51 + its new tests), the build result, and a note on R5's score |
| Human approval, failure and rollback | I read the diff and re-run the suite before merging; if a test fails or a rule file changed, the branch is rejected and deleted (`git branch -D agent/time-tests`), nothing reaches `sis-05` |

### 9.2 Release decision

**Decision:** CONDITIONAL

<!-- Keep one word above. GO is not allowed while any confirmed risk still scores 6 or more.
     Then 80-150 words: the test evidence, the register, the readiness level. Name at least two
     risk IDs. -->

<!-- Write your justification below this line -->
CONDITIONAL. The two top risks are mitigated with tests that failed first: R1, the unvalidated attendees field, is down from 6 to 2, and R2, the mutable catalog, from 4 to 2. All 51 tests pass, `tsc` and the build are clean, and no confirmed risk scores 6 or more, so GO would be allowed. I still choose CONDITIONAL because R3 (dev-dependency advisories) and R4 (no CI) remain at 4. The readiness level is 2: nothing re-runs the checks on push, and an agent's change would only be checked by hand. The conditions are a reviewed vitest/vite upgrade for R3 and a CI workflow for R4, owned by me, before the project is shared beyond this course.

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
*Draft written by the Claude Code agent from what happened in this session. The brief asks for the student's own words, so the student must rewrite it.*

The main work ran in Claude Code on claude-opus-5-5. Three read-only claude-sonnet-5-5 subagents acted as the assistant: one did the risk review, one checked AGENTS.md, and one proposed the R1 patch. Each was given the project path and told to read AGENTS.md, the README, package.json and src/ itself, because I could not rely on the file loading automatically. The most useful suggestion was the reviewer's point about the attendees field. `Number(attendees) || 0` turned "abc" into 0, every room matched, and the eight R1 tests failed before the fix. That became the top risk. A weak claim was that the push and merge rule could not be checked because the folder was not a git repository. That was unsupported: `git log` shows the project's history from the baseline commit. The NaN-time risk stayed plausible, because the page's time inputs never send malformed text. I checked each finding by opening the cited line or running a command, and I added R2 myself after I noticed that nothing protects the shared catalog. The tests changed my decisions in two places. The R2 push succeeding before the fix moved the risk from an assumption to confirmed. Keeping the 41 baseline tests green ruled out making `Room` readonly, which would have touched every test catalog. AGENTS.md helped in a small but real way. The AGENTS.md check found two missing architecture lines and the `npm audit fix` gap. The mitigation proposal kept to `filter.ts` and `App.tsx` and added no dependency. Next I would add a CI workflow so that the commands in AGENTS.md run on every push instead of by hand.

---

## 11. AI evidence appendix

At least **three** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | Claude Code (desktop app), read-only Explore subagent, 2026-12-06 |
| Exact model | claude-sonnet-5-5 |
| Prompt (summary) | the risk review of §5.1: read AGENTS.md and the project, modify nothing, propose risks in five categories with file, impact, how to verify and confidence, never claim an unrun result |
| Output I used | items 1, 4, 5, 8, 9 and 11 of its answer, which became findings 1–7 and register rows R1, R3, R4, R5, R6 |
| Problems I found in it | it called the project folder "not a git repository" (unsupported); its NaN-time risk could not be reproduced from the page (plausible); it did not notice the mutable catalog |
| Changes I made | I re-labelled each claim from my own check rather than its confidence, added R2 myself, and scored the register from the evidence |
| How I verified it | the R1 and R2 tests that failed before the fixes; `npm audit`; `git log` for the git claim; `npm run lint` for the lint claim |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | Claude Code, read-only Plan subagent, 2026-12-06 |
| Exact model | claude-sonnet-5-5 |
| Prompt (summary) | a minimal patch for confirmed risk R1: a pure `parseAttendees` in filter.ts accepting a whole number 1–500, the App.tsx change, and R1 tests; no new dependencies; keep filterRooms and every test |
| Output I used | its `parseAttendees` function, the App.tsx diff (error paragraph instead of the room list) and its seven R1 tests |
| Problems I found in it | it did not run the tests (it said so); no upper-bound test; leading zeros and spaces are silently accepted |
| Changes I made | I added a `501` test, ran the tests before the fix (8 failed) and after (49/49), and noted the leading-zero behaviour in §8.4 |
| How I verified it | `evidence/R1-fails-before.txt`, then 49/49 and `npx tsc --noEmit` clean; on the page, 0, -3 and 600 show the message |

### 11.3 Exchange 3

| | |
| --- | --- |
| Tool and date | Claude Code, read-only Explore subagent, 2026-12-06 |
| Exact model | claude-sonnet-5-5 |
| Prompt (summary) | check AGENTS.md: does every command exist in package.json, does the Architecture section match the files, what is missing for a coding agent about setup, tests and the four forbidden actions |
| Output I used | the missing `src/main.tsx` line, the note that blocked rooms stay listed, and forbidding `npm update` / `npm audit fix` |
| Problems I found in it | some suggestions went beyond the scope: `engines` in package.json (a dependency-file change), rules about the report files, and long lists of extra destructive commands |
| Changes I made | applied three one-line corrections (commit dd23496, `evidence/agents-corrections.diff`) and rejected the rest as out of scope |
| How I verified it | re-ran the checker's P3–P5 (PASS) and confirmed each command it lists exists: `npx vitest run`, `npx tsc --noEmit`, `npm run build`, `npm run dev` |

### 11.4 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | the checker was run in a clean checkout of the branch (without the local `node_modules/`); the numbers are in `submission.yml` |
