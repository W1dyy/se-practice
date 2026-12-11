# AI Usage Disclosure — SIS #06

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude Code, main session | claude-opus-5-5 | code-based implementation (Task 2) | `code/` (all files) |
| Claude Code, read-only Explore subagent | claude-sonnet-5-5 | read-only code review (Task 5) | none — "do not modify files" (the agent type has no edit tools) |
| Claude Code, main session | claude-opus-5-5 | the rest of the SIS at the student's request: the requirements and test cases, the Excel workbook (written by script and calculated in desktop Excel), running every case, the two fixes, the security checks, `report.md`, this file, `submission.yml`, commits and the PR | `lowcode/`, `evidence/`, `report.md`, `AI_USAGE.md`, `submission.yml` |

**The low-code platform's built-in AI:** not used (Copilot in Excel was not opened).
<!-- Say what it generated, and what you changed afterwards. -->

**The code review ran in a mode where the assistant could not modify files, and `git status`
showed no change afterwards:** yes

**Every finding in report.md §6.2 was labelled after I opened the file or ran the case myself:** yes — by the Claude Code main session, not yet by the student personally

**The eight test cases in report.md §5 were written before I built either version:** yes (commit 1f9b55f, before the code commit ca58c54)

**No simulated or mocked result is counted as PASS:** yes — the low-code repeated case uses an "earlier reservation" cell, labelled in §4.4; Excel computed every value

**I tested only my own application, on my own machine or my own free account:** yes

**The acceptance criteria, the labels, the verdicts, the threat model, the selection, the decision
and the reflection are my own judgement, written by me:** no — they were drafted by the Claude Code agent at the student's request (the reflection is marked as a draft); the student must review and rewrite them

**Every output in report.md was pasted from a real run, unedited:** yes — only absolute paths shortened, colour codes removed, and the review answer indented by two spaces (said in §6.1)

**No real credentials, payment details, student records or personal data are anywhere in `sis-06/`:** yes

**Anything I accepted from the AI without fully understanding it:**
<!-- Name the file and the part. An honest entry here costs far less than a blank one that turns out to be untrue. -->
The student has not yet personally reviewed the generated code, workbook and report; no understanding is asserted on the student's behalf.

Signed: pending — not signed by the assistant
Date: 2026-12-11
