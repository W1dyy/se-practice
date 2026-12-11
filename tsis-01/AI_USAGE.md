# AI Usage Disclosure — TSIS #01

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced. Every claim on your website is yours.

| Tool / platform | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude Code, builder subagent | claude-opus-5-5 | first version (Task 4), from the exact prompt in report §5.1 | every file in `site/` as first committed |
| Claude Code, read-only review subagent | claude-sonnet-5-5 | agentic review (Task 7) | none (read-only) |
| Claude Code, builder subagent and main session | claude-opus-5-5 | the Kazakh and Russian texts in `site/lang/kk.json` and `ru.json` | `site/lang/*.json` |
| Claude Code, main session (plus planning and testing subagents on claude-sonnet-5-5) | claude-opus-5-5 | the rest of the TSIS at the student's request: requirements and privacy drafts, design files, the fixes after review, tests, the deploy through the InfinityFree File Manager, report.md, ai-evidence.md, this file, submission.yml, commits and the PR | `report.md`, `ai-evidence.md`, `design/`, `evidence/`, `site/`, `submission.yml` |

**I used only free plans and free tokens; I bought no subscription, host or domain:** no — nothing was bought for this TSIS and the hosting is the free InfinityFree plan, but Claude Code is not a free plan (it is the student's existing plan); see report §9.3, check L1

**Every fact about me on the website is true, and I checked every sentence the AI wrote about me:** yes — the agent kept to the facts the student allowed (name, KBTU, the course, the PR titles); the student still has to read every sentence before the defence

**No student ID, home address, phone number, grades or documents are published:** yes

**I have permission for every photo or detail about another person on the site:** yes — there is none

**I reviewed every translation myself; automated translation only assisted:** no — the agent wrote and cross-checked the Kazakh and Russian texts; the student has not reviewed them yet

**Every important finding of the agentic review was verified by me before I acted on it:** yes — verified by the Claude Code main session against the files and the running page, not yet by the student personally

**The requirements, the privacy decisions, the design decisions, the test verdicts, the review
decisions and the reflection are my own judgement, written by me:** no — the agent drafted all of them at the student's request; each is marked as a draft and must be rewritten by the student, or the README scores it Not met

**Every prompt and response in ai-evidence.md is pasted unedited, and every test result in report.md
was observed:** yes

**No credentials of any kind (hosting, e-mail, platform, test accounts) are anywhere in `tsis-01/`:** yes — the student logged in to InfinityFree and GitHub personally; the deploy used the File Manager in that session, never FTP credentials

**Anything I accepted from the AI without fully understanding it:**
<!-- Name the file and the part. You will be asked to explain your code at the defence. -->
The student has not yet read `site/js/app.js`, `site/css/style.css` and `site/.htaccess`; they must be able to explain the language switch, the form validation and the HTTPS rule at the defence.

Signed: pending — not signed by the assistant
Date: 2026-12-11
