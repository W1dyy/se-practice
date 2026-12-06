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
