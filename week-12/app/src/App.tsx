import { ROOM_A101, checkAvailability, formatMinutes, type AvailabilityResult } from './booking';
import { parseAvailabilityForm } from './validation';
import { explainAvailability, failingAdapter, mockAdapter, type ExplainResult, type ExplanationInput } from './explain';
import { useRef, useState } from 'react';

// Presentation only. Parsing and input validation live in src/validation.ts, the availability
// rules in src/booking.ts (availabilityReason / canBook). This component holds form state and
// shows the result as text; it never computes a verdict itself and never changes the bookings.
// The optional explanation (src/explain.ts) is shown apart from the decision and never changes it.

const ROOM = ROOM_A101;
const EXPLAIN_TIMEOUT_MS = 3000;

// The three outputs on separate lines, rendered as plain text (React escapes it; no raw HTML is ever injected).
export function DecisionView({ result }: { result: AvailabilityResult }) {
  return (
    <dl className={`result ${result.isAvailable ? 'available' : 'unavailable'}`} aria-live="polite">
      <div className="result-line"><dt>isAvailable</dt><dd>{String(result.isAvailable)}</dd></div>
      <div className="result-line"><dt>reasonCode</dt><dd>{result.reasonCode}</dd></div>
      <div className="result-line"><dt>message</dt><dd>{result.message}</dd></div>
    </dl>
  );
}

export default function App() {
  const [now, setNow] = useState('09:00');
  const [blocked, setBlocked] = useState(false);
  const [start, setStart] = useState('11:30');
  const [duration, setDuration] = useState('60');
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  // The request behind the decision currently shown; the explanation is always about this one.
  const [checked, setChecked] = useState<ExplanationInput | null>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState<ExplainResult | null>(null);
  const explainRun = useRef(0);

  function check() {
    const parsed = parseAvailabilityForm({ start, durationMinutes: duration, roomBlocked: blocked, now }, ROOM);
    const outcome = parsed.ok ? checkAvailability(parsed.request, ROOM) : parsed.result;
    setResult(outcome);
    explainRun.current += 1; // discard any explanation still in flight for the previous check
    setExplaining(false);
    setExplanation(null);
    // Input that did not parse has no valid start/end to explain, so the explain button stays off.
    setChecked(parsed.ok ? {
      roomLabel: ROOM.name,
      start: formatMinutes(parsed.request.start),
      end: formatMinutes(parsed.request.end),
      isAvailable: outcome.isAvailable,
      reasonCode: outcome.reasonCode,
    } : null);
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
      <p className="room-name">{ROOM.name} <span className="hint">(fictional demo room)</span></p>
      <div className="row">
        <label>Current time<input type="time" value={now} onChange={e => setNow(e.target.value)} /></label>
        <label>Start<input type="time" value={start} onChange={e => setStart(e.target.value)} /></label>
        <label>Duration (minutes)
          <input type="text" inputMode="numeric" value={duration} onChange={e => setDuration(e.target.value)} aria-describedby="duration-hint" />
        </label>
        <label className="inline"><input type="checkbox" checked={blocked} onChange={e => setBlocked(e.target.checked)} /> Room blocked</label>
      </div>
      <p id="duration-hint" className="hint">Whole minutes, 1 to 120. The booking must end by 24:00.</p>
      <button onClick={check}>Check availability</button>
      {result && <DecisionView result={result} />}

      <section className="explain" aria-label="Explanation">
        <div className="row">
          <button onClick={explain} disabled={!checked || explaining}>
            {explaining ? 'Explaining…' : 'Explain availability'}
          </button>
          <label className="inline"><input type="checkbox" checked={simulateFailure} onChange={e => setSimulateFailure(e.target.checked)} /> Simulate API failure</label>
        </div>
        {!checked && <p className="hint">Check a valid request first; the explanation describes the last checked request.</p>}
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
      <ul className="bookings">
        {ROOM.bookings.map(b => <li key={b.id}>{b.id}: {formatMinutes(b.start)}–{formatMinutes(b.end)}</li>)}
      </ul>
    </main>
  );
}
