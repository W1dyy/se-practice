# Formulas of smart-campus-lowcode.xlsx (exported from the workbook)


## Sheet `Check`

| Cell | Content |
| --- | --- |
| A1 | Smart Campus - Room A-101 availability (fictional data) |
| D1 | workings (minutes) |
| A2 | start |
| B2 | 11:30:00 |
| C2 | input |
| D2 | `=IF(ISNUMBER(B2),ROUND(B2*1440,0),"")` |
| E2 | startMin |
| A3 | durationMinutes |
| B3 | 60 |
| C3 | input (whole minutes) |
| D3 | `=IF(AND(ISNUMBER(B2),ISNUMBER(B3)),D2+B3,"")` |
| E3 | endMin |
| A4 | roomBlocked |
| B4 | no |
| C4 | input (yes / no) |
| A5 | now |
| B5 | 09:00:00 |
| C5 | input (09:00 in the tests) |
| D5 | `=ROUND(B5*1440,0)` |
| E5 | nowMin |
| A7 | isAvailable |
| B7 | `=B8="available"` |
| A8 | reasonCode |
| B8 | `=IF(OR(NOT(ISNUMBER(B2)),NOT(ISNUMBER(B3))),"invalid_time",IF(OR(B3<>INT(B3),B3<=0,D3>1440),"invalid_time",IF(D2<=D5,"past_time",IF(B3>120,"too_long",IF(B4="yes","room_blocked",IF(SUMPRODUCT((D2<Bookings!$E$2:$E$3)*(D3>Bookings!$D$2:$D$3))>0,"overlap","available"))))))` |
| A9 | message |
| B9 | `=IF(B8="available","Room A-101 is available "&TEXT(INT(ROUND(B2*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B2*1440,0),60),"00")&"-"&TEXT(INT(D3/60),"00")&":"&TEXT(MOD(D3,60),"00")&".",IF(B8="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(B8="room_blocked","Room A-101 is blocked.",IF(B8="too_long","A booking can last at most 120 minutes.",IF(B8="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))` |
| A11 | Rules in order: invalid_time, past_time, too_long, room_blocked, overlap (start < booking end and end > booking start), available. Bookings are only read. |

## Sheet `Bookings`

| Cell | Content |
| --- | --- |
| A1 | id |
| B1 | start |
| C1 | end |
| D1 | startMin |
| E1 | endMin |
| A2 | B1 |
| B2 | 10:00:00 |
| C2 | 11:00:00 |
| D2 | `=ROUND(B2*1440,0)` |
| E2 | `=ROUND(C2*1440,0)` |
| A3 | B2 |
| B3 | 14:00:00 |
| C3 | 15:00:00 |
| D3 | `=ROUND(B3*1440,0)` |
| E3 | `=ROUND(C3*1440,0)` |

## Sheet `Tests`

| Cell | Content |
| --- | --- |
| A1 | ID |
| B1 | start |
| C1 | durationMinutes |
| D1 | roomBlocked |
| E1 | now |
| F1 | expected |
| G1 | startMin |
| H1 | endMin |
| I1 | nowMin |
| J1 | reasonCode |
| K1 | isAvailable |
| L1 | message |
| M1 | matches expected |
| A2 | T1 |
| B2 | 11:30:00 |
| C2 | 60 |
| D2 | no |
| E2 | 09:00:00 |
| F2 | available |
| G2 | `=IF(ISNUMBER(B2),ROUND(B2*1440,0),"")` |
| H2 | `=IF(AND(ISNUMBER(B2),ISNUMBER(C2)),G2+C2,"")` |
| I2 | `=ROUND(E2*1440,0)` |
| J2 | `=IF(OR(NOT(ISNUMBER(B2)),NOT(ISNUMBER(C2))),"invalid_time",IF(OR(C2<>INT(C2),C2<=0,H2>1440),"invalid_time",IF(G2<=I2,"past_time",IF(C2>120,"too_long",IF(D2="yes","room_blocked",IF(SUMPRODUCT((G2<Bookings!$E$2:$E$3)*(H2>Bookings!$D$2:$D$3))>0,"overlap","available"))))))` |
| K2 | `=J2="available"` |
| L2 | `=IF(J2="available","Room A-101 is available "&TEXT(INT(ROUND(B2*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B2*1440,0),60),"00")&"-"&TEXT(INT(H2/60),"00")&":"&TEXT(MOD(H2,60),"00")&".",IF(J2="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(J2="room_blocked","Room A-101 is blocked.",IF(J2="too_long","A booking can last at most 120 minutes.",IF(J2="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))` |
| M2 | `=IF(J2=F2,"yes","no")` |
| A3 | T2 |
| B3 | 10:30:00 |
| C3 | 60 |
| D3 | no |
| E3 | 09:00:00 |
| F3 | overlap |
| G3 | `=IF(ISNUMBER(B3),ROUND(B3*1440,0),"")` |
| H3 | `=IF(AND(ISNUMBER(B3),ISNUMBER(C3)),G3+C3,"")` |
| I3 | `=ROUND(E3*1440,0)` |
| J3 | `=IF(OR(NOT(ISNUMBER(B3)),NOT(ISNUMBER(C3))),"invalid_time",IF(OR(C3<>INT(C3),C3<=0,H3>1440),"invalid_time",IF(G3<=I3,"past_time",IF(C3>120,"too_long",IF(D3="yes","room_blocked",IF(SUMPRODUCT((G3<Bookings!$E$2:$E$3)*(H3>Bookings!$D$2:$D$3))>0,"overlap","available"))))))` |
| K3 | `=J3="available"` |
| L3 | `=IF(J3="available","Room A-101 is available "&TEXT(INT(ROUND(B3*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B3*1440,0),60),"00")&"-"&TEXT(INT(H3/60),"00")&":"&TEXT(MOD(H3,60),"00")&".",IF(J3="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(J3="room_blocked","Room A-101 is blocked.",IF(J3="too_long","A booking can last at most 120 minutes.",IF(J3="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))` |
| M3 | `=IF(J3=F3,"yes","no")` |
| A4 | T3 |
| B4 | 11:30:00 |
| C4 | 60 |
| D4 | yes |
| E4 | 09:00:00 |
| F4 | room_blocked |
| G4 | `=IF(ISNUMBER(B4),ROUND(B4*1440,0),"")` |
| H4 | `=IF(AND(ISNUMBER(B4),ISNUMBER(C4)),G4+C4,"")` |
| I4 | `=ROUND(E4*1440,0)` |
| J4 | `=IF(OR(NOT(ISNUMBER(B4)),NOT(ISNUMBER(C4))),"invalid_time",IF(OR(C4<>INT(C4),C4<=0,H4>1440),"invalid_time",IF(G4<=I4,"past_time",IF(C4>120,"too_long",IF(D4="yes","room_blocked",IF(SUMPRODUCT((G4<Bookings!$E$2:$E$3)*(H4>Bookings!$D$2:$D$3))>0,"overlap","available"))))))` |
| K4 | `=J4="available"` |
| L4 | `=IF(J4="available","Room A-101 is available "&TEXT(INT(ROUND(B4*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B4*1440,0),60),"00")&"-"&TEXT(INT(H4/60),"00")&":"&TEXT(MOD(H4,60),"00")&".",IF(J4="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(J4="room_blocked","Room A-101 is blocked.",IF(J4="too_long","A booking can last at most 120 minutes.",IF(J4="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))` |
| M4 | `=IF(J4=F4,"yes","no")` |
| A5 | T4 |
| B5 | 11:30:00 |
| C5 | 0 |
| D5 | no |
| E5 | 09:00:00 |
| F5 | invalid_time |
| G5 | `=IF(ISNUMBER(B5),ROUND(B5*1440,0),"")` |
| H5 | `=IF(AND(ISNUMBER(B5),ISNUMBER(C5)),G5+C5,"")` |
| I5 | `=ROUND(E5*1440,0)` |
| J5 | `=IF(OR(NOT(ISNUMBER(B5)),NOT(ISNUMBER(C5))),"invalid_time",IF(OR(C5<>INT(C5),C5<=0,H5>1440),"invalid_time",IF(G5<=I5,"past_time",IF(C5>120,"too_long",IF(D5="yes","room_blocked",IF(SUMPRODUCT((G5<Bookings!$E$2:$E$3)*(H5>Bookings!$D$2:$D$3))>0,"overlap","available"))))))` |
| K5 | `=J5="available"` |
| L5 | `=IF(J5="available","Room A-101 is available "&TEXT(INT(ROUND(B5*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B5*1440,0),60),"00")&"-"&TEXT(INT(H5/60),"00")&":"&TEXT(MOD(H5,60),"00")&".",IF(J5="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(J5="room_blocked","Room A-101 is blocked.",IF(J5="too_long","A booking can last at most 120 minutes.",IF(J5="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))` |
| M5 | `=IF(J5=F5,"yes","no")` |
| A6 | T5 |
| B6 | 11:30:00 |
| C6 | 121 |
| D6 | no |
| E6 | 09:00:00 |
| F6 | too_long |
| G6 | `=IF(ISNUMBER(B6),ROUND(B6*1440,0),"")` |
| H6 | `=IF(AND(ISNUMBER(B6),ISNUMBER(C6)),G6+C6,"")` |
| I6 | `=ROUND(E6*1440,0)` |
| J6 | `=IF(OR(NOT(ISNUMBER(B6)),NOT(ISNUMBER(C6))),"invalid_time",IF(OR(C6<>INT(C6),C6<=0,H6>1440),"invalid_time",IF(G6<=I6,"past_time",IF(C6>120,"too_long",IF(D6="yes","room_blocked",IF(SUMPRODUCT((G6<Bookings!$E$2:$E$3)*(H6>Bookings!$D$2:$D$3))>0,"overlap","available"))))))` |
| K6 | `=J6="available"` |
| L6 | `=IF(J6="available","Room A-101 is available "&TEXT(INT(ROUND(B6*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B6*1440,0),60),"00")&"-"&TEXT(INT(H6/60),"00")&":"&TEXT(MOD(H6,60),"00")&".",IF(J6="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(J6="room_blocked","Room A-101 is blocked.",IF(J6="too_long","A booking can last at most 120 minutes.",IF(J6="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))` |
| M6 | `=IF(J6=F6,"yes","no")` |
| A7 | T6 |
| B7 | 08:00:00 |
| C7 | 30 |
| D7 | no |
| E7 | 09:00:00 |
| F7 | past_time |
| G7 | `=IF(ISNUMBER(B7),ROUND(B7*1440,0),"")` |
| H7 | `=IF(AND(ISNUMBER(B7),ISNUMBER(C7)),G7+C7,"")` |
| I7 | `=ROUND(E7*1440,0)` |
| J7 | `=IF(OR(NOT(ISNUMBER(B7)),NOT(ISNUMBER(C7))),"invalid_time",IF(OR(C7<>INT(C7),C7<=0,H7>1440),"invalid_time",IF(G7<=I7,"past_time",IF(C7>120,"too_long",IF(D7="yes","room_blocked",IF(SUMPRODUCT((G7<Bookings!$E$2:$E$3)*(H7>Bookings!$D$2:$D$3))>0,"overlap","available"))))))` |
| K7 | `=J7="available"` |
| L7 | `=IF(J7="available","Room A-101 is available "&TEXT(INT(ROUND(B7*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B7*1440,0),60),"00")&"-"&TEXT(INT(H7/60),"00")&":"&TEXT(MOD(H7,60),"00")&".",IF(J7="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(J7="room_blocked","Room A-101 is blocked.",IF(J7="too_long","A booking can last at most 120 minutes.",IF(J7="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))` |
| M7 | `=IF(J7=F7,"yes","no")` |
| A8 | T7 |
| B8 | 13:00:00 |
| C8 | 60 |
| D8 | no |
| E8 | 09:00:00 |
| F8 | available |
| G8 | `=IF(ISNUMBER(B8),ROUND(B8*1440,0),"")` |
| H8 | `=IF(AND(ISNUMBER(B8),ISNUMBER(C8)),G8+C8,"")` |
| I8 | `=ROUND(E8*1440,0)` |
| J8 | `=IF(OR(NOT(ISNUMBER(B8)),NOT(ISNUMBER(C8))),"invalid_time",IF(OR(C8<>INT(C8),C8<=0,H8>1440),"invalid_time",IF(G8<=I8,"past_time",IF(C8>120,"too_long",IF(D8="yes","room_blocked",IF(SUMPRODUCT((G8<Bookings!$E$2:$E$3)*(H8>Bookings!$D$2:$D$3))>0,"overlap","available"))))))` |
| K8 | `=J8="available"` |
| L8 | `=IF(J8="available","Room A-101 is available "&TEXT(INT(ROUND(B8*1440,0)/60),"00")&":"&TEXT(MOD(ROUND(B8*1440,0),60),"00")&"-"&TEXT(INT(H8/60),"00")&":"&TEXT(MOD(H8,60),"00")&".",IF(J8="overlap","Overlaps an existing booking (B1 10:00-11:00 or B2 14:00-15:00).",IF(J8="room_blocked","Room A-101 is blocked.",IF(J8="too_long","A booking can last at most 120 minutes.",IF(J8="past_time","Choose a start time later than now.","Enter a whole number of minutes from 1 to 120 that ends by 24:00.")))))` |
| M8 | `=IF(J8=F8,"yes","no")` |
| A9 | T8 |
| F9 | unchanged |
| J9 | `=IF(AND(COUNTA(Bookings!A2:A10)=2,Bookings!D2=600,Bookings!E2=660,Bookings!D3=840,Bookings!E3=900),"unchanged","changed")` |
| L9 | Bookings sheet after T1-T7: still exactly B1 10:00-11:00 and B2 14:00-15:00? |
| M9 | `=IF(J9=F9,"yes","no")` |
