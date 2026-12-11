# Club Seats (SIS #06, code-based version)

Reserve 1-4 seats for the fictional Robotics Club Demo Day. Plain JavaScript (ES modules) and HTML,
no framework and no third-party dependencies.

| File | Part |
| --- | --- |
| `validation.js` | input validation (`validateRequest`, `normalizeName`) |
| `reservation.js` | core logic (`reserve`, `createEvent`, `seatsLeft`) |
| `view.js` | user-facing output (`messageFor`, `render`) |
| `app.js`, `index.html` | the page that wires them together |
| `tests/reservation.test.js` | the test cases T1-T9 |

## Run the tests (Node 18 or newer)

```text
cd sis-06/code
node --test
```

## Run the page

```text
cd sis-06/code
python -m http.server 8000
```

Then open http://localhost:8000 in a browser. (ES modules need a local server; opening the file
directly does not work.)
