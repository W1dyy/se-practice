Review of fix.diff (read-only, no files modified). The diff changes the too_long message in booking.ts, adds src/cases.test.ts (C1-C7) and updates one assertion in validation.test.ts. I ran nothing, so there is no test output, and line numbers refer to the post-change files. All paths are under <project>\se-practice\week-13\app\src\.

## 1. Security reviewer
No high or medium findings.

- **No new input risk (low / informational).** booking.ts:114 interpolates only `minutes`, a number from `end - start`, and `room.name`, a constant. Raw user text is never echoed; validation.ts only passes numbers and a boolean on. App.tsx:20 renders the message as `{result.message}` in JSX, which escapes it. App.test.tsx:41 already covers the plain-text case.
- **No secrets or permission changes.** The diff contains no config, dependency, network or fs changes.
- **Possible mismatch with the explanation checker (low).** explain.ts:100 matches too_long wording with `/\b(?:too long|longer than|120)\b/i`, and explain.ts:163 hard-codes "longer than the 120-minute maximum". The new message contains "too long" and "120", so it still matches. The `NEGATIVE_RE` at explain.ts:90 also matches "too long". Nothing in explain.ts consumes the checker's `message`, so there is no break. The "120" limit is now duplicated in three places (booking.ts:20, booking.ts:114, explain.ts:163), so they can drift apart. The security impact is minimal.

## 2. Performance reviewer
No regressions.

- **Message string (low / informational).** The change at booking.ts:114 is one template string built only in the too_long branch. The message is a few bytes longer, which is negligible.
- **Duplicated checks (low, pre-existing).** `checkAvailability` (booking.ts:98-99) runs `availabilityReason` and then `canBook`, which calls `availabilityReason` again. This is an O(bookings) loop run twice and is not introduced by this diff. Fix by setting `isAvailable = reasonCode === 'available'`.
- **Test cost (low).** cases.test.ts:60 loops six extra `check` calls only for C7. Cost is trivial.

## 3. Test reviewer
- **Medium: duplicated coverage (cases.test.ts:39-57).** C1, C2, C4, C5 and C6 repeat cases that validation.test.ts and booking.test.ts already cover. Evidence: validation.test.ts:138 (120 allowed, 121 too_long), :154 (rule order) and the T-case table at :29. This is acceptable if the file is meant as a README §3.4 traceability map. I could not find a README §3.4 or the C1-C7 labels (grep of README.md for "3.4", "C1", "C3" returned nothing), so I cannot confirm cases.test.ts matches the spec.
- **Medium: weak assertions (cases.test.ts:39-57).**
  - C1 (line 40) asserts only `reasonCode`.
  - C4, C5 and C6 (lines 48, 52, 56) assert only `reasonCode`, not `isAvailable` or `message`, so a message regression for overlap, blocked or available would pass.
  - C6 (line 56) is a boundary case (13:00+60 touches B2 at 14:00) and does not assert `isAvailable: true`.
- **Medium: duplicated message literal in the new C3 test (cases.test.ts:34-36).**
  - `toContain('121')` passes for any message containing "121", for example as part of "1210".
  - `toMatch(/Choose 120 minutes or less/)` ties the test to exact copy.
  - There is no assertion that the message names the room, and none for the "split it into two bookings" advice.
  - The wording is now pinned in both C3 and validation.test.ts:70 (`'at most 120 minutes'`), so any future rewording means two edits. Prefer one exact-message test plus loose checks elsewhere.
- **Low: weak C7 (cases.test.ts:59-64).** The test only checks that the frozen constants stay `[B1 600-660, B2 840-900]`. `ROOM_A101` is `Object.freeze`d (booking.ts:79-86), and under ESM strict mode a mutation would throw anyway. A stronger test would pass a mutable copy and check it is unchanged, or assert `Object.isFrozen`.
- **Low: missing cases.**
  - No test checks other messages kept their format. The mismatch is that too_long no longer starts with "`${room.name} is not available:`", unlike past_time, room_blocked and overlap (booking.ts:111, 117, 123). App.test.tsx:38 asserts that prefix only for the overlap case, so nothing guards this inconsistency. Either keep the prefix for consistency or add a deliberate test.
  - No case for a singular or odd duration such as 1 minute or very large input such as 99999 (only 121 is checked in the new file).
- **Low: test import style (cases.test.ts:20-22).** It imports `test, expect` from vitest, while validation.test.ts uses `describe`. This is cosmetic.
- **Positive.** The old assertion `'120-minute maximum'` at validation.test.ts:70 was updated to `'at most 120 minutes'`, so the existing suite stays consistent with the new copy. The `dist` folder is stale for the old message, which is not a finding but means a rebuild is needed.
