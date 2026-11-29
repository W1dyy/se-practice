The explanation feature works and the deterministic checker is still the only thing that decides availability. All 88 tests pass in 3 files, including all 25 original `src/booking.test.ts` tests, unchanged, plus 63 new ones. `npx tsc --noEmit` is clean. I did not open the page in a browser, because the brief only allowed `npx vitest run` and `npx tsc --noEmit`. A render test without a browser shows the page renders with the new controls, but nobody has clicked through it yet. AGENTS.md asks for that check, so please run `npm run dev` once and try it.

App folder: `<project>\se-practice\week-11\app`. I edited only files in its `src` folder, ran no git commands and installed nothing.

**Changed files (all in `app\src\`)**

1. **`booking.ts`**
   - New `availabilityReason(request)` returns one of the six codes. It uses the same rules in the same order as before: `invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`, otherwise `available`.
   - `canBook(request)` is now `availabilityReason(request) === 'available'`, so the two can never disagree.
   - New exports: `REASON_CODES`, `ReasonCode` and `BookingRequest`.
   - New `formToRequest(form, room)` turns the form into the numeric request; `checkRequest` now uses it. `checkRequest` returns exactly what it did before, and the R3 tests confirm that.
   - I removed a misleading comment in `canBook` ("keep the room's list current…"). It suggested the function changes the bookings; it never did.

2. **`explain.ts`** (new)
   - `explainAvailability(input, adapter, timeoutMs)`:
     - **Input check (F3):** rejects anything malformed, and the adapter is never called. `roomLabel` must be a string of 1–60 characters after trimming with no control characters. `start` and `end` must be `HH:MM` (`24:00` is allowed). `isAvailable` must be a boolean, `reasonCode` must be one of the six, and the two must agree. Only these five fields are copied, frozen, and passed to the adapter.
     - **Timeout (F4):** uses `setTimeout` plus `AbortController`, cleared afterwards. A late failure after the timeout is ignored.
     - **Output check (F2):** the explanation must be a non-empty string of at most 280 characters, at most two sentences, and must agree with `isAvailable`. It must name no time other than the request's start and end, and must not claim a booking was confirmed or reserved. The room label is removed before these checks, so text inside a label cannot pass or fail them.
     - **Result:** `{kind:'generated', explanation}`, `{kind:'fallback', explanation, cause}` or `{kind:'rejected', error}`. The cause is `timeout`, `error`, `unavailable` or `invalid_output`. The result never carries or changes `isAvailable`.
   - `fallbackExplanation` builds a fixed sentence from the reason code and the times, starting "Fallback explanation: …". It never includes the room label, and tests confirm every fallback passes the output check.
   - Also exported:
     - `mockAdapter`: builds the explanation from the structured input, with no network and no key.
     - `failingAdapter`: always fails.
     - `AdapterUnavailableError`: what an adapter throws when there is no key.
     - `SYSTEM_INSTRUCTION`: a placeholder string.
     - The validators and limit constants.

3. **`App.tsx`**
   - Adds an "Explain availability" button and a "Simulate API failure" checkbox that switches to `failingAdapter`.
   - The explanation always describes the last checked request, using `isAvailable` from `canBook` and the code from `availabilityReason`.
   - The button is disabled until a check gives a verdict, and a new check clears the old explanation.
   - **F5:** the explanation appears in its own section, apart from the Available/Unavailable line. It is labelled "Generated explanation (mock), not a booking decision", or "Fallback explanation (no generated explanation available), not a booking decision". Rejected input shows an error instead.

4. **`index.css`**: styles for the explanation section (dashed box, italic label, disabled button, long-text wrapping). The existing mobile layout still applies.

5. **`booking.test.ts`**: the original 25 tests are untouched. I added 7 tests for `availabilityReason`: each code, rule order, an exhaustive check that `canBook` matches `availabilityReason` across a grid of times, and that bookings are never changed.

6. **`explain.test.ts`** (new), covering:
   - **F3:** 15 kinds of malformed input, none of which reach the adapter.
   - **F2:** rejection of empty, too long, three-sentence, invented-time, contradicting and "booking confirmed" output, and that the room label is treated as data.
   - **Mock adapter:** gives a valid explanation for all six codes without calling `fetch`.
   - **F4:** fallback on error, a synchronous throw, timeout (the adapter is aborted), a late failure, a missing key or adapter, and invalid or injected output.
   - **Never changes `isAvailable`:** the input is not modified.
   - **No secrets:** a scan of the non-test files under `src/` finds no API keys, `VITE_…KEY/TOKEN/SECRET`, `import.meta.env`, provider SDK imports, provider URLs or `fetch(`.

7. **`App.test.tsx`** (new): renders the page without a browser and checks the button, the checkbox and the separate explanation section are present.

**Things to know**
- The page has two rooms ("Room A-101" and "Room B-204"), but AGENTS.md and the contract say one fictional room. I left them as they were; reducing it to one is a quick change.
- As before, editing the form after a check does not clear the status line. The explanation follows the same snapshot, so the two always match each other.
- The agreement check matches keywords, so it errs on the strict side: a correct but unusually worded model reply would get the fallback instead.
