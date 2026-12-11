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
| CP1 Requirements | 2026-12-11 | 3b84f55 | none | baseline, 10 FR, 7 NFR, 7 stories, 8 criteria, backlog, content inventory and privacy decisions, before any code |
| CP2 Design | 2026-12-11 | 326343e | none | sitemap, desktop and mobile wireframes (PlantUML salt), use-case and component diagrams, architecture with the language-switching mechanism, two decisions, reuse list |
| CP3 Prototype | 2026-12-11 | e95e06c, 45f4363 | none | the first AI output committed unchanged (e95e06c), the initial prompt in §5.1, the clean-up in §5.2; checked locally with `python -m http.server`; risks seen: the 404 page under deep URLs, a pop-up blocker on the form, InfinityFree's outage |
| CP4 Quality | 2026-12-11 / 12 | dd99d94, 218eb02, da6c505 | none | review fixes (404 base, fallback issue link, security headers, privacy wording, kk wording), refactor of the issue URL into data-issue-url, the debugging fix for the pop-up message, 13 executed tests, the six AI exchanges |
| CP5 Launch | 2026-12-12 | 6bfce7b (release), report commits after it | none | deployed to InfinityFree through the File Manager after midnight (after the 11 December deadline), deployed checks, the privacy text corrected for the host's __test cookie, screenshots, tag, reflection draft |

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

**First usable output, committed unchanged:** e95e06c (`tsis-01: first AI output, unchanged`). A Claude Code builder subagent (claude-opus-5-5) wrote it into a scratch folder, and it was copied into `site/` byte for byte (`diff -r` showed no difference). Its full reply is Exchange 2 in `ai-evidence.md`.

The exact initial prompt (only the long local folder path shortened to `<scratch>`):

```text
Build the first version of a student's personal website. Write files ONLY inside this folder (create it): <scratch>\tsis\first\site
Do not touch any other folder, do not run git, do not install anything, do not use the network. When done, reply with the file list and a short note of anything you were unsure about.

REQUIREMENTS (from the report, section 2, CP1):
- Static site: HTML5 + ONE css file (css/style.css) + ONE script (js/app.js). No framework, no CDN, no web fonts, no build step. Hosted on InfinityFree (static, Apache) in the folder /portfolio/ of a domain, so use RELATIVE links only.
- Pages: index.html (Home), learning.html (Learning), projects.html (Projects), contact.html (Contact), 404.html. Each page: <meta charset="utf-8">, viewport meta, a <title> and meta description, header with a text logo "BA" (inline SVG with title) and the name, nav to the four pages (aria-current="page" on the current one), a language switch with three buttons Қазақша / Русский / English, <main> with exactly one h1, and a footer with a one-line privacy note and a link to https://github.com/W1dyy.
- Three languages: Kazakh (kk), Russian (ru), English (en). ALL visible texts, the <title>, the meta description, button labels, form labels, validation messages and the 404 text live in lang/kk.json, lang/ru.json, lang/en.json with IDENTICAL keys. HTML elements carry data-i18n="key" (and data-i18n-attr for placeholder/aria-label where needed). The English text is also written directly in the HTML as the fallback.
- js/app.js: pick the language from ?lang= in the URL, else localStorage "lang", else "en"; fetch lang/<code>.json; replace texts; set document.documentElement.lang, document.title and the meta description; mark the active language button (aria-pressed). Clicking a language button saves it to localStorage and updates the ?lang= query with history.replaceState WITHOUT leaving the page; internal nav links keep working because the choice is in localStorage. If fetch fails, keep the English fallback silently.
- Mobile: below 720px the nav collapses behind a "Menu" button with aria-expanded and aria-controls. No horizontal scroll from 320px to 1920px. Body text 16px or more.
- Accessibility: a skip link to main, visible focus (2px outline), labels for every form field, contrast at least 4.5:1, animations only under prefers-reduced-motion: no-preference.
- Contact form (contact.html): fields name (required, 2-60 chars, letters, spaces, hyphen, apostrophe in any alphabet), topic (select: question / feedback / collaboration), message (required, 10-1000 chars). Validate on submit in JS (novalidate on the form), show the error next to each field in the current language (aria-describedby, aria-invalid), focus the first invalid field. On valid input, open in a new tab https://github.com/W1dyy/se-practice/issues/new with title "[Website] <topic>: <name>" and body = the message, all URL-encoded, and show a status line saying a GitHub issue form was opened and nothing was stored on this site. The form must say, before submitting, that GitHub issues are public so no personal data should be included, and that a GitHub account is needed.
- Privacy statement (full text on contact.html, short in every footer): no cookies, no analytics or trackers, only the language choice is saved in your browser's localStorage, no personal data collected; messages go to GitHub only if you send them.
- 404.html with a link back to index.html, also translated. Add a .htaccess with "ErrorDocument 404 /portfolio/404.html" and rules to force HTTPS.
- No external requests except links to github.com. External links: target="_blank" rel="noopener noreferrer".

CONTENT (truthful, minimal; do NOT invent anything else: no hobbies, no hometown, no high school, no skills levels, no awards, no photos, no e-mail, no phone):
- Name: Bakhytzhan Amir. Student at KBTU (Kazakh-British Technical University). Course: AI-Driven Software Engineering (Fall 2026). GitHub: W1dyy.
- Learning page: topics from the course assignments, one line each: requirements engineering; testing AI-generated code; fixing and improving a buggy codebase; risk review and refactoring; agentic code review (an AI agent reviews, a human verifies); code-based versus low-code builds of the same feature; team workflow on GitHub (issues, branches, pull requests, review, merge gate); security assessment (threat model, SAST, DAST, SCA).
- Projects page, six cards, each with title, one-line description, stack, and a link "View pull request" to https://github.com/W1dyy/se-practice/pull/<n>:
  #11 SIS 04 — Room catalog and refactoring: a room catalog feature and refactoring of the room-booking code. Stack: TypeScript.
  #12 Week 11 — Explain availability and agentic review: availability results explained with reason codes and messages, reviewed by an AI agent. Stack: React, TypeScript, Vitest.
  #13 Week 12 — Code-based vs low-code: the same booking feature in React/TypeScript and in a spreadsheet, compared. Stack: React, TypeScript, Excel.
  #14 SIS 05 — Repository customization and risk governance: instruction files for coding agents and a risk register for the repository. Stack: Markdown, Git.
  #18 Week 13 — Team workflow: two issues, a branch, a pull request with review and a merge gate, and a regression test for 121-minute bookings. Stack: React, TypeScript, Vitest, GitHub.
  #19 SIS 06 — Club Seats, code vs low-code: a seat-reservation feature in plain JavaScript and in Excel, with an agentic code review and a security assessment. Stack: JavaScript, Node test runner, Excel.
  Add one sentence on the page: these are course assignments built with the AI assistance the course allows (level D), each disclosed in its pull request.
- Home: h1 = the name; lead: student at KBTU, taking AI-Driven Software Engineering; this site shows what I learn and build in the course; links to Learning, Projects, Contact.

DESIGN (from the wireframes, CP2): a "blueprint" look of your own: dark navy background with a faint grid, off-white text, one amber accent; cards with thin dashed borders like engineering drawings; header sticky; content max-width about 1100px; three-column cards on desktop, one column on mobile. Make it original, not a known template.

Write correct, natural Kazakh (with ә, ғ, қ, ң, ө, ұ, ү, һ, і) and Russian. Also write site/README.md (what it is, how to run locally with `python -m http.server`, how to deploy by uploading the files to htdocs/portfolio/ in the InfinityFree File Manager, licences: all own work) and site/AGENTS.md (scope, commands, conventions such as data-i18n keys and identical JSON keys, acceptance criteria AC-01..AC-08 summarised).
```

### 5.2 Clean-up of the generated code

What you looked for, and what you found and removed. `none found` is a result when you say how you
looked.

| Looked for | What I found and removed |
| --- | --- |
| Unused code | read every file and ran `tests/site_checks.py` (every `data-i18n` key used, every link resolves). Kept on purpose: the hidden `.i18n-strings` block in contact.html (the script's English fallback for form messages). Nothing unused was found |
| Placeholder text | grep for lorem, ipsum, John Doe, TODO, XXX in `site/`: none found. Removed one generated promise that the page did not keep: the Home card said the Learning topics come "one line each" (kk, ru, en) |
| Fabricated claims | checked every sentence about the student against §3.2: only name, KBTU, the course, Fall 2026, GitHub W1dyy and the six PR titles. No skills, awards or hobbies were invented. Each project card was compared with its pull request title; the Projects page says the AI assistance the course allows |
| Exposed secrets | grep for key-like strings, `.env`, passwords and tokens, and the course checker's W2 and W3: none. The site has no server code and no keys |
| Unnecessary packages | none: no package.json, no CDN, no framework, no web font; the only external URLs are links to github.com |

---

## 6. Task 5 — the three-language experience

### 6.1 Essential elements in every language

At least eight rows. **Kind:** `navigation`, `button`, `validation`, `metadata` or `content`: the
first four each at least once. Use the columns of your three languages.

| Element | Kind | Kazakh | Russian | English |
| --- | --- | --- | --- | --- |
| Main menu: Home / Learning / Projects / Contact | navigation | Басты бет / Оқу / Жобалар / Байланыс | Главная / Обучение / Проекты / Контакты | Home / Learning / Projects / Contact |
| Mobile menu button | button | Мәзір | Меню | Menu |
| Contact form submit button | button | GitHub issue формасын ашу | Открыть форму GitHub issue | Open GitHub issue form |
| Empty name error | validation | Атыңызды жазыңыз. | Введите имя. | Please enter your name. |
| Message length error | validation | Хабарлама 10 бен 1000 таңба аралығында болуы керек. | Сообщение должно содержать от 10 до 1000 символов. | The message must be 10 to 1000 characters long. |
| Projects page title | metadata | Жобалар — Bakhytzhan Amir | Проекты — Bakhytzhan Amir | Projects — Bakhytzhan Amir |
| Home meta description | metadata | Bakhytzhan Amir — ҚБТУ студентінің жеке сайты: AI-Driven Software Engineering курсында не үйреніп, не жасап жүргенім. | Личный сайт Bakhytzhan Amir, студента КБТУ: чему я учусь и что создаю на курсе AI-Driven Software Engineering. | Personal website of Bakhytzhan Amir, a KBTU student: what I learn and build in the AI-Driven Software Engineering course. |
| Home lead sentence | content | Мен ҚБТУ (Қазақстан-Британ техникалық университеті) студентімін, AI-Driven Software Engineering курсында оқимын. | Я студент КБТУ (Казахстанско-Британского технического университета) и прохожу курс AI-Driven Software Engineering. | I am a student at KBTU (Kazakh-British Technical University), taking the course AI-Driven Software Engineering. |
| Privacy: cookies | content | Сайттың өзі cookie орнатпайды. Тегін InfinityFree хостингі боттарды бұғаттау үшін бір техникалық cookie, __test, қосады. | Сам сайт не устанавливает cookie. Бесплатный хостинг InfinityFree добавляет один технический cookie, __test, чтобы блокировать ботов. | The site itself sets no cookies. The free host InfinityFree adds one technical cookie, __test, to block bots. |
| 404 heading | content | Бет табылмады | Страница не найдена | Page not found |

### 6.2 Review and encoding

| | |
| --- | --- |
| How I reviewed the translations (and which tools assisted) | the builder agent wrote kk and ru; the review agent read both (Russian: no error found; Kazakh: two suggestions, one taken); the main session compared the three JSON files key by key (`tests/site_checks.py`: identical keys, no empty values, Kazakh letters present). **The student has not yet reviewed them as a native speaker; that review is still owed** |
| How the switch keeps the visitor on the same page | the buttons do not navigate: `js/app.js` loads `lang/<code>.json`, replaces the texts in place, sets `?lang=` with `history.replaceState`, and stores the code in localStorage, so later pages open in the same language (observed: Projects → Русский → Contact opened in Russian) |
| `lang` attribute per language | `<html lang="en">` in the HTML; the script sets `kk`, `ru` or `en`; observed on the deployed site: `lang="kk"` on projects.html?lang=kk, `lang="ru"` on contact.html?lang=ru |
| UTF-8 and Kazakh letters checked on the deployed site | yes, 2026-12-12: `<meta charset="utf-8">`, the host sends `text/html; charset=UTF-8`, `document.characterSet` is UTF-8, and ә, ғ, қ, ң, ө, ұ, ү, і render correctly (evidence/lang-kk.jpg) |

---

## 7. Task 6 — testing, security and quality

### 7.1 Traceability

Every acceptance criterion from §2.3. **Result:** `PASS` or `FAIL`.

| Criterion | Requirement(s) | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | FR-04, FR-01 | T-01, T-12 | PASS |
| AC-02 | FR-02, FR-03 | T-02 | PASS |
| AC-03 | NFR-01 | T-04, T-05 | PASS |
| AC-04 | FR-06 | T-06 | PASS |
| AC-05 | FR-07 | T-08 | PASS |
| AC-06 | FR-08 | T-09 | PASS |
| AC-07 | FR-03 | T-03 | PASS |
| AC-08 | NFR-03 | T-10 | PASS |

### 7.2 Executed tests

At least 12. **Category:** navigation, language switching, responsive layout, links, forms,
accessibility, browser compatibility, error handling, deployed-site: all nine at least once.
**Result:** `PASS` or `FAIL`, as observed.

| ID | Category | Steps | Expected | Observed | Result | Environment |
| --- | --- | --- | --- | --- | --- | --- |
| T-01 | navigation | local 1280 px: open index.html, click Learning, Projects, Contact, then the brand link | each page loads; the clicked link has aria-current="page"; the brand returns home | all four pages loaded; aria-current on the current link (read from the DOM: "Контакты" on contact.html) | PASS | local, Chromium-based pane |
| T-02 | language switching | on projects.html (en) click Қазақша; read h1, nav, title, html lang, meta description | Kazakh everywhere, lang=kk, URL ?lang=kk, Қазақша aria-pressed=true | h1 Жобалар, nav Басты бет / Оқу / Жобалар / Байланыс, title "Жобалар — Bakhytzhan Amir", lang kk, Kazakh description, aria-pressed true | PASS | local |
| T-03 | language switching | projects.html in kk: click Русский, then Contact in the nav | stay on projects.html?lang=ru with h1 Проекты; Contact opens in Russian | projects.html?lang=ru, h1 Проекты, lang ru; contact.html opened with h1 Контакты, nav in Russian, localStorage lang=ru | PASS | local |
| T-04 | responsive layout | 375 px: open contact.html and (deployed) learning.html; check scrollWidth, menu button, nav, font size | no horizontal scroll, menu button shown, nav hidden, body 16 px | scrollWidth 375 = width 375 on both; menu button display flex; nav display none; body 16px | PASS | local and deployed, 375×812 emulation |
| T-05 | responsive layout | 375 px contact.html: tap Мәзір, then press Escape | menu opens with aria-expanded=true and shows four links; Escape closes it | aria-expanded true, Басты бет / Оқу / Жобалар / Байланыс visible; after Escape the list was hidden again | PASS | local, 375×812 |
| T-06 | links | projects.html: count the cards and read each link | 6 cards, links to pull/11, 12, 13, 14, 18, 19 with target _blank and rel noopener noreferrer | 6 cards with those six hrefs; tests/site_checks.py confirmed rel on every external link; all six PRs exist in W1dyy/se-practice (GitHub API list) | PASS | local + GitHub API |
| T-07 | links | run tests/site_checks.py; on the deployed site fetch every page, CSS, JS and lang file | 0 broken internal links; every file 200 | site_checks: 265 passed, 0 failed; deployed: all 11 files 200 with the same byte length as the repository | PASS | local script + deployed |
| T-08 | forms | contact.html in kk: submit the empty form | no tab opens; Kazakh errors under name and message; aria-invalid; focus on name | "Атыңызды жазыңыз." and "Хабарлама жазыңыз.", aria-invalid on name and message, focus moved to name | PASS | local, 375 px |
| T-09 | forms | contact.html in en: name Әлия-Нұр, topic Feedback, message "Hello, nice site!", submit with Enter | pre-filled GitHub issue URL; status line; nothing stored | issue URL with title [Website] Feedback: Әлия-Нұр and the body; the pane blocked the pop-up, so the fallback link appeared with the same URL (this led to the debugging fix, Exchange 4); no cookie on localhost | PASS | local |
| T-10 | accessibility | keyboard only on contact.html: Tab from Name to Topic to Message to the submit button, press Enter | every field labelled, focus moves in order, Enter on the button submits | focus moved name → topic → message → submit; Enter submitted the form; every field has a <label for> | PASS | local |
| T-11 | browser compatibility | repeat T-02 and T-09 in the only available browser engine | works without console errors | works in the Chromium-based Claude desktop pane; Firefox and Safari were not available, so other engines are untested | PASS | Chromium only (limitation) |
| T-12 | deployed-site | open http://bamirresume.page.gd/portfolio/contact.html; open the deployed pages in kk, ru, en | redirect to HTTPS; texts load from lang/*.json; security headers | redirected to https://…/contact.html?i=1 (the ?i=1 is InfinityFree's anti-bot step); kk and ru pages translated; headers nosniff, DENY, strict-origin-when-cross-origin present | PASS | deployed, 2026-12-12 |
| T-13 | error handling | open https://bamirresume.page.gd/portfolio/a/b/missing and /portfolio/no-such-page.html | status 404, styled 404 page with a working link home | status 404, styled 404 page (evidence/deployed-404-deep.jpg) with "Back to the home page" → index.html | PASS | deployed |

The test design came from Exchange 3; the cases above are the ones actually executed, renumbered. Not executed: switching language while errors are shown, and Lighthouse or axe (no such tool was available in this environment).

### 7.3 Automated checks

The tool, what it checked, and its real output or score.

| Tool | What it checked | Result |
| --- | --- | --- |
| `tests/site_checks.py` (own script) | identical keys and no empty values in kk/ru/en, every data-i18n key exists, every internal link and asset resolves, one h1 per page, charset, title, viewport, rel on external links, img alt, no placeholder text, no student ID or phone | 265 passed, 0 failed |
| `tests/check_tsis.py` (course checker) | files, report and evidence shape | see §9.3 and `submission.yml` |
| Deployed fetch check (browser console on the live site) | HTTP status, content type and byte length of all 11 files; 404 behaviour; response headers | all 200 with the repository's lengths; 404 for missing pages; nosniff, DENY, Referrer-Policy set |
| Lighthouse, W3C validator, axe | not run: not available in this environment | none: a gap to close before the defence |

```text
$ python tests/site_checks.py
site_checks: 265 passed, 0 failed

Deployed (https://bamirresume.page.gd/portfolio/, 2026-12-12), fetch from the page:
index.html 200 text/html; charset=UTF-8 5462
learning.html 200 text/html; charset=UTF-8 4193
projects.html 200 text/html; charset=UTF-8 8079
contact.html 200 text/html; charset=UTF-8 8306
404.html 200 text/html; charset=UTF-8 3746
css/style.css 200 text/css 13616
js/app.js 200 application/javascript 11013
lang/kk.json 200 application/json 6859
lang/ru.json 200 application/json 6670
lang/en.json 200 application/json 6548
robots.txt 200 text/plain; charset=UTF-8 23
no-such-page.html 404 (custom page)
a/b/c 404
headers: x-content-type-options nosniff, x-frame-options DENY, referrer-policy strict-origin-when-cross-origin
cookies: __test=… (set by InfinityFree, not by the site)
(The three lang files were re-uploaded afterwards with the corrected cookie text: 6672, 6825 and 6985 bytes.)
```

### 7.4 Manual user test

With at least one other person. Their role, not their name.

| Tester (role) | What they tried | What they found | What I corrected |
| --- | --- | --- | --- |
| not done yet | the test with another person (a classmate) has not happened: the work was done by the agent overnight | — | — (the student must run this test with a classmate before the defence; the row stays as "not done") |

### 7.5 Security and dependability

| Area | Status | Evidence |
| --- | --- | --- |
| HTTPS | ok | InfinityFree's system-wide certificate for *.page.gd; .htaccess redirects HTTP to HTTPS (T-12) |
| Input validation | ok | name 2–60 letters/spaces/hyphen/apostrophe, topic from a fixed list, message 10–1000 characters, checked in app.js; values are only put into the issue URL with encodeURIComponent and written to the page with textContent; CSP script-src 'self', form-action 'none' |
| Secret handling | ok | no server code, no keys, no credentials in the repository; the deploy used the logged-in File Manager, never FTP credentials; checker W2 and W3 pass |
| Authentication (`none`, or the threat model) | none | nothing private on the site, so no login (README: optional) |
| Graceful failure | ok | if lang/*.json fails, the English text in the HTML stays; a blocked pop-up still gets a fallback link (T-09); missing pages get the styled 404 even deep in the folder (T-13) |
| Backup of source files | ok | the source is in Git (branch tsis-01, PR #20, tag tsis-01-release); the host holds only a copy |

---

## 8. Task 7 — AI workflow and agentic review

### 8.1 Context engineering

What the assistant received, instead of a vague prompt.

| Context | How I gave it |
| --- | --- |
| Requirements | the builder prompt (report §5.1) repeats FR-01–FR-10, the NFR limits (720 px breakpoint, 16 px text, 4.5:1 contrast, HTTPS, no trackers) and the AC summary; the planning and review agents were pointed at `report.md` §2–§3 itself |
| Repository map | the builder got the exact file list to produce (index, learning, projects, contact, 404, css/style.css, js/app.js, lang/*.json, .htaccess, README, AGENTS); the reviewer got the path of `site/` and the list of its files |
| Constraints | InfinityFree static hosting in `/portfolio/` (relative links only), no framework, CDN or web fonts, no network, no git, write only inside one folder; content limited to the facts the student allowed, with "do NOT invent" spelled out |
| Relevant files | the six pull request numbers and titles, taken from the GitHub API, so the project cards could not be invented; the wireframes' layout as words; for the review, `report.md` §2.3 (acceptance criteria) as the yardstick |

### 8.2 The agentic review

The prompt you sent the reviewing agent, exactly. It reviews the code against your requirements,
security, accessibility and maintainability.

```text
You are a read-only code reviewer. Do not create, modify or delete any file, and run no command that changes anything. Answer in your final reply.

Code: the static personal website in <project>\tsis01\tsis-01\site (index.html, learning.html, projects.html, contact.html, 404.html, css/style.css, js/app.js, lang/kk.json, lang/ru.json, lang/en.json, .htaccess, README.md, AGENTS.md). It is deployed to InfinityFree in the folder /portfolio/ of a domain, over HTTPS.
Requirements: section 2 of ..\report.md (FR-01..FR-10, NFR-01..NFR-07, acceptance criteria AC-01..AC-08). Read them.

Review the code against (1) the requirements and acceptance criteria, (2) security, (3) accessibility (WCAG 2.1 AA), (4) maintainability, and (5) the correctness of the Kazakh and Russian texts. For each finding give: the area, the file and line, what is wrong and why it matters, a concrete fix, and whether you confirmed it by reading the code or it is a guess. Give 6 to 10 findings, most important first. Do not invent problems; say "no issue found" for an area if that is the truth.
```

### 8.3 Suggestions and decisions

At least 3 `accepted`, 1 `corrected` (accepted after you fixed it) and 1 `rejected`.

| # | Suggestion | Decision | Reason | Evidence |
| --- | --- | --- | --- | --- |
| 1 | 404.html breaks under deep URLs: add `<base href="/portfolio/">` | accepted | relative paths resolve from the missing URL, so the page lost its CSS and its link home | dd99d94; deployed /portfolio/a/b/missing shows the styled 404 (evidence/deployed-404-deep.jpg) |
| 2 | a blocked pop-up cannot be detected: always show the issue URL as a real link | accepted | window.open with noopener returns null in every case | dd99d94; T-09: the pane blocked the pop-up and the link appeared with the right URL |
| 3 | set nosniff, Referrer-Policy and X-Frame-Options in .htaccess | accepted | the meta CSP cannot stop framing; headers are cheap | dd99d94; the deployed response carries all three headers (T-12) |
| 4 | the notice should say the visitor's name and message become public | accepted | the name goes into the public issue title | dd99d94; contact.notice.public in kk, ru, en |
| 5 | Kazakh wording: change "Аты 2 мен 60…" and "Жазбас бұрын" | corrected | the name-length message now addresses the visitor ("Атыңыз…"), like its neighbours; "Жазбас бұрын" was kept because it is a normal Kazakh form and the reviewer was unsure | dd99d94; lang/kk.json form.error.nameLength |
| 6 | hide main or add a blocking head script until the JSON has loaded | rejected | the English text in the HTML is a deliberate fallback (§4.4); hiding main would blank the page if the script or the host fails, which is worse than a short flash | §4.4 decision 1; graceful failure in §7.5 |

Also accepted: finding 6 (logo SVG aria-hidden) and finding 9 as the refactoring of Exchange 5. Left as limitations: finding 2 (a failed language load is silent), finding 7 (Learning topics have no separate one-line descriptions, so FR-05 is only partly met) and the rest of finding 9 (header and footer repeated in five files).

---

## 9. Task 8 — deployment and launch

### 9.1 Launch record

| | |
| --- | --- |
| Public URL (https://…) | https://bamirresume.page.gd/portfolio/ |
| Final commit | 6bfce7b (the source on the host; later commits change only the report and evidence) |
| Release tag | tsis-01-release (on 6bfce7b) |
| Launch date | 2026-12-12, about 01:00 Almaty, after the 11 December 23:59 deadline |
| Hosting limitations | free InfinityFree: no outgoing mail (hence the GitHub-issue form); an anti-bot step that adds `?i=1` and a `__test` cookie (the privacy text says so); the planned subdomain w1dyy-portfolio.free.nf could not be added during the 11 December outage, so the site lives in /portfolio/ of the student's existing free subdomain; no file upload in the pane, so every file was typed into the File Manager editor and checked by byte length |
| Known limitations | Learning topics have no separate one-line descriptions (FR-05 partly met); a failed language load falls back to English silently; the HTML's English fallback still says "no cookies" in the footer when JavaScript is off (the JSON texts, which JavaScript shows, are correct); the 404 page's skip link jumps to index.html because of the base element; only a Chromium engine was tested; no Lighthouse/axe/W3C run; no test with another person yet; translations not yet reviewed by the student |

### 9.2 Checks on the deployed site

**Result:** `PASS` or `FAIL`, on the public URL.

| Check | Result | Note |
| --- | --- | --- |
| Every language | PASS | kk on projects.html, ru on contact.html, en on index and learning; lang attribute, title and Kazakh letters correct (evidence/lang-*.jpg) |
| Every navigation path | PASS | all four pages and 404 return 200 with the repository's byte lengths; nav links and the brand link work |
| Every asset (images, fonts, styles) | PASS | css/style.css, js/app.js and lang/*.json 200 with correct content types; no images or web fonts are used |
| Every form | PASS | the contact form on the deployed site shows the Russian and Kazakh labels and validation texts; the valid submit was tested locally with the same files (T-09) |
| Mobile layout | PASS | learning.html at 375 px: scrollWidth 375, menu button shown, nav folded (evidence/launch-mobile.jpg) |

### 9.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| L1 | the assistant (Claude Code) is not a free plan; nothing was bought for this TSIS, but writing "free" would be false |
| L11 (passes, but read this) | the checker counts the §7.4 row, yet that row says the test with another person has **not** been done |

---

## 10. Reflection

<!-- 400-600 words, in your own words, without the assistant: what changed from the first prompt to
     launch, what you verified, the remaining limitations, and the next improvement.
     Worthless: "Vibe coding was fun and the AI built my website quickly."
     Worth everything: "The first output had one HTML file per language, three copies of every
     section; T-04 failed when I changed my major in one of them. Moving the texts into
     lang/kk.json, ru.json and en.json made ..." -->

<!-- Write your reflection below this line -->
*Draft written by the Claude Code agent at the student's request. The README requires the reflection to be in the student's own words, without the assistant: the student must rewrite it, or this section scores Not met.*

The first prompt already carried the requirements, the six pull request numbers and a strict list of facts the site may state. That made the first output, commit e95e06c, close to usable: three JSON files with the same 104 keys, a form that checks its fields, and a layout that held at 375 pixels. Most of what changed afterwards came from checks rather than from new ideas. The local test of the contact form showed that the browser blocked the new tab while the page still said a tab had opened. The debugging exchange traced this to window.open returning null whenever noopener is set, so the message was rewritten in all three languages to stay true either way, and a fallback link was added. The agentic review found that the 404 page would lose its styles on a deep address. A base element fixed it, and the deployed site now shows the styled page for /portfolio/a/b/missing.

Deployment taught the most. The planned subdomain could not be created during InfinityFree's outage, and the form that adds a domain is protected by a captcha. The site therefore went into a folder of an existing free subdomain. The browser pane cannot upload files, so every file was typed into the File Manager editor, and each one was checked by comparing its byte length with the repository. One save looked successful but was not, until the request was checked. The live site also revealed something that no local test could: the host sets its own __test cookie. The privacy text had promised no cookies at all, so it was corrected in Kazakh, Russian and English, and the report says why.

What was verified: every file on the host matches the repository, HTTP redirects to HTTPS, the security headers arrive, Kazakh letters render in UTF-8, the language choice survives navigation, and the mobile menu works. What was not verified: other browser engines, Lighthouse and axe scores, a test with another person, and a native speaker's reading of the Kazakh and Russian texts. The launch also came about an hour after the deadline.

The remaining limitations are listed in section 9.1. The most visible are the Learning page, whose topics still lack a one-line description each, and the silent fallback to English when a language file fails. The next improvement is to add those descriptions in all three languages, show a short notice when a language cannot load, and run Lighthouse and a classmate test on the public address before the defence.
