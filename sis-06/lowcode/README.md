# Low-code version: Microsoft Excel workbook

`club-seats-lowcode.xlsx` implements the same contract (report §2.3) with spreadsheet formulas in
Microsoft Excel (free for students through the KBTU Microsoft 365 licence; no add-ins, no macros):

- `Form`: the inputs `name` (B2), `seats` (B3) and `registrationOpen` (B4, a yes/no drop-down that
  rejects other values), an optional earlier reservation (E2/F2) for the repeated case, and the
  outputs `status` (B6), `reasonCode` (B7), `message` (B8), `seatsLeft` (B9).
- `Reservations`: the eight fictional sample reservations (26 of 30 seats).
- `Tests`: T1-T9 with their own inputs and the same formulas, and a "matches" column.

`formulas.md` lists every cell and formula as text so a change can be reviewed in a diff;
`make_workbook.py` is the script that wrote the workbook (openpyxl). The values in
`../evidence/lowcode-excel-results.txt` were computed by desktop Excel (Microsoft 365) through COM.
