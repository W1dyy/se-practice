The Week 12 availability contract is in place in `week-12/app` and all six acceptance criteria are unchanged. `npx vitest run` passed 101 of 101 tests in 4 files: the original 66, untouched, plus 35 new ones. `npx tsc --noEmit` finished with no errors. I did not run `npm run build`, and I did not change `AGENTS.md` (it still lists the older AC1–AC6).

**How it is split (all under `...\week-12\app\src\`)**
- **`booking.ts` (the booking rules):** I only appended to this file. `availabilityReason`, `canBook` and the older helpers are unchanged. New additions:
  - `ROOM_A101`, holding fictional bookings B1 10:00–11:00 and B2 14:00–15:00. The room and its bookings are frozen, so nothing can change them.
  - `AvailabilityResult` with `isAvailable`, `reasonCode` and `message`.
  - `checkAvailability(request, room)`: `isAvailable` comes from `canBook` and `reasonCode` from `availabilityReason`, so the two always agree. It also builds a fixed message for each code; an overlap message names the booking it hits, e.g. "...overlaps existing booking B1 (10:00–11:00)."
- **`validation.ts` (new):** turns the form (start "HH:MM", duration text, room blocked, current time "HH:MM") into either a numeric request or an `invalid_time` result with a message saying what to fix.
  - The duration must be digits with an optional sign, so "abc", "1.5", "1e2" and "0x10" are rejected. A value of 0 or less is rejected, and so is an end after 24:00.
  - Messages never repeat what the user typed.
  - `checkAvailabilityForm` runs validation and then the rules; the page and the tests both go through it.
- **`App.tsx` (display only):** the page now takes Start and Duration (minutes) instead of an end time, with current time defaulting to 09:00 and a Room blocked checkbox.
  - `isAvailable`, `reasonCode` and `message` appear on three separate lines.
  - B1 and B2 are listed under Existing bookings, and the Week 11 "Explain availability" section stays.
  - All output is rendered as text, never as HTML.
- **`index.css`:** styles for the three result lines; below 480px they stack.

**Tests**
- **`validation.test.ts` (new):**
  - T1–T8 exactly as specified. T8 runs the seven cases again itself, so it doesn't depend on test order, then checks that the bookings are exactly B1 and B2 and still frozen.
  - "abc", "-5", "1.5" and "<img src=x onerror=alert(1)>" all give `invalid_time`, as do blank, "1e2", "Infinity", "-0" and similar.
  - Edge cases: 120 and 1 minute are allowed, 121 is not; starting exactly at the current time is `past_time`; touching a booking is not an overlap; the rules apply in the contract's order.
  - A grid test checks that the form path always matches `canBook` and `availabilityReason`, and that the same input always gives the same result.
- **`App.test.tsx` (added 3 tests):** the page has start and duration fields and no End field, and lists B1 and B2; the result shows as three lines; a message containing `<img ...>` comes out escaped, and `App.tsx` contains no `innerHTML`.

**In the browser (dev server on localhost:5176)** the page loads with no console errors. At phone width (375px), the `<img ...>` duration showed `false` / `invalid_time` / "The duration must be a whole number of minutes, for example 60.", with nothing injected and no sideways scrolling. At desktop width the default 11:30 + 60 showed `available`, and the bookings stayed B1 and B2. I could not change the time picker by typing in the preview, so I did not check T2 (10:30 + 60) in the browser; it is covered only by the unit tests.

**Limitations**
- It handles one fixed day and one room. There is no saving, no date, no time zone, and nothing about real campus rooms.
- The current time is typed in by hand, not read from a clock.
- A malformed start or current time also gets `invalid_time`. The contract only names duration and end-of-day for that code, so this is my reading.
- Huge durations such as 100000 give `invalid_time` rather than `too_long`, because rule 1 runs first.
- A shown result does not clear when the inputs change; it updates on the next Check click.
- The explain button stays off after `invalid_time` from validation, because there is no valid start and end to describe.
- The older `checkRequest` / `formToRequest` (start/end form) are still in `booking.ts` because existing tests use them, but the page no longer calls them.
