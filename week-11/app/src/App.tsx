import { availabilityReason, checkRequest, formToRequest } from './booking';
import { explainAvailability, failingAdapter, mockAdapter, type ExplainResult, type ExplanationInput } from './explain';
import { useRef, useState } from 'react';

// The availability decision (time parsing, validation, verdict) lives in src/booking.ts as
// checkRequest(form, room), a pure function covered by src/booking.test.ts. This component only
// holds form state and renders the outcome. The optional explanation (src/explain.ts) is shown
// apart from the status line and never changes it.

type Interval = { start: number; end: number };
type Room = { id: string; name: string; blocked: boolean; bookings: Interval[] };

const ROOMS: Room[] = [
  { id: 'a101', name: 'Room A-101', blocked: false, bookings: [{ start: 600, end: 660 }] },
  { id: 'b204', name: 'Room B-204', blocked: false, bookings: [] },
];

const EXPLAIN_TIMEOUT_MS = 3000;

const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export default function App() {
  const [roomId, setRoomId] = useState('a101');
  const [now, setNow] = useState('09:00');
  const [blocked, setBlocked] = useState(false);
  const [start, setStart] = useState('11:00');
  const [end, setEnd] = useState('12:00');
  const [endOfDay, setEndOfDay] = useState(false);
  const [result, setResult] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  // The request behind the status line currently shown; the explanation is always about this one.
  const [checked, setChecked] = useState<ExplanationInput | null>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState<ExplainResult | null>(null);
  const explainRun = useRef(0);

  const room = ROOMS.find(r => r.id === roomId)!;

  function check() {
    const form = { now, start, end, endOfDay };
    const roomState = { blocked, bookings: room.bookings };
    const outcome = checkRequest(form, roomState);
    setError(outcome.error);
    setResult(outcome.result);
    explainRun.current += 1; // discard any explanation still in flight for the previous check
    setExplaining(false);
    setExplanation(null);
    const request = formToRequest(form, roomState);
    setChecked(outcome.result === null || !request ? null : {
      roomLabel: room.name,
      start,
      end: endOfDay ? '24:00' : end,
      isAvailable: outcome.result,
      reasonCode: availabilityReason(request),
    });
  }

  async function explain() {
    if (!checked) return;
    const run = ++explainRun.current;
    setExplaining(true);
    setExplanation(null);
    const adapter = simulateFailure ? failingAdapter : mockAdapter;
    const outcome = await explainAvailability(checked, adapter, EXPLAIN_TIMEOUT_MS);
    if (run !== explainRun.current) return;
    setExplanation(outcome);
    setExplaining(false);
  }

  return (
    <main className="page">
      <h1>Smart Campus Room Availability</h1>
      <div className="row">
        <label>Room
          <select value={roomId} onChange={e => setRoomId(e.target.value)}>
            {ROOMS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        <label>Current time<input type="time" value={now} onChange={e => setNow(e.target.value)} /></label>
        <label>Start<input type="time" value={start} onChange={e => setStart(e.target.value)} /></label>
        <label>End<input type="time" value={end} disabled={endOfDay} onChange={e => setEnd(e.target.value)} /></label>
        <label className="inline"><input type="checkbox" checked={endOfDay} onChange={e => setEndOfDay(e.target.checked)} /> Ends at 24:00</label>
        <label className="inline"><input type="checkbox" checked={blocked} onChange={e => setBlocked(e.target.checked)} /> Room blocked</label>
      </div>
      <button onClick={check}>Check availability</button>
      {error && <p className="error">{error}</p>}
      {result !== null && (
        <p className={`result ${result ? 'available' : 'unavailable'}`}>{result ? 'Available' : 'Unavailable'}</p>
      )}

      <section className="explain" aria-label="Explanation">
        <div className="row">
          <button onClick={explain} disabled={!checked || explaining}>
            {explaining ? 'Explaining…' : 'Explain availability'}
          </button>
          <label className="inline"><input type="checkbox" checked={simulateFailure} onChange={e => setSimulateFailure(e.target.checked)} /> Simulate API failure</label>
        </div>
        {!checked && <p className="hint">Check availability first; the explanation describes the last checked request.</p>}
        <div aria-live="polite">
          {explanation?.kind === 'generated' && (
            <div className="explanation">
              <p className="explanation-label">Generated explanation (mock), not a booking decision</p>
              <p>{explanation.explanation}</p>
            </div>
          )}
          {explanation?.kind === 'fallback' && (
            <div className="explanation">
              <p className="explanation-label">Fallback explanation (no generated explanation available), not a booking decision</p>
              <p>{explanation.explanation}</p>
            </div>
          )}
          {explanation?.kind === 'rejected' && <p className="error">Explanation not possible: {explanation.error}</p>}
        </div>
      </section>

      <h2>Existing bookings</h2>
      <ul>{room.bookings.length ? room.bookings.map((b, i) => <li key={i}>{fmt(b.start)}–{fmt(b.end)}</li>) : <li>none</li>}</ul>
    </main>
  );
}
