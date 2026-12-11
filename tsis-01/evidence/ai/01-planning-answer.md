Review of report.md sections 2 and 3.

1. Not testable or ambiguous
- FR-03 "remembers": say "after the switch, localStorage key lang is set, and the next page loads in that language with no flash of the old one."
- FR-05 and FR-06 "accurate": give a checkable form. Every topic and project maps to a row in a source list (PR number or course handout). Every PR link returns HTTP 200.
- FR-06 says "six assignments", but the report does not list them. Name them and their PR URLs now.
- FR-08 "pre-filled GitHub issue": give the URL template (title, body, labels). Add "nothing stored" as a check: no fetch/XHR POST in the network tab.
- NFR-01: test at 320, 375, 720 and 1920 px. The check is scrollWidth <= clientWidth. Define the breakpoint as <720 shows the button, >=720 does not.
- NFR-03: name the contrast tool (axe, Lighthouse) and a pass level. "Visible focus" needs a 2px outline.
- NFR-06: 150 KB is "transferred" or "uncompressed"? Lighthouse 90 is flaky, so fix the profile and run it 3 times.
- NFR-07: "AGENTS.md describes the conventions" is a vague check. Check that the file exists and that no visible text is hard-coded in the HTML.
- AC-01: "no placeholder text" needs a banned-string grep (TODO, lorem, XXX).
- AC-02: "every" string is unbounded. Add a script that checks the three JSON files have identical key sets and no empty values.
- AC-03: "readable without zoom" means body text >=16px.
- AC-05: define the length and character rules for each field. Topic is a select or free text?
- AC-07: "next page" is not specified. Name the page.
- AC-08: Enter submits only from an input, not from a textarea. State that.
- Stories US-01 ("few seconds") and US-04 have no number. Use "above the fold at 1366x768."
- There is no AC for FR-09, FR-10, NFR-02, NFR-05 or NFR-04.

2. Conflicts
- FR-08 sends visitors to a public GitHub issue. This clashes with US-05 "get in touch safely" and with the privacy goal. The warning exists, but the visitor needs a GitHub account. State that limit.
- NFR-04 allows localStorage while saying "no cookies". That is fine, but add a line in the privacy text.
- FR-10: a custom 404 on InfinityFree needs a .htaccess ErrorDocument. It is usually allowed, but InfinityFree may inject its own error page or its anti-bot script. Verify this on the deployed site.
- Hosting: JSON fetch is blocked on file:// pages, so local testing needs a local server. This is not a hosting conflict.
- NFR-06 "no external requests" conflicts with InfinityFree's injected analytics and ads script on free sites. Weaken the wording or exempt it.
- FR-03 and the "same page" rule need clean URLs. Define the URL scheme (query string or localStorage only).
- US-01 mentions the defence, and the three-language rule applies to the 404 page. This is only a content point.

3. Missing from the backlog order
- Fix the content (names, six PR URLs, wording in kk and ru) before any code.
- Missing items: the translation review, the favicon and meta tags, a README, a robots decision, an upload-and-check step on the live host, the .htaccess and 404 setup, and a final privacy and fabrication sweep.
- Deployment is at the end, but it is the riskiest step. Do a trial upload of a stub in the first hour.
- The sections "Tests" and "deploy" have no time budget.

4. Top risks
- Hosting: InfinityFree outage or a DNS delay (already seen on launch day). Mitigation: upload an early stub, keep a zip of the site, and keep the working fallback subdomain.
- Translation quality in Kazakh and Russian, and fabricated claims. Mitigation: a key-parity script, a native-speaker pass by the student, and a claim-by-claim check against the PR list.
- Scope and time: the one-evening limit and the unwritten sections 4 to 10 of the report. Mitigation: freeze the scope, make the "could" items out of scope, and fill the report as you go, with the student writing their own parts.
