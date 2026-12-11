# Cells and formulas of club-seats-lowcode.xlsx


## Sheet `Form`

| Cell | Content |
| --- | --- |
| A1 | Club Seats - Robotics Club Demo Day (fictional event, 30 seats) |
| E1 | extra reservation (none) |
| A2 | name |
| B2 | Mira Ito |
| C2 | input: 2-40 letters |
| F2 | 0 |
| A3 | seats |
| B3 | 2 |
| C3 | input: whole number 1-4 |
| A4 | registrationOpen |
| B4 | yes |
| C4 | input: yes / no (organiser) |
| A6 | status |
| B6 | `=IF(B7="confirmed","confirmed","rejected")` |
| A7 | reasonCode |
| B7 | `=IF(B4<>"yes","registration_closed",IF(OR(LEN(TRIM(B2))<2,LEN(TRIM(B2))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)),LOWER(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1))),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>" "),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>"-"),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(B3)),"invalid_seats",IF(OR(B3<>INT(B3),B3<1,B3>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B2))+IF(LEN(TRIM(E2))>0,--(LOWER(TRIM(E2))=LOWER(TRIM(B2))),0))>0,"duplicate",IF(B3>(30-SUM(Reservations!$B$2:$B$50)-F2),"not_enough_seats","confirmed"))))))` |
| A8 | message |
| B8 | `=IF(B7="confirmed","Confirmed: "&B3&" seat"&IF(B3=1,"","s")&" for "&TRIM(B2)&". "&B9&" left.",IF(B7="registration_closed","Registration is closed. No seats were reserved.",IF(B7="invalid_name","Enter your name: 2 to 40 letters.",IF(B7="invalid_seats","Choose 1 to 4 seats.",IF(B7="duplicate",TRIM(B2)&" already has a reservation.","Only "&B9&" seats are left. Choose "&B9&" or fewer.")))))` |
| A9 | seatsLeft |
| B9 | `=(30-SUM(Reservations!$B$2:$B$50)-F2)-IF(B7="confirmed",B3,0)` |

## Sheet `Reservations`

| Cell | Content |
| --- | --- |
| A1 | name |
| B1 | seats |
| A2 | Alex Rivers |
| B2 | 4 |
| A3 | Dana Moss |
| B3 | 3 |
| A4 | Kai Lund |
| B4 | 4 |
| A5 | Lena Park |
| B5 | 2 |
| A6 | Omar Field |
| B6 | 4 |
| A7 | Sara Vale |
| B7 | 3 |
| A8 | Tom Reed |
| B8 | 4 |
| A9 | Yuki Stone |
| B9 | 2 |

## Sheet `Tests`

| Cell | Content |
| --- | --- |
| A1 | ID |
| B1 | name |
| C1 | seats |
| D1 | registrationOpen |
| E1 | earlier reservation (name) |
| F1 | earlier reservation (seats) |
| G1 | expected |
| H1 | reasonCode |
| I1 | seatsLeft |
| J1 | message |
| K1 | matches |
| A2 | T1 |
| B2 | Mira Ito |
| C2 | 2 |
| D2 | yes |
| F2 | 0 |
| G2 | confirmed |
| H2 | `=IF(D2<>"yes","registration_closed",IF(OR(LEN(TRIM(B2))<2,LEN(TRIM(B2))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)),LOWER(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1))),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>" "),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>"-"),--(MID(TRIM(B2),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B2))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C2)),"invalid_seats",IF(OR(C2<>INT(C2),C2<1,C2>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B2))+IF(LEN(TRIM(E2))>0,--(LOWER(TRIM(E2))=LOWER(TRIM(B2))),0))>0,"duplicate",IF(C2>(30-SUM(Reservations!$B$2:$B$50)-F2),"not_enough_seats","confirmed"))))))` |
| I2 | `=(30-SUM(Reservations!$B$2:$B$50)-F2)-IF(H2="confirmed",C2,0)` |
| J2 | `=IF(H2="confirmed","Confirmed: "&C2&" seat"&IF(C2=1,"","s")&" for "&TRIM(B2)&". "&I2&" left.",IF(H2="registration_closed","Registration is closed. No seats were reserved.",IF(H2="invalid_name","Enter your name: 2 to 40 letters.",IF(H2="invalid_seats","Choose 1 to 4 seats.",IF(H2="duplicate",TRIM(B2)&" already has a reservation.","Only "&I2&" seats are left. Choose "&I2&" or fewer.")))))` |
| K2 | `=IF(H2=G2,"yes","no")` |
| A3 | T2 |
| B3 | Mira Ito |
| C3 | 4 |
| D3 | yes |
| F3 | 0 |
| G3 | confirmed |
| H3 | `=IF(D3<>"yes","registration_closed",IF(OR(LEN(TRIM(B3))<2,LEN(TRIM(B3))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B3),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B3))))),1)),LOWER(MID(TRIM(B3),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B3))))),1))),--(MID(TRIM(B3),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B3))))),1)<>" "),--(MID(TRIM(B3),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B3))))),1)<>"-"),--(MID(TRIM(B3),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B3))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C3)),"invalid_seats",IF(OR(C3<>INT(C3),C3<1,C3>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B3))+IF(LEN(TRIM(E3))>0,--(LOWER(TRIM(E3))=LOWER(TRIM(B3))),0))>0,"duplicate",IF(C3>(30-SUM(Reservations!$B$2:$B$50)-F3),"not_enough_seats","confirmed"))))))` |
| I3 | `=(30-SUM(Reservations!$B$2:$B$50)-F3)-IF(H3="confirmed",C3,0)` |
| J3 | `=IF(H3="confirmed","Confirmed: "&C3&" seat"&IF(C3=1,"","s")&" for "&TRIM(B3)&". "&I3&" left.",IF(H3="registration_closed","Registration is closed. No seats were reserved.",IF(H3="invalid_name","Enter your name: 2 to 40 letters.",IF(H3="invalid_seats","Choose 1 to 4 seats.",IF(H3="duplicate",TRIM(B3)&" already has a reservation.","Only "&I3&" seats are left. Choose "&I3&" or fewer.")))))` |
| K3 | `=IF(H3=G3,"yes","no")` |
| A4 | T3 |
| B4 | Mira Ito |
| C4 | 5 |
| D4 | yes |
| F4 | 0 |
| G4 | invalid_seats |
| H4 | `=IF(D4<>"yes","registration_closed",IF(OR(LEN(TRIM(B4))<2,LEN(TRIM(B4))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B4),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B4))))),1)),LOWER(MID(TRIM(B4),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B4))))),1))),--(MID(TRIM(B4),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B4))))),1)<>" "),--(MID(TRIM(B4),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B4))))),1)<>"-"),--(MID(TRIM(B4),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B4))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C4)),"invalid_seats",IF(OR(C4<>INT(C4),C4<1,C4>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B4))+IF(LEN(TRIM(E4))>0,--(LOWER(TRIM(E4))=LOWER(TRIM(B4))),0))>0,"duplicate",IF(C4>(30-SUM(Reservations!$B$2:$B$50)-F4),"not_enough_seats","confirmed"))))))` |
| I4 | `=(30-SUM(Reservations!$B$2:$B$50)-F4)-IF(H4="confirmed",C4,0)` |
| J4 | `=IF(H4="confirmed","Confirmed: "&C4&" seat"&IF(C4=1,"","s")&" for "&TRIM(B4)&". "&I4&" left.",IF(H4="registration_closed","Registration is closed. No seats were reserved.",IF(H4="invalid_name","Enter your name: 2 to 40 letters.",IF(H4="invalid_seats","Choose 1 to 4 seats.",IF(H4="duplicate",TRIM(B4)&" already has a reservation.","Only "&I4&" seats are left. Choose "&I4&" or fewer.")))))` |
| K4 | `=IF(H4=G4,"yes","no")` |
| A5 | T4 |
| B5 | Mira Ito |
| C5 | 0 |
| D5 | yes |
| F5 | 0 |
| G5 | invalid_seats |
| H5 | `=IF(D5<>"yes","registration_closed",IF(OR(LEN(TRIM(B5))<2,LEN(TRIM(B5))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B5),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B5))))),1)),LOWER(MID(TRIM(B5),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B5))))),1))),--(MID(TRIM(B5),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B5))))),1)<>" "),--(MID(TRIM(B5),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B5))))),1)<>"-"),--(MID(TRIM(B5),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B5))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C5)),"invalid_seats",IF(OR(C5<>INT(C5),C5<1,C5>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B5))+IF(LEN(TRIM(E5))>0,--(LOWER(TRIM(E5))=LOWER(TRIM(B5))),0))>0,"duplicate",IF(C5>(30-SUM(Reservations!$B$2:$B$50)-F5),"not_enough_seats","confirmed"))))))` |
| I5 | `=(30-SUM(Reservations!$B$2:$B$50)-F5)-IF(H5="confirmed",C5,0)` |
| J5 | `=IF(H5="confirmed","Confirmed: "&C5&" seat"&IF(C5=1,"","s")&" for "&TRIM(B5)&". "&I5&" left.",IF(H5="registration_closed","Registration is closed. No seats were reserved.",IF(H5="invalid_name","Enter your name: 2 to 40 letters.",IF(H5="invalid_seats","Choose 1 to 4 seats.",IF(H5="duplicate",TRIM(B5)&" already has a reservation.","Only "&I5&" seats are left. Choose "&I5&" or fewer.")))))` |
| K5 | `=IF(H5=G5,"yes","no")` |
| A6 | T5 |
| B6 | <script>alert(1)</script> |
| C6 | 1 |
| D6 | yes |
| F6 | 0 |
| G6 | invalid_name |
| H6 | `=IF(D6<>"yes","registration_closed",IF(OR(LEN(TRIM(B6))<2,LEN(TRIM(B6))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B6),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B6))))),1)),LOWER(MID(TRIM(B6),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B6))))),1))),--(MID(TRIM(B6),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B6))))),1)<>" "),--(MID(TRIM(B6),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B6))))),1)<>"-"),--(MID(TRIM(B6),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B6))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C6)),"invalid_seats",IF(OR(C6<>INT(C6),C6<1,C6>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B6))+IF(LEN(TRIM(E6))>0,--(LOWER(TRIM(E6))=LOWER(TRIM(B6))),0))>0,"duplicate",IF(C6>(30-SUM(Reservations!$B$2:$B$50)-F6),"not_enough_seats","confirmed"))))))` |
| I6 | `=(30-SUM(Reservations!$B$2:$B$50)-F6)-IF(H6="confirmed",C6,0)` |
| J6 | `=IF(H6="confirmed","Confirmed: "&C6&" seat"&IF(C6=1,"","s")&" for "&TRIM(B6)&". "&I6&" left.",IF(H6="registration_closed","Registration is closed. No seats were reserved.",IF(H6="invalid_name","Enter your name: 2 to 40 letters.",IF(H6="invalid_seats","Choose 1 to 4 seats.",IF(H6="duplicate",TRIM(B6)&" already has a reservation.","Only "&I6&" seats are left. Choose "&I6&" or fewer.")))))` |
| K6 | `=IF(H6=G6,"yes","no")` |
| A7 | T6 |
| B7 | Mira Ito |
| C7 | abc |
| D7 | yes |
| F7 | 0 |
| G7 | invalid_seats |
| H7 | `=IF(D7<>"yes","registration_closed",IF(OR(LEN(TRIM(B7))<2,LEN(TRIM(B7))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B7),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B7))))),1)),LOWER(MID(TRIM(B7),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B7))))),1))),--(MID(TRIM(B7),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B7))))),1)<>" "),--(MID(TRIM(B7),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B7))))),1)<>"-"),--(MID(TRIM(B7),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B7))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C7)),"invalid_seats",IF(OR(C7<>INT(C7),C7<1,C7>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B7))+IF(LEN(TRIM(E7))>0,--(LOWER(TRIM(E7))=LOWER(TRIM(B7))),0))>0,"duplicate",IF(C7>(30-SUM(Reservations!$B$2:$B$50)-F7),"not_enough_seats","confirmed"))))))` |
| I7 | `=(30-SUM(Reservations!$B$2:$B$50)-F7)-IF(H7="confirmed",C7,0)` |
| J7 | `=IF(H7="confirmed","Confirmed: "&C7&" seat"&IF(C7=1,"","s")&" for "&TRIM(B7)&". "&I7&" left.",IF(H7="registration_closed","Registration is closed. No seats were reserved.",IF(H7="invalid_name","Enter your name: 2 to 40 letters.",IF(H7="invalid_seats","Choose 1 to 4 seats.",IF(H7="duplicate",TRIM(B7)&" already has a reservation.","Only "&I7&" seats are left. Choose "&I7&" or fewer.")))))` |
| K7 | `=IF(H7=G7,"yes","no")` |
| A8 | T7 |
| B8 |   mira   ito  |
| C8 | 1 |
| D8 | yes |
| E8 | Mira Ito |
| F8 | 2 |
| G8 | duplicate |
| H8 | `=IF(D8<>"yes","registration_closed",IF(OR(LEN(TRIM(B8))<2,LEN(TRIM(B8))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B8),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B8))))),1)),LOWER(MID(TRIM(B8),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B8))))),1))),--(MID(TRIM(B8),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B8))))),1)<>" "),--(MID(TRIM(B8),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B8))))),1)<>"-"),--(MID(TRIM(B8),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B8))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C8)),"invalid_seats",IF(OR(C8<>INT(C8),C8<1,C8>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B8))+IF(LEN(TRIM(E8))>0,--(LOWER(TRIM(E8))=LOWER(TRIM(B8))),0))>0,"duplicate",IF(C8>(30-SUM(Reservations!$B$2:$B$50)-F8),"not_enough_seats","confirmed"))))))` |
| I8 | `=(30-SUM(Reservations!$B$2:$B$50)-F8)-IF(H8="confirmed",C8,0)` |
| J8 | `=IF(H8="confirmed","Confirmed: "&C8&" seat"&IF(C8=1,"","s")&" for "&TRIM(B8)&". "&I8&" left.",IF(H8="registration_closed","Registration is closed. No seats were reserved.",IF(H8="invalid_name","Enter your name: 2 to 40 letters.",IF(H8="invalid_seats","Choose 1 to 4 seats.",IF(H8="duplicate",TRIM(B8)&" already has a reservation.","Only "&I8&" seats are left. Choose "&I8&" or fewer.")))))` |
| K8 | `=IF(H8=G8,"yes","no")` |
| A9 | T8 |
| B9 | Ben Ode |
| C9 | 1 |
| D9 | no |
| F9 | 0 |
| G9 | registration_closed |
| H9 | `=IF(D9<>"yes","registration_closed",IF(OR(LEN(TRIM(B9))<2,LEN(TRIM(B9))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B9),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B9))))),1)),LOWER(MID(TRIM(B9),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B9))))),1))),--(MID(TRIM(B9),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B9))))),1)<>" "),--(MID(TRIM(B9),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B9))))),1)<>"-"),--(MID(TRIM(B9),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B9))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C9)),"invalid_seats",IF(OR(C9<>INT(C9),C9<1,C9>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B9))+IF(LEN(TRIM(E9))>0,--(LOWER(TRIM(E9))=LOWER(TRIM(B9))),0))>0,"duplicate",IF(C9>(30-SUM(Reservations!$B$2:$B$50)-F9),"not_enough_seats","confirmed"))))))` |
| I9 | `=(30-SUM(Reservations!$B$2:$B$50)-F9)-IF(H9="confirmed",C9,0)` |
| J9 | `=IF(H9="confirmed","Confirmed: "&C9&" seat"&IF(C9=1,"","s")&" for "&TRIM(B9)&". "&I9&" left.",IF(H9="registration_closed","Registration is closed. No seats were reserved.",IF(H9="invalid_name","Enter your name: 2 to 40 letters.",IF(H9="invalid_seats","Choose 1 to 4 seats.",IF(H9="duplicate",TRIM(B9)&" already has a reservation.","Only "&I9&" seats are left. Choose "&I9&" or fewer.")))))` |
| K9 | `=IF(H9=G9,"yes","no")` |
| A10 | T9 |
| B10 | Ben Ode |
| C10 | 3 |
| D10 | yes |
| E10 | Mira Ito |
| F10 | 2 |
| G10 | not_enough_seats |
| H10 | `=IF(D10<>"yes","registration_closed",IF(OR(LEN(TRIM(B10))<2,LEN(TRIM(B10))>40,SUMPRODUCT(--EXACT(UPPER(MID(TRIM(B10),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B10))))),1)),LOWER(MID(TRIM(B10),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B10))))),1))),--(MID(TRIM(B10),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B10))))),1)<>" "),--(MID(TRIM(B10),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B10))))),1)<>"-"),--(MID(TRIM(B10),ROW(INDIRECT("1:"&MAX(1,LEN(TRIM(B10))))),1)<>"'"))>0),"invalid_name",IF(NOT(ISNUMBER(C10)),"invalid_seats",IF(OR(C10<>INT(C10),C10<1,C10>4),"invalid_seats",IF((COUNTIF(Reservations!$A$2:$A$50,TRIM(B10))+IF(LEN(TRIM(E10))>0,--(LOWER(TRIM(E10))=LOWER(TRIM(B10))),0))>0,"duplicate",IF(C10>(30-SUM(Reservations!$B$2:$B$50)-F10),"not_enough_seats","confirmed"))))))` |
| I10 | `=(30-SUM(Reservations!$B$2:$B$50)-F10)-IF(H10="confirmed",C10,0)` |
| J10 | `=IF(H10="confirmed","Confirmed: "&C10&" seat"&IF(C10=1,"","s")&" for "&TRIM(B10)&". "&I10&" left.",IF(H10="registration_closed","Registration is closed. No seats were reserved.",IF(H10="invalid_name","Enter your name: 2 to 40 letters.",IF(H10="invalid_seats","Choose 1 to 4 seats.",IF(H10="duplicate",TRIM(B10)&" already has a reservation.","Only "&I10&" seats are left. Choose "&I10&" or fewer.")))))` |
| K10 | `=IF(H10=G10,"yes","no")` |
