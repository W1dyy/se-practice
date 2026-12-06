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
