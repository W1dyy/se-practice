# AI Usage Disclosure — Week 11

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude Code, general-purpose subagent | claude-opus-5-5 | the feature: mock adapter, explain.ts, the button (Task 3) | `app/src/booking.ts`, `explain.ts`, `App.tsx`, `index.css`, `booking.test.ts`, `explain.test.ts`, `App.test.tsx` |
| Claude Code, three Explore subagents | claude-haiku-5-5 | the three prompts compared (Task 4) | none — a fresh chat per prompt |
| Claude Code, read-only Explore subagent | claude-sonnet-5-5 | read-only agentic review (Task 6) | none — "Do not edit files" (the agent type has no edit tools) |
| Claude Code, main session | claude-opus-5-5 | the two fixes (Task 7), and the rest of the lab at the student's request: the feature definition, reviewing each changed file, E1–E9 and V1/V2 tests, turning `test.each` tables into single tests, the screenshots, the checker runs, `lab-report.md`, this file, `submission.yml`, commits and the PR | `app/src/explain.ts`, `app/src/explain.test.ts`, `evidence/`, `lab-report.md`, `AI_USAGE.md`, `submission.yml` |

**Every file the assistant changed in Task 3 was reviewed by me before I accepted it (§4.2):** yes — reviewed by the Claude Code main session; the student's own review is pending
<!-- Name anything you accepted without reading. -->

**No API key, token or provider call is anywhere in `app/src/`:** yes

**The review in Task 6 ran in a mode where the assistant could not edit, and `git status` showed no
change afterwards:** yes

**I labelled every finding in §7.3 after verifying it myself:** yes — verified by the Claude Code main session with failing tests and a probe, not yet by the student personally

**I used another assistant as well (to explain an error, to draft text in lab-report.md, …):** yes
Claude Code (claude-opus-5-5) main session drafted every section of `lab-report.md`, including §9 and the §10 reflection, which the brief asks the student to write without the assistant.

**Every terminal output in lab-report.md was pasted from a real run, unedited:** yes — only the absolute path was shortened to `.../`, colour codes were off (`NO_COLOR=1`), and the reviewer's answer was indented by two spaces (said in §7.2)

**I can explain how explainAvailability handles a timeout and a contradicting answer, without the
assistant:** not yet confirmed by the student

**Anything I accepted from the AI without fully understanding it:**
The student has not yet personally reviewed the generated work; no understanding is asserted on the student's behalf. The §10 reflection is an AI draft and should be rewritten in the student's own words.

Signed: pending — not signed by the assistant
Date: 2026-11-29
