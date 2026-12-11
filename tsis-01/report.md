# TSIS #01 — Report: Vibe-Coded Personal Website

**Name:** Bakhytzhan Amir
**Group:** MON 16:00-19:00
**Date:** 2026-12-11

**Authorship:** the Claude Code agent (model `claude-opus-5-5`) did this TSIS at the student's request: the site, the design files and the tests, and it drafted this report. The README says the requirements, the privacy classification, the design decisions, the test verdicts, the review decisions and the reflection must be the student's own judgement. So every one of those parts is marked as an AI draft that the student must review, rewrite where needed and be able to defend. Nothing here is signed on the student's behalf (see `AI_USAGE.md`).

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Vibe-coding platform and plan (`free` and its name) | Claude Code (desktop app), used under the student's existing plan; nothing was bought for this TSIS |
| Assistant (tool) | Claude Code: the main session, plus subagents for the first version, planning, testing and review (see `ai-evidence.md`) |
| Exact model (with its version, or `not displayed`) | claude-opus-5-5 (main session and the builder subagent); claude-sonnet-5-5 (planning, testing and review subagents) |
| Stack (HTML/CSS/JS, PHP, React…, and any CSS framework) | static HTML5, one hand-written CSS file and vanilla JavaScript; no framework, no build step, no dependencies |
| Languages of the site (Kazakh, Russian, English; a mother tongue in place of one: say which) | Kazakh, Russian, English |
| Hosting (InfinityFree, the subdomain) | InfinityFree free hosting, folder `/portfolio/` of the student's existing free subdomain `bamirresume.page.gd`. The planned new subdomain `w1dyy-portfolio.free.nf` could not be added on 2026-12-11: the panel showed "Failed to retrieve subdomain options" during InfinityFree's 502 outage that day |

---

## 2. Task 1 — requirements baseline and Agile plan

### 2.1 Baseline

| | |
| --- | --- |
| Target audience | classmates, teachers of the KBTU course, and possible internship contacts who want a short, honest overview of the student |
| User goals | learn who the student is and what they study; see the course work with accurate descriptions; reach the student without needing a phone number or e-mail; read it in Kazakh, Russian or English |
| Scope | four static pages (Home, Learning, Projects, Contact), each in three languages, with a language switch, a contact form that validates input, and a privacy statement |
| Constraints | free InfinityFree hosting (static files and PHP only; no outgoing mail on the free plan); no money spent; no student ID, phone, address, grades or documents; finished by 11 December 23:59 |
| Risks | InfinityFree outage (502 errors reported on launch day); DNS delay for new subdomains; AI-generated text that overstates the student; untranslated strings; a form that loses or exposes messages |
| Exclusions | no login, no database, no blog, no photographs of the student or of anyone else, no grades, no high school or hobbies (the student chose a minimal profile) |

### 2.2 Requirements

At least 8 functional requirements:

| ID | Functional requirement |
| --- | --- |
| FR-01 | Every page has a header with the site name and navigation to Home, Learning, Projects and Contact. |
| FR-02 | Every page has a language switch with Қазақша, Русский and English. |
| FR-03 | Switching the language keeps the visitor on the same page and remembers the choice on the next pages. |
| FR-04 | The Home page says who the student is (name, KBTU student, the course) in two or three sentences. |
| FR-05 | The Learning page lists the course and the topics learned, each with an accurate one-line description. |
| FR-06 | The Projects page lists the course assignments with what each one did, its stack and a link to its pull request. |
| FR-07 | The Contact page has a form (name, topic, message) that validates input and shows errors in the selected language. |
| FR-08 | A valid form opens a pre-filled GitHub issue for the visitor to send. Nothing is stored on the website. |
| FR-09 | Every page shows a short privacy statement in the footer, and the Contact page the full one. |
| FR-10 | An unknown address shows a friendly 404 page in the three languages, with a link home. |

At least 6 non-functional requirements. **Quality:** responsiveness, usability, accessibility,
privacy, security, performance, maintainability: all seven covered between them.

| ID | Quality | Non-functional requirement (measurable) |
| --- | --- | --- |
| NFR-01 | responsiveness | layouts work from 320 px to 1920 px wide with no horizontal scrolling; the navigation collapses into a menu button below 720 px |
| NFR-02 | usability | any page is reachable from any other in one click, and the current page and language are highlighted in the header |
| NFR-03 | accessibility | semantic landmarks, one h1 per page, labels for every form field, visible focus, text contrast at least 4.5:1 (WCAG 2.1 AA), and motion turned off under prefers-reduced-motion |
| NFR-04 | privacy | no student ID, phone, address, grades, documents or photographs; no analytics, cookies or third-party trackers; only localStorage for the language choice |
| NFR-05 | security | served over HTTPS only; no secrets in the source; form input validated by length and characters and never inserted as HTML; external links use rel="noopener noreferrer" |
| NFR-06 | performance | each page under 150 KB in total with no external requests except the GitHub links; Lighthouse performance at least 90 on desktop |
| NFR-07 | maintainability | texts live in one file per language (lang/kk.json, ru.json, en.json), not in three copies of each page; one CSS file and one JS file; site/AGENTS.md describes the conventions |

### 2.3 User stories and acceptance criteria

At least 6 stories:

| ID | As a … I want … so that … |
| --- | --- |
| US-01 | As a teacher I want to see in a few seconds who the student is and what they study, so that I can match the site to the student at the defence. |
| US-02 | As a Kazakh-speaking visitor I want to read the whole site in Kazakh, so that I do not have to switch to another language. |
| US-03 | As a visitor on a phone I want the pages to fit my screen and the menu to open with one tap, so that I can read without zooming. |
| US-04 | As a classmate I want to see the course projects with an honest description and a link to the code, so that I can see what was actually built. |
| US-05 | As a visitor I want to send a short message without needing the student's phone or e-mail, so that I can get in touch safely. |
| US-06 | As a visitor who switched language I want to stay on the page I was reading, so that I do not get lost. |
| US-07 | As a keyboard or screen-reader user I want labelled controls and visible focus, so that I can use every page without a mouse. |

At least one criterion per story, in Given / When / Then:

| ID | Story | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-01 | US-01 | a visitor opens the public URL | the Home page loads | the h1 shows the student's name and the first paragraph says KBTU student and the course, with no placeholder text |
| AC-02 | US-02 | a visitor is on any page in English | they choose Қазақша in the switch | every navigation label, heading, paragraph, button, form message and the page title are in Kazakh, and the html lang attribute is kk |
| AC-03 | US-03 | a phone screen 375 px wide | any page is opened | there is no horizontal scroll, the menu button opens the navigation, and the text is readable without zoom |
| AC-04 | US-04 | a visitor opens the Projects page | they read a project card | it names the assignment, what it did, its stack and a working link to its pull request on GitHub |
| AC-05 | US-05 | a visitor on the Contact page | they submit the form with an empty name or a message under 10 characters | the form is not sent and an error message in the current language appears next to the field |
| AC-06 | US-05 | a visitor on the Contact page | they submit a valid name, topic and message | a new tab opens a pre-filled GitHub issue form, and the page says nothing was stored |
| AC-07 | US-06 | a visitor reading the Projects page in English | they switch to Русский | they stay on the Projects page, now in Russian, and the next page they open is also in Russian |
| AC-08 | US-07 | a keyboard-only visitor | they press Tab through the Contact page | focus is always visible, each field has a label, and the form can be submitted with Enter |

### 2.4 Backlog

**Priority:** `must`, `should` or `could`. **Iteration:** 1, 2, … (at least two).

| Item | Stories / requirements | Priority | Iteration | Status |
| --- | --- | --- | --- | --- |
| Requirements, content inventory and privacy decisions | all; §3 | must | 1 | done (CP1) |
| Sitemap, wireframes, UML, architecture | FR-01–FR-03, NFR-07 | must | 1 | done (CP2) |
| First version: four pages, shared header and footer, CSS | US-01, US-04; FR-01, FR-04–FR-06 | must | 1 | done (CP3) |
| Language switch that keeps the page; kk, ru, en texts | US-02, US-06; FR-02, FR-03 | must | 1 | done (CP3) |
| Contact form with translated validation | US-05; FR-07, FR-08 | must | 2 | done (CP4) |
| Mobile menu, focus styles, reduced motion | US-03, US-07; NFR-01, NFR-03 | must | 2 | done (CP4) |
| 404 page, privacy statement | FR-09, FR-10; NFR-04 | should | 2 | done (CP4) |
| Tests, agentic review and corrections | §7, §8 | must | 2 | done (CP4) |
| Deploy to InfinityFree, deployed checks, tag | §9 | must | 2 | done (CP5) |
| LinkedIn link, hobbies and plans sections | US-05 | could | 3 | not started: the student chose a minimal profile and gave no LinkedIn URL |

### 2.5 Checkpoints

The commit you pushed for each checkpoint, and what changed since the previous one. *Questions asked*
is optional: a question you asked me, and the answer, if any.

| Checkpoint | Date | Commit | Questions asked | What changed |
| --- | --- | --- | --- | --- |
| CP1 Requirements | 2026-12-11 | (CP1 commit) | none | baseline, 10 FR, 7 NFR, 7 stories, 8 criteria, backlog, content inventory and privacy decisions, before any code |
| CP2 Design | 2026-12-11 | (CP2 commit) | none | sitemap, desktop and mobile wireframes (PlantUML salt), use-case and component diagrams, architecture with the language-switching mechanism, two decisions, reuse list |
| CP3 Prototype | | | | |
| CP4 Quality | | | | |
| CP5 Launch | | | | |

---

## 3. Task 2 — content, privacy and ethics

### 3.1 Content inventory

Every page section, photograph, icon, certificate or external item. **kk / ru / en:** `yes` when that
language version exists (`n/a` for an image without text).

| Item | kk | ru | en | Source and owner | Licence or permission |
| --- | --- | --- | --- | --- | --- |
| Home: name, KBTU student, the course | yes | yes | yes | the student; text written in this TSIS | own content |
| Learning: the course and the topics learned | yes | yes | yes | the student; the topics come from the course's practice and SIS handouts | own content |
| Projects: six course assignments with links | yes | yes | yes | the student's own pull requests in W1dyy/se-practice | own work; the descriptions say the AI assistance that the course allows |
| Contact form and its validation messages | yes | yes | yes | the student; written in this TSIS | own content |
| Privacy statement | yes | yes | yes | the student; written in this TSIS | own content |
| 404 page | yes | yes | yes | the student | own content |
| Logo mark "BA" (inline SVG, text-based) and favicon | n/a | n/a | n/a | made in this TSIS from the student's initials | own work |
| Link to github.com/W1dyy | n/a | n/a | n/a | GitHub, the student's public profile | a link only, nothing copied |
| System fonts (no web fonts) | n/a | n/a | n/a | the visitor's operating system | nothing downloaded or redistributed |

### 3.2 Personal details

**Decision:** `public`, `private` (behind real authentication) or `omitted`. At least one `omitted`.

| Detail | Decision | Why |
| --- | --- | --- |
| Full name (Bakhytzhan Amir) | public | needed so teachers and classmates can match the site to the student |
| University (KBTU) and the course | public | the purpose of the site; already public in the course repository |
| GitHub username W1dyy | public | the contact method and the home of the projects; already public |
| Student ID | omitted | forbidden by the brief; also kept out of the subdomain |
| Personal e-mail address | omitted | a personal Gmail would attract spam and is not needed: the form and GitHub cover contact |
| Phone number and home address | omitted | forbidden by the brief and never needed |
| Grades, transcripts and certificates | omitted | forbidden by the brief |
| Photograph of the student | omitted | not required, and the student did not choose to publish one |
| High school, hobbies, achievements and future plans | omitted | the student chose a minimal profile for now (backlog item, iteration 3) |
| Information about other people | omitted | no classmate, teacher or reviewer is named or shown, so no permission is needed |

### 3.3 Privacy and ethical risks

| Risk | What could go wrong on my site | What I did about it |
| --- | --- | --- |
| Oversharing | a generated "About me" invents hobbies, a hometown or a birthday, or the form publishes a visitor's private data | only the facts in §3.2 marked public are on the site; the form warns that a GitHub issue is public and asks visitors not to include personal data |
| Copyright | a template, photograph, icon set or font is copied without a licence | no template, photograph, icon font or web font is used: the CSS, the SVG logo and all texts were written in this TSIS (§4.5) |
| False claims | the site says the student built the projects alone, won an award or knows a technology they did not use | every project card names what the assignment did and says it was built with the AI assistance the course allows; no awards, grades or skill levels are claimed |
| Bias in generated text | AI text uses inflated or stereotyped wording ("passionate rock-star developer"), or the Kazakh text is a literal machine translation | plain factual sentences only; the three languages are checked side by side with the same structure (§6.2), and inflated adjectives were removed |
| Account security | someone takes over the InfinityFree or GitHub account and changes the site | no credentials in the repository; the student logs in to InfinityFree and GitHub personally; the source is in Git, so the site can be restored from the release tag |

### 3.4 Contact method

<!-- The method, and why it exposes no unnecessary personal data. Write below this line -->
Two ways, and neither publishes a phone number or e-mail address: a link to the public GitHub profile github.com/W1dyy, and a contact form. The form checks its fields in the browser, then opens a pre-filled GitHub issue in the student's public repository, and the visitor decides whether to send it. The website itself stores nothing and has no server code. The form says that an issue is public, so visitors should not include personal data. A LinkedIn link was considered (backlog, iteration 3), but no URL was provided.

---

## 4. Task 3 — software design and UML

### 4.1 Sitemap and wireframes

```text
bamirresume.page.gd/portfolio/          (every page: header, language switch, footer with privacy note)
├── index.html       Home      – name, KBTU student, the course, links to the other pages
├── learning.html    Learning  – the course and the topics learned, one line each
├── projects.html    Projects  – six course assignments: what each did, stack, pull request link
├── contact.html     Contact   – GitHub link, contact form (opens a GitHub issue), full privacy statement
└── 404.html         Not found – three languages, link back home
Language: ?lang=kk|ru|en on any page, remembered in localStorage; default en
```

| Wireframe | File in `design/` |
| --- | --- |
| Desktop | `design/wireframe-desktop.puml` (PlantUML salt) |
| Mobile | `design/wireframe-mobile.puml` (PlantUML salt) |

### 4.2 Diagrams

| Diagram | Kind | File in `design/` |
| --- | --- | --- |
| Behaviour | use-case | `design/use-case.puml` |
| Structure | component | `design/components.puml` |

### 4.3 Architecture

| | |
| --- | --- |
| Page or component structure | five static HTML pages that share one header, one footer, one CSS file (`css/style.css`) and one script (`js/app.js`); each text element carries a `data-i18n` key |
| Navigation | a header nav with four links on every page; the current page is marked with `aria-current="page"`; below 720 px a menu button toggles the nav (`aria-expanded`) |
| Language switching | three buttons (Қазақша, Русский, English). `js/app.js` loads `lang/<code>.json` and replaces the text of every `data-i18n` element, the `<title>`, the meta description and `<html lang>`. The choice goes into localStorage and the `?lang=` query, so the same page reloads in the new language and later pages keep it |
| Storage | none on a server: no database, no PHP. Only the visitor's language code in localStorage. The form's text goes into a GitHub issue URL that the visitor chooses to send |

### 4.4 Design decisions

At least two.

| # | Decision | Alternative considered | Trade-off |
| --- | --- | --- | --- |
| 1 | texts in three JSON files, applied by a small script | three folders of static pages (/kk/, /ru/, /en/) | one place per language, so a fact is changed once and the structure cannot drift between languages; but the page needs JavaScript, and the first paint is English until the JSON loads (mitigated: English is in the HTML as the fallback) |
| 2 | the contact form opens a pre-filled GitHub issue | a PHP mail form on InfinityFree, or a third-party form service | free InfinityFree blocks outgoing mail, and a form service needs an account and stores visitors' data elsewhere; but the visitor needs a GitHub account, and the message is public (said on the form) |

### 4.5 Reused components

A template, a CSS framework, an icon set, a font, a library. Write `none` in the first cell if there
is none.

| Component | Where it is used | Licence |
| --- | --- | --- |
| none | no template, CSS framework, icon set, web font or library: the CSS, the inline SVG logo and the script were written in this TSIS; fonts are the visitor's system fonts | n/a |
| PlantUML (tool only, not shipped) | to write the diagrams in `design/` | GPL; nothing from it is in `site/` |

---

## 5. Task 4 — vibe-coded implementation

### 5.1 The first version

**First usable output, committed unchanged:** (the commit hash)

The exact initial prompt:

```text
(paste here)
```

### 5.2 Clean-up of the generated code

What you looked for, and what you found and removed. `none found` is a result when you say how you
looked.

| Looked for | What I found and removed |
| --- | --- |
| Unused code | |
| Placeholder text | |
| Fabricated claims | |
| Exposed secrets | |
| Unnecessary packages | |

---

## 6. Task 5 — the three-language experience

### 6.1 Essential elements in every language

At least eight rows. **Kind:** `navigation`, `button`, `validation`, `metadata` or `content`: the
first four each at least once. Use the columns of your three languages.

| Element | Kind | Kazakh | Russian | English |
| --- | --- | --- | --- | --- |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |

### 6.2 Review and encoding

| | |
| --- | --- |
| How I reviewed the translations (and which tools assisted) | |
| How the switch keeps the visitor on the same page | |
| `lang` attribute per language | |
| UTF-8 and Kazakh letters checked on the deployed site | |

---

## 7. Task 6 — testing, security and quality

### 7.1 Traceability

Every acceptance criterion from §2.3. **Result:** `PASS` or `FAIL`.

| Criterion | Requirement(s) | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | | | |
| AC-02 | | | |
| AC-03 | | | |
| AC-04 | | | |
| AC-05 | | | |
| AC-06 | | | |

### 7.2 Executed tests

At least 12. **Category:** navigation, language switching, responsive layout, links, forms,
accessibility, browser compatibility, error handling, deployed-site: all nine at least once.
**Result:** `PASS` or `FAIL`, as observed.

| ID | Category | Steps | Expected | Observed | Result | Environment |
| --- | --- | --- | --- | --- | --- | --- |
| T-01 | | | | | | |
| T-02 | | | | | | |
| T-03 | | | | | | |
| T-04 | | | | | | |
| T-05 | | | | | | |
| T-06 | | | | | | |
| T-07 | | | | | | |
| T-08 | | | | | | |
| T-09 | | | | | | |
| T-10 | | | | | | |
| T-11 | | | | | | |
| T-12 | | | | | | |

### 7.3 Automated checks

The tool, what it checked, and its real output or score.

| Tool | What it checked | Result |
| --- | --- | --- |
| | | |

```text
(paste here)
```

### 7.4 Manual user test

With at least one other person. Their role, not their name.

| Tester (role) | What they tried | What they found | What I corrected |
| --- | --- | --- | --- |
| | | | |

### 7.5 Security and dependability

| Area | Status | Evidence |
| --- | --- | --- |
| HTTPS | | |
| Input validation | | |
| Secret handling | | |
| Authentication (`none`, or the threat model) | | |
| Graceful failure | | |
| Backup of source files | | |

---

## 8. Task 7 — AI workflow and agentic review

### 8.1 Context engineering

What the assistant received, instead of a vague prompt.

| Context | How I gave it |
| --- | --- |
| Requirements | |
| Repository map | |
| Constraints | |
| Relevant files | |

### 8.2 The agentic review

The prompt you sent the reviewing agent, exactly. It reviews the code against your requirements,
security, accessibility and maintainability.

```text
(paste here)
```

### 8.3 Suggestions and decisions

At least 3 `accepted`, 1 `corrected` (accepted after you fixed it) and 1 `rejected`.

| # | Suggestion | Decision | Reason | Evidence |
| --- | --- | --- | --- | --- |
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

---

## 9. Task 8 — deployment and launch

### 9.1 Launch record

| | |
| --- | --- |
| Public URL (https://…) | |
| Final commit | |
| Release tag | |
| Launch date | |
| Hosting limitations | |
| Known limitations | |

### 9.2 Checks on the deployed site

**Result:** `PASS` or `FAIL`, on the public URL.

| Check | Result | Note |
| --- | --- | --- |
| Every language | | |
| Every navigation path | | |
| Every asset (images, fonts, styles) | | |
| Every form | | |
| Mobile layout | | |

### 9.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |

---

## 10. Reflection

<!-- 400-600 words, in your own words, without the assistant: what changed from the first prompt to
     launch, what you verified, the remaining limitations, and the next improvement.
     Worthless: "Vibe coding was fun and the AI built my website quickly."
     Worth everything: "The first output had one HTML file per language, three copies of every
     section; T-04 failed when I changed my major in one of them. Moving the texts into
     lang/kk.json, ru.json and en.json made ..." -->

<!-- Write your reflection below this line -->
