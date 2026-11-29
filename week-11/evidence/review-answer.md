READ-ONLY REVIEW of week-11/app (diff evidence/review-diff.diff). Nothing was edited. I ran `npm test` (97/97 pass: booking 33, explain 63, App 1). I also probed explain.ts through an in-memory esbuild transform and wrote no files.

Verdict: no blocking defects. F1, F3, F4 and F5 hold up, and the AGENTS.md safety rules are respected. The weak point is F2 output validation, which is heuristic. It only bites with a real adapter, which is optional and ungraded.

## Checked and OK (confirmed)
- **F1 / AC1-AC5:** `canBook` now returns `availabilityReason(request) === 'available'`. The check order and the half-open overlap test `start < b.end && end > b.start` are identical to the old code, so touching endpoints are still allowed. `availabilityReason` is pure and never mutates `bookings`. `checkRequest` keeps the same error text and returns `result: null` with every error. `formToRequest` is a straight extraction.
- **Safety:** grep of `src/` finds no key, no `VITE_*` variable, no `fetch(` call and no provider SDK or URL. No new dependency, backend or `.env` was added. `explain.test.ts` also contains a regex guard for these.
- **F3:** the input is validated in `validateExplanationInput`. It checks label length 1-60 after trim, control characters, the `HH:MM` regex including `24:00`, a boolean `isAvailable`, a known reason code, and `isAvailable === (reasonCode === 'available')`. It copies only the known fields, and the adapter receives a frozen copy.
- **F4:** a timeout, a throw (sync or async), an `AdapterUnavailableError`, a missing adapter and invalid output all give a `fallback` result. The timer is cleared in `finally`, and a late rejection after the timeout is swallowed.
- **F5 / AC6:** the explanation sits in its own `<section class="explain">` with the label "Generated explanation (mock), not a booking decision" or "Fallback explanation ... not a booking decision". It has a dashed border, an italic label and `aria-live`. The CSS adds `overflow-wrap`, and the existing mobile column layout still applies.
- **Stale results:** `explainRun` is incremented in both `check()` and `explain()`. A slow explanation for an old check is dropped, and `checked` is captured at check time, so the explanation always matches the status line shown.

## Findings

### 1. Medium, confirmed. A short or common-substring room label breaks a correct explanation
- **File:** src/explain.ts, `validateExplanationOutput`. The line is `explanation.replace(new RegExp(escapeRegExp(input.roomLabel), 'gi'), ' the room ')`.
- **Evidence:** the label is removed globally, case-insensitively, and as a substring. It is not anchored to word boundaries. I ran `explainAvailability` with the mock adapter, an available result and 11:00-12:00:
  - Label "a" gives `fallback`, cause `invalid_output`.
  - Label "e" gives the same.
  - Labels "is", "un" and "Room A" are still `generated`.
  - With label "a", "available" is mangled into "the room v the room ilable", which defeats the wording check.
- **Impact:** the failure is safe but wrong. The user never gets the generated text, and the failure is mislabelled as a model problem. The UI's fixed ROOMS never trigger it, but the 1-60 character contract allows any label.
- **Verify:** run the probe above, or add a unit test with `roomLabel: 'a'` expecting `generated`.
- **Fix:** mask the label only as a whole token, for example by requiring non-word characters around it. Alternatively, check the wording on the raw text and mask only the times that appear inside the label.

### 2. Medium, confirmed with direct validator calls. The output check does not enforce "no invented details" or reason agreement (F2)
- **File:** src/explain.ts, `validateExplanationOutput`.
- **Evidence:** with `{isAvailable:false, reasonCode:'room_blocked'}`, all of these are accepted as `ok:true`:
  - "Room A-101 is unavailable because it overlaps a booking by Prof Smith." This gives the wrong reason and an invented person.
  - "Room A-101 is unavailable, blocked tomorrow for maintenance." This invents a date and a cause.
  - "Room A-101 is unavailable; booking cancelled." This is a decision-like claim, but `DECISION_CLAIM_RE` does not cover "cancel".
- **Cause:** the checks are limited to the time list, the available/unavailable polarity, the sentence count and the length. The `reasonCode` is never compared with the text, and names, dates and other booking facts are not checked.
- **Impact:** only a real model adapter can produce this. The mock cannot. The README contract says to name "no time the request does not contain" and agree with `isAvailable`, so the shipped checks meet the minimum. F2's "no invented booking details" is only partly enforced.
- **Verify:** call `validateExplanationOutput` with the strings above.
- **Fix, minimal:**
  - Require the text to contain the key phrase for its `reasonCode`, and reject the phrases of other reasons.
  - Widen `DECISION_CLAIM_RE` with `cancel\w*`, `approved`, `rebook` and similar words.
  - Consider an allow-list of the mock-style sentence templates.
  - Document that the validator is a heuristic.

### 3. Low, confirmed. Agreement checking is regex-based and brittle in both directions
- **File:** src/explain.ts, `NEGATIVE_RE`, `POSITIVE_RE` and `PLAIN_POSITIVE_RE`.
- **Evidence:** a curly apostrophe is rejected: "isn’t available from 11:00 to 12:00" gives "does not agree with the Unavailable result". A correct, available explanation such as "it does not overlap any booking" is also rejected, because `overlap\w*` counts as negative.
- **Impact:** these are false rejections that fall back safely. The converse hypothesis: some wordings such as "will be free later" could pass as unavailable. Note that "invalid" and "conflict" also count as negative.
- **Fix:** normalise `’` to `'` before matching, and treat negated forms ("no overlap", "does not overlap") as positive. Add tests for both.

### 4. Low, confirmed. App.test.tsx only smoke-tests static markup (F5/AC6 evidence is thin)
- **File:** src/App.test.tsx, 1 test with `renderToStaticMarkup`.
- **Evidence:** no test covers clicking Check then Explain. None covers the fallback label under "Simulate API failure", the stale-run guard (`explainRun`), or the disabled state after a failed validation. The race logic in App.tsx has no coverage.
- **Verify:** remove the `if (run !== explainRun.current) return;` line and `npm test` still passes.
- **Fix:** add a jsdom or @testing-library test, if the project agrees to add a package (AGENTS.md says ask first). Otherwise extract the run-guard into a pure helper and unit-test it.

### 5. Low, hypothesis. Minor UI and maintainability points
- **Timeout constant:** App.tsx defines `EXPLAIN_TIMEOUT_MS = 3000`, which duplicates `DEFAULT_TIMEOUT_MS` in explain.ts. Import the one constant.
- **Double-click on Explain:** `explaining` is set asynchronously, so a fast double-click can start two runs. The `explainRun` guard makes this harmless.
- **Input state:** after the user edits the form without re-checking, `checked` and the shown status still describe the last check. This is consistent but not flagged to the user. A "Result is for the last check" hint would help.
- **Test layout:** explain.test.ts has `import` statements mid-file, in the E1-E9 section. This is style only.
- **Rejected branch:** `kind:'rejected'` is practically unreachable from the UI, because the label is a constant. It is fine as a defence.

## Performance
Nothing notable. The explanation work is O(n) on strings of at most 280 characters. There is one timer per call, and it is cleared.

## Files
- <project>\se-practice\week-11\app\src\explain.ts (findings 1-3)
- ...\app\src\App.tsx and ...\app\src\App.test.tsx (findings 4-5)
- ...\app\src\booking.ts (reviewed, no issues)
