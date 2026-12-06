# AI Usage Disclosure — SIS #05

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude Code, read-only Explore subagent | claude-sonnet-5-5 | read-only risk review (Task 4) | none — "do not modify files" (the agent type has no edit tools) |
| Claude Code, read-only Explore subagent | claude-sonnet-5-5 | AGENTS.md check (exchange 11.3) | none; three of its corrections were applied by the main session |
| Claude Code, read-only Plan subagent | claude-sonnet-5-5 | the R1 patch proposal (exchange 11.2) | none; the main session applied the reviewed diff |
| Claude Code, main session | claude-opus-5-5 | the whole SIS at the student's request: running every command, the map, the weaknesses, AGENTS.md, the pattern decision, labelling the findings, the register, the audit, the R1 and R2 tests and fixes, the safeguards, the decision, the reflection draft, `report.md`, this file, `submission.yml`, commits and the PR | `project/AGENTS.md`, `project/src/filter.ts`, `App.tsx`, `rooms.ts`, `parseAttendees.test.ts`, `rooms.test.ts`, `evidence/`, `report.md`, `AI_USAGE.md`, `submission.yml` |

**The risk review ran in a mode where the assistant could not modify files, and `git status` showed
no change afterwards:** yes

**Every finding in report.md §5.2 was labelled after I opened the file or ran the command myself:** yes — by the Claude Code main session, not yet by the student personally

**Every change to `project/` was reviewed by me as a diff before I accepted it:** yes — reviewed by the Claude Code main session; the student's own review is pending
<!-- Name anything you accepted without reading. -->

**`AGENTS.md`: the assistant loaded it by itself / I pasted it / I did not use it with an assistant:**
<!-- Say which. The brief asks you to disclose a pasted file. -->
I pasted it: every subagent prompt told the assistant to read `project/AGENTS.md` as a file first, because automatic loading was not relied on.

**The weaknesses, the labels, the scores, the decisions and the reflection are my own judgement,
written by me:** no — they were produced by the Claude Code agent at the student's request (the reflection is marked as a draft in §10); the student must review and rewrite them

**Every output in report.md was pasted from a real run, unedited:** yes — only absolute paths shortened, colour codes off, and the review answer indented by two spaces (said in §5.1)

**No real credentials, confidential data or personal data are anywhere in `sis-05/`:** yes

**Anything I accepted from the AI without fully understanding it:**
<!-- Name the file and the part. An honest entry here costs far less than a blank one that turns out to be untrue. -->
The student has not yet personally reviewed the generated work; no understanding is asserted on the student's behalf. The report's judgements and the §10 reflection are AI drafts and should be rewritten by the student.

Signed: pending — not signed by the assistant
Date: 2026-12-06
