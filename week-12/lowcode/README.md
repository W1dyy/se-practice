# Low-code build: Microsoft Excel workbook

The low-code build of the Smart Campus contract is the Excel workbook `smart-campus-lowcode.xlsx`
(Microsoft Excel, the student's KBTU Microsoft 365 licence; no paid plan, no add-ins, no macros).

- `Check` sheet: the form. Inputs `start` (B2), `durationMinutes` (B3), `roomBlocked` (B4, a yes/no
  drop-down), `now` (B5); outputs `isAvailable` (B7), `reasonCode` (B8), `message` (B9).
- `Bookings` sheet: B1 10:00-11:00 and B2 14:00-15:00, only read by the formulas.
- `Tests` sheet: T1-T7 with their own inputs and the same formulas, and the T8 check on the bookings.
- `formulas.md`: every cell and formula of the workbook as text, so a change can be reviewed in a diff.

The workbook was recalculated in desktop Excel (Microsoft 365, Office16) through COM automation;
the computed values are in `../evidence/lowcode-excel-results.json` and the screenshots
`../evidence/lowcode-*.png` were rendered by Excel itself (Range.CopyPicture).
