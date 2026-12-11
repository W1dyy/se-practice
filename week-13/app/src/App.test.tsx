import { test, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import App from './App';

// Smoke test without a DOM: the page renders, with the explanation controls apart from the status line.
test('AC6 F5: the page renders the explain button and the failure switch', () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain('Check availability');
  expect(html).toContain('Explain availability');
  expect(html).toContain('Simulate API failure');
  expect(html).toMatch(/<section class="explain"/);
});

// ---------- Week 12 page: start + duration, Room A-101 with B1 and B2, plain-text outputs ----------
import { DecisionView } from './App';
import { checkAvailabilityForm } from './validation';
import { ROOM_A101 } from './booking';
import appSource from './App.tsx?raw';

test('SC5 SC6: the page takes a start and a duration (no end field) and lists B1 and B2 for Room A-101', () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain('Room A-101');
  expect(html).toContain('Start');
  expect(html).toContain('Duration (minutes)');
  expect(html).not.toMatch(/>End</);
  expect(html).toContain('Room blocked');
  expect(html).toContain('B1: 10:00–11:00');
  expect(html).toContain('B2: 14:00–15:00');
  expect(html).toContain('value="09:00"'); // current time defaults to 09:00
});

test('SC5: isAvailable, reasonCode and message are shown as three separate lines', () => {
  const html = renderToStaticMarkup(<DecisionView result={checkAvailabilityForm(
    { start: '10:30', durationMinutes: '60', roomBlocked: false, now: '09:00' }, ROOM_A101)} />);
  expect(html.match(/class="result-line"/g)).toHaveLength(3);
  expect(html).toContain('<dt>isAvailable</dt><dd>false</dd>');
  expect(html).toContain('<dt>reasonCode</dt><dd>overlap</dd>');
  expect(html).toMatch(/<dt>message<\/dt><dd>Room A-101 is not available: [^<]+B1[^<]+<\/dd>/);
});

test('SC6: a message is rendered as plain text, never as HTML', () => {
  const html = renderToStaticMarkup(<DecisionView result={{ isAvailable: false, reasonCode: 'invalid_time', message: '<img src=x onerror=alert(1)>' }} />);
  expect(html).not.toContain('<img');
  expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
  expect(appSource).not.toMatch(/dangerouslySetInnerHTML|innerHTML/);
});
