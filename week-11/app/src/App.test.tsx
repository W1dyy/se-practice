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
