# AI Usage Disclosure — Week 13

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude Code, main session | claude-opus-5-5 | the change and the regression test (Parts 3–4) | `app/src/booking.ts`, `app/src/cases.test.ts`, `app/src/validation.test.ts`, `app/README.md`, `app/.gitignore` |
| Claude Code, read-only subagent | claude-sonnet-5-5 | the simulated AI-agent review (Part 7) | none — a chat, read-only |
| Claude Code, read-only subagent | claude-sonnet-5-5 | the background-agent task, with the deck's prompt (Part 8) | none — a chat |

**Every line of the change and the test was read by me before I committed it:** no — the Claude Code agent wrote and committed them at the student's request; the student has not reviewed them yet
<!-- Name anything you committed without reading. -->

**My pull request was approved by a classmate, never by me or by a second account of mine:** no — not approved yet (review by yrysbekshadi pending); nobody approved it, and it was not approved by me

**My reviewer never pushed, merged or committed a suggestion in my repository:** yes

**The review comments I wrote on my classmate's PR are my own, not an assistant's:** no — not written yet; the student does this personally

**I classified every AI finding in §8.2 after checking it myself:** yes — the Claude Code main session checked each one against the files; not yet the student personally

**I used another assistant as well (to write the issues, the PR description, to explain an error …):** yes
<!-- If "yes": which one, the exact model, and for which part. -->
Claude Code (claude-opus-5-5, main session) wrote the issues, the PR description, the evidence files and this report, created the issues and the PR on GitHub, and invited the reviewer.

**Every terminal output in lab-report.md was pasted from a real run, unedited:** yes — only absolute paths shortened, and the two AI answers indented by two spaces so their headings are not read as the report's

**Anything I accepted from the AI without fully understanding it:**
<!-- Name the file and the part. An honest entry here costs far less than a blank one that turns out to be untrue. -->
The student has not yet personally reviewed the change, the tests or the report; no understanding is asserted on the student's behalf.

Signed: pending — not signed by the assistant
Date: 2026-12-11
