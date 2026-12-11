import sys
from openpyxl import Workbook
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.styles import Font

CAP = 30
RES = [("Alex Rivers", 4), ("Dana Moss", 3), ("Kai Lund", 4), ("Lena Park", 2), ("Omar Field", 4), ("Sara Vale", 3), ("Tom Reed", 4), ("Yuki Stone", 2)]

def bad_chars(n):
    # characters that are not letters (a letter changes under UPPER/LOWER), space, hyphen or apostrophe
    c = f'MID(TRIM({n}),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM({n}))))),1)'
    return f'SUMPRODUCT(--EXACT(UPPER({c}),LOWER({c})),--({c}<>" "),--({c}<>"-"),--({c}<>"\'"))'

def code(name, seats, open_, extra_name, extra_seats):
    left = f'({CAP}-SUM(Reservations!$B$2:$B$50)-{extra_seats})'
    dup = f'(COUNTIF(Reservations!$A$2:$A$50,TRIM({name}))+IF(LEN(TRIM({extra_name}))>0,--(LOWER(TRIM({extra_name}))=LOWER(TRIM({name}))),0))'
    return (f'=IF({open_}<>"yes","registration_closed",'
            f'IF(OR(LEN(TRIM({name}))<2,LEN(TRIM({name}))>40,{bad_chars(name)}>0),"invalid_name",'
            f'IF(NOT(ISNUMBER({seats})),"invalid_seats",'
            f'IF(OR({seats}<>INT({seats}),{seats}<1,{seats}>4),"invalid_seats",'
            f'IF({dup}>0,"duplicate",'
            f'IF({seats}>{left},"not_enough_seats","confirmed"))))))')

def left_after(codecell, seats, extra_seats):
    return f'=({CAP}-SUM(Reservations!$B$2:$B$50)-{extra_seats})-IF({codecell}="confirmed",{seats},0)'

def message(codecell, name, seats, leftcell):
    return (f'=IF({codecell}="confirmed","Confirmed: "&{seats}&" seat"&IF({seats}=1,"","s")&" for "&TRIM({name})&". "&{leftcell}&" left.",'
            f'IF({codecell}="registration_closed","Registration is closed. No seats were reserved.",'
            f'IF({codecell}="invalid_name","Enter your name: 2 to 40 letters.",'
            f'IF({codecell}="invalid_seats","Choose 1 to 4 seats.",'
            f'IF({codecell}="duplicate",TRIM({name})&" already has a reservation.",'
            f'"Only "&{leftcell}&" seats are left. Choose "&{leftcell}&" or fewer.")))))')

wb = Workbook()
f = wb.active; f.title = "Form"
f["A1"] = "Club Seats - Robotics Club Demo Day (fictional event, 30 seats)"; f["A1"].font = Font(bold=True, size=13)
for r, (k, v, note) in enumerate([("name", "Mira Ito", "input: 2-40 letters"), ("seats", 2, "input: whole number 1-4"), ("registrationOpen", "yes", "input: yes / no (organiser)")], start=2):
    f[f"A{r}"] = k; f[f"B{r}"] = v; f[f"C{r}"] = note
dv = DataValidation(type="list", formula1='"yes,no"', allow_blank=False, showErrorMessage=True); f.add_data_validation(dv); dv.add("B4")
f["E1"] = "extra reservation (none)"; f["E2"] = ""; f["F2"] = 0
f["A6"] = "status"; f["A7"] = "reasonCode"; f["A8"] = "message"; f["A9"] = "seatsLeft"
f["B7"] = code("B2", "B3", "B4", "E2", "F2")
f["B9"] = left_after("B7", "B3", "F2")
f["B6"] = '=IF(B7="confirmed","confirmed","rejected")'
f["B8"] = message("B7", "B2", "B3", "B9")
for r in (6, 7, 8, 9): f[f"A{r}"].font = Font(bold=True)
f.column_dimensions["A"].width = 18; f.column_dimensions["B"].width = 52; f.column_dimensions["C"].width = 26
res = wb.create_sheet("Reservations")
res.append(["name", "seats"])
for n, s in RES: res.append([n, s])
t = wb.create_sheet("Tests")
t.append(["ID", "name", "seats", "registrationOpen", "earlier reservation (name)", "earlier reservation (seats)", "expected", "reasonCode", "seatsLeft", "message", "matches"])
cases = [("T1", "Mira Ito", 2, "yes", "", 0, "confirmed"), ("T2", "Mira Ito", 4, "yes", "", 0, "confirmed"), ("T3", "Mira Ito", 5, "yes", "", 0, "invalid_seats"),
         ("T4", "Mira Ito", 0, "yes", "", 0, "invalid_seats"), ("T5", "<script>alert(1)</script>", 1, "yes", "", 0, "invalid_name"), ("T6", "Mira Ito", "abc", "yes", "", 0, "invalid_seats"),
         ("T7", "  mira   ito ", 1, "yes", "Mira Ito", 2, "duplicate"), ("T8", "Ben Ode", 1, "no", "", 0, "registration_closed"), ("T9", "Ben Ode", 3, "yes", "Mira Ito", 2, "not_enough_seats")]
for r, (i, n, s, o, en, es, exp) in enumerate(cases, start=2):
    t[f"A{r}"] = i; t[f"B{r}"] = n; t[f"C{r}"] = s; t[f"D{r}"] = o; t[f"E{r}"] = en; t[f"F{r}"] = es; t[f"G{r}"] = exp
    t[f"H{r}"] = code(f"B{r}", f"C{r}", f"D{r}", f"E{r}", f"F{r}")
    t[f"I{r}"] = left_after(f"H{r}", f"C{r}", f"F{r}")
    t[f"J{r}"] = message(f"H{r}", f"B{r}", f"C{r}", f"I{r}")
    t[f"K{r}"] = f'=IF(H{r}=G{r},"yes","no")'
t.column_dimensions["J"].width = 50
wb.save(sys.argv[1]); print("saved")
