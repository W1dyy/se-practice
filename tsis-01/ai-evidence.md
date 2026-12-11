# TSIS #01 — AI Evidence

At least **six** meaningful exchanges, together covering **planning, implementation, testing,
debugging, refactoring and review**. For each: the exact prompt and the **complete** response, pasted
unedited (a very long response may be cut only where you write `[... N lines of code omitted: the
file site/… as committed in <hash>]`), and your own evaluation.

Copy the block below for every further exchange: `## Exchange 7`, `## Exchange 8`, …

**Note:** the only edit to the prompts and responses below is that two long local folder paths are shortened to `<project>` (the folder holding the `tsis01` worktree) and `<scratch>` (a temporary folder), so the student's Windows user name is not published.

---

## Exchange 1

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | planning |
| Tool and model | Claude Code, Plan subagent (read-only), claude-sonnet-5-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | report.md §2–§3 (FR, NFR, stories, criteria, backlog, content and privacy), the hosting and privacy constraints, the minimal profile the student chose |

### Prompt

```text
Read-only task: do not create or modify any file. Answer in your final reply.

Context: a student's personal website for a university course (TSIS 01). Rules: Kazakh, Russian and English; desktop and mobile; free InfinityFree hosting (static files and PHP only, no outgoing mail on the free plan); no student ID, phone, address, grades or documents; truthful content only; finished tonight. The student chose a minimal profile: name, KBTU student, the course "AI-Driven Software Engineering", course projects on GitHub (W1dyy/se-practice), contact via GitHub. Planned stack: static HTML + one CSS file + vanilla JS, texts in lang/kk.json, ru.json, en.json.

Read section 2 (requirements, user stories, acceptance criteria, backlog) and section 3 (content and privacy) of the report: <project>\tsis01\tsis-01\report.md

Act as a planning reviewer. In at most 350 words: (1) which requirements or acceptance criteria are not testable or are ambiguous, and how to make each testable; (2) any requirement that conflicts with the hosting constraints or the privacy rules; (3) what is missing from the backlog order for a one-evening delivery; (4) the three biggest delivery risks and a mitigation for each. Number your points.
```

### Response

The response, pasted unedited except that every line is indented by two spaces so its own headings are not read as this file's.

```text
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
```

### My evaluation

<!-- What was right, what was wrong, what you used, what you changed, how you verified it. Write below this line -->
*Draft by the Claude Code main session; the student must check and rewrite it.*
Useful as a checklist; I changed the plan, not the requirement IDs (they stay stable after CP1). Accepted: name the six projects and their PR numbers before coding (they went into the builder prompt); test at 320/375/720/1920 px with scrollWidth; a key-parity check for the three JSON files (it became tests/site_checks.py); a 404 check on the live host; deploy as early as possible. The "InfinityFree injects analytics and ads" point turned out wrong for the pages themselves: the deployed pages load no third-party script. The deployed check found a different host effect, a __test cookie, and the privacy text now names it. I did not add new acceptance criteria for FR-09, FR-10 and the NFRs, but they are covered by tests T-07, T-13 and T-14.

---

## Exchange 2

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | implementation |
| Tool and model | Claude Code, general-purpose builder subagent, claude-opus-5-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | the requirements as a list, the content facts allowed for the site, the six PR numbers and titles, the wireframe layout in words, the hosting folder /portfolio/, and the rule to write only into one scratch folder |

### Prompt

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

### Response

The response, pasted unedited except that every line is indented by two spaces so its own headings are not read as this file's.

```text
  I built the site in `<scratch>\tsis\first\site`. I never opened it in a real browser: the browser pane only shows a static snapshot for local files, and I didn't start a local server. So the language switching, the mobile menu, the form and the 320–1920px layouts are untested.

  What I did check:
  - The three language files each have the same 104 keys.
  - Every `data-i18n` key used in the HTML exists in them.
  - Every page has exactly one `<main>` and one `<h1>`.
  - `node --check js/app.js` passes.
  - The name rule accepts names in Kazakh, Latin with an apostrophe or hyphen, and Chinese. It rejects digits and other symbols.

  **Files** (all under `<scratch>\tsis\first\site\`):
  - `index.html`
  - `learning.html`
  - `projects.html`
  - `contact.html`
  - `404.html`
  - `css\style.css`
  - `js\app.js`
  - `lang\kk.json`
  - `lang\ru.json`
  - `lang\en.json`
  - `.htaccess`
  - `README.md`
  - `AGENTS.md`

  **Things I was unsure about or decided myself:**
  1. **The 404 page under deeper paths.** It uses relative links, as required. If Apache serves it for a missing address inside a subfolder (e.g. `/portfolio/a/b`), the CSS, JS and language files won't load, and the page shows unstyled English text. It works for missing pages directly in `/portfolio/`. The only fix is root-based paths or `<base href="/portfolio/">`, which goes against "relative links only".
  2. **HTTPS redirect.** It redirects only when both `%{HTTPS}` is off and `X-Forwarded-Proto` is not https. That should avoid a redirect loop behind InfinityFree's proxy, but I couldn't test it on the host.
  3. **The name stays in Latin letters in all three languages.** I didn't guess a Kazakh or Russian Cyrillic spelling. If he wants one, change `site.name`, `home.heading` and the title keys in `kk.json`/`ru.json`.
  4. **Issue title topic.** The `<topic>` in "[Website] <topic>: <name>" always uses the English label (Question / Feedback / Collaboration), whatever language the page is in, so issue titles stay uniform. The body is the trimmed message.
  5. **`?lang=` in the URL is also saved to localStorage**, not just button clicks, so the choice carries over to the other pages.
  6. **Additions beyond the spec:**
     - A Content-Security-Policy meta tag (`default-src 'self'`, `form-action 'none'`).
     - Hidden "(opens in a new tab)" text and a small ↗ arrow on external links.
     - An Escape key that closes the mobile menu.
     - A link "Or open an empty issue form on GitHub" on the contact page.
     - An "In short" box on Home listing only the given facts (KBTU, course, Fall 2026, GitHub).
     - Purely decorative numbers ("01 / 04", "L-01", "PR #11"), hidden from screen readers where possible.

     Remove any of these if they're unwanted.
  7. **Fallback text for errors.** The form error and status messages need English text to fall back on, so `contact.html` keeps a hidden `.i18n-strings` block with it.
  8. **AC-01..AC-08 in AGENTS.md are my own summary** of the requirements, grouped as pages, i18n, language choice, responsive, accessibility, form, privacy and hosting. I didn't have the report, so the numbering may not match its real criteria.
  9. **Translations and contrast should be checked.** A native speaker should proofread the Kazakh and Russian, especially terms like "біріктіру шарты (merge gate)" and "агенттік ревью". Colour contrast was worked out by hand (about 9:1 for the main text pairs) and not checked with a tool.
  10. **Brief menu flash on phones.** The script loads with `defer`, so on a phone the full nav may show for a moment before it folds behind the Menu button.
```

### My evaluation

<!-- What was right, what was wrong, what you used, what you changed, how you verified it. Write below this line -->
*Draft by the Claude Code main session; the student must check and rewrite it.*
The first output (commit e95e06c, copied unchanged) met most requirements at once: identical keys in kk/ru/en (104), one h1 per page, labelled form, reduced motion. It said honestly that it had not opened the site in a browser. I verified it locally (language switch, 375 px menu, form validation in Kazakh) and found what it had listed as unsure: the 404 page breaks under deep URLs, and the status text claims a tab opened. Both were fixed later (exchanges 4 and 6). Its extra CSP meta tag was kept; the hard-coded "one line each" promise was removed in the clean-up.

---

## Exchange 3

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | testing |
| Tool and model | Claude Code, Plan subagent (read-only), claude-sonnet-5-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | site/ (the real code), report.md §2.3 (AC-01..AC-08), the local and deployed URLs, the nine test categories required by the README |

### Prompt

```text
Read-only task: do not create or modify any file. Answer in your final reply.

A student's static personal website (Kazakh, Russian, English) is in <project>\tsis01\tsis-01\site and its acceptance criteria AC-01..AC-08 are in section 2.3 of ..\report.md. It will be tested locally (python -m http.server, Chromium-based browser at 1280 px and 375 px) and on the deployed HTTPS URL https://bamirresume.page.gd/portfolio/.

Design exactly 14 manual test cases T-01..T-14 that together cover these nine categories at least once each: navigation, language switching, responsive layout, links, forms, accessibility, browser compatibility, error handling, deployed-site checks. For each test give: ID, category, the acceptance criterion it traces to (or "none"), precise steps (which page, which input, which width), and the expected result written so that PASS/FAIL is unambiguous. Use the real element texts, field names and validation rules from the code. Output a compact Markdown table, then one line saying which ACs are covered by which tests.
```

### Response

The response, pasted unedited except that every line is indented by two spaces so its own headings are not read as this file's.

```text
  Tests designed from the real code (site/js/app.js, contact.html, lang/*.json, .htaccess). Facts used in the tests:
  - Language switch buttons are Қазақша, Русский and English.
  - The language is stored in localStorage key `lang`, and the URL gets `?lang=xx` via replaceState.
  - Internal nav links carry no `?lang`, so the next page relies on localStorage.
  - Name rule: trimmed, 2–60 characters, only letters (any alphabet), marks, space, hyphen and apostrophes (' and ’), with at least one letter.
  - Message rule: trimmed, 10–1000 characters.
  - Topic options are Question, Feedback and Collaboration.
  - Submit opens `https://github.com/W1dyy/se-practice/issues/new?title=[Website] <English topic>: <name>&body=<message>` in a new tab.
  - The form has `novalidate` and a CSP with `form-action 'none'`.
  - The 404 page is served via `.htaccess` ErrorDocument `/portfolio/404.html` and forces HTTPS.
  - The menu breakpoint is 720 px.

  | ID | Category | AC | Steps | Expected (PASS only if all true) |
  |---|---|---|---|---|
  | T-01 | navigation | AC-01 | Local, 1280 px. Open `http://localhost:8000/index.html` (server started in `site/`). Click Learning, Projects, Contact in the header, then the "BA / Bakhytzhan Amir" brand link. | The Home h1 reads "Bakhytzhan Amir". The first paragraph says it is a KBTU student taking "AI-Driven Software Engineering", with no "TODO", "Lorem" or "[...]" text. Each nav click loads learning.html, projects.html and contact.html (HTTP 200). On each page the clicked link has `aria-current="page"`. The brand link returns to index.html. |
  | T-02 | language switching | AC-02 | Local, 1280 px. Open `contact.html` in English. Click Қазақша. Read the nav, h1, intro, notice, form labels, button, privacy list, footer, `document.title` and `<html lang>`. | Nav shows Басты бет / Оқу / Жобалар / Байланыс. The submit button reads "GitHub issue формасын ашу". `<html lang>` is `kk`. Қазақша has `aria-pressed="true"` and the other two buttons have `false`. The title is Kazakh (starts with Байланыс or similar; none of the English "Contact — ..."). No English sentence remains except proper nouns (Bakhytzhan Amir, GitHub, KBTU, AI-Driven Software Engineering). URL now ends `?lang=kk`. |
  | T-03 | language switching | AC-07 | Local, 1280 px. Open `projects.html` in English. Click Русский. Then click Contact in the nav. Then reload the page (F5). | After the click, the URL path is still `projects.html?lang=ru`, h1 is "Проекты", `<html lang>` is `ru`. Contact opens in Russian (h1 in Russian, nav shows Главная / Обучение / Проекты / Контакты). The language remains Russian after reload. In DevTools, `localStorage.lang` is `"ru"`. |
  | T-04 | responsive layout | AC-03 | Chromium DevTools device mode at 375 px width. Open each of index.html, learning.html, projects.html and contact.html, in English and in Қазақша. In the console run `document.documentElement.scrollWidth <= window.innerWidth`. Then tap "Menu". | The console expression returns `true` on all 8 page and language combinations. There is no horizontal scrollbar. Before the tap the nav list is hidden. After the tap the button has `aria-expanded="true"` and Home, Learning, Projects, Contact are visible. A second tap closes it. Body text is at least 16 px (computed style) and readable without pinch-zoom. |
  | T-05 | responsive layout | AC-03 | Open `projects.html` at 375 px, menu open. Press Esc. Then widen the window from 375 px to 1280 px. | Esc closes the menu and returns focus to the Menu button (`aria-expanded="false"`). When the window passes 720 px the "Menu" button is hidden and the nav is shown in the header without clicking. |
  | T-06 | links | AC-04 | Local. Open `projects.html` in English. Count the project cards. Read each card (title, description, "Stack"). Click each "View pull request #N" link. | There are 6 cards, each with a title, a description, a Stack line and a link. The links are "View pull request" #11, #12, #13, #14, #18 and #19. Each opens `https://github.com/W1dyy/se-practice/pull/N` in a new tab and returns HTTP 200 (not a 404 on GitHub). Each `<a>` has `target="_blank"` and `rel="noopener noreferrer"`. |
  | T-07 | links | none | Local, 1280 px. On every page click the footer "My GitHub (W1dyy)" link, and on contact.html click "Or open an empty issue form on GitHub". Also run a link check over all `href` values on the 4 pages plus 404.html. | The footer link opens `https://github.com/W1dyy` in a new tab. The direct link opens `https://github.com/W1dyy/se-practice/issues/new` in a new tab. Every internal `href`, `css/style.css`, `js/app.js` and `lang/*.json` returns 200 (0 broken links). |
  | T-08 | forms | AC-05 | Local, 1280 px, English. On contact.html leave all fields empty and click "Open GitHub issue form". Then repeat with name `A`, then name `John3`, then name `Ann` with a 9-character message `123456789`, then name `Ann` with message `abcdefghij`. (Only the first three Name steps check the Name error; use a valid message in those.) | Empty: no new tab opens. Under Name: "Please enter your name." Under Message: "Please write a message." Name has `aria-invalid="true"` and focus moves to Name. Name `A`: "The name must be 2 to 60 characters long." Name `John3`: "Use only letters, spaces, hyphens and apostrophes." Message of 9 characters: "The message must be 10 to 1000 characters long." Name `Ann` plus a 10-character message: no errors. Name of 61 characters and message of 1001 characters cannot be typed because of `maxlength`, so check that `maxlength` is 60 and 1000. |
  | T-09 | forms | AC-06 | Local, English. Enter name `Anna-Maria O'Neil`, Topic = Feedback, message `Hello, nice site!`. Press the submit button. Inspect the new tab URL. | A new tab opens at `https://github.com/W1dyy/se-practice/issues/new?title=%5BWebsite%5D%20Feedback%3A%20Anna-Maria%20O'Neil&body=Hello%2C%20nice%20site!` (title decodes to `[Website] Feedback: Anna-Maria O'Neil`, body to the typed message). The original page shows "A GitHub issue form was opened in a new tab. Nothing was stored on this site." in the `role="status"` element. DevTools Network shows no POST request, and Application > Cookies is empty. |
  | T-10 | forms / language switching | AC-02, AC-05 | Local, English. Submit the empty form to show the errors. Then click Русский, then Қазақша. After that, type a valid name and a valid message. | With the errors still visible, the error texts change language at once: Русский gives "Введите имя." and "Напишите сообщение."; Қазақша gives "Атыңызды жазыңыз." and "Хабарлама жазыңыз." When the name becomes valid, its error disappears and `aria-invalid` is removed. A valid submit in Қазақша shows "GitHub issue формасы жаңа қойындыда ашылды. Бұл сайтта ештеңе сақталған жоқ." |
  | T-11 | accessibility | AC-08 | Local, 1280 px, keyboard only (no mouse). On contact.html press Tab from the page start through every control. Then focus Name and Message, fill them with valid text, and press Enter in the Name field. Also press Shift+Tab to focus the "Skip to main content" link and press Enter. | The first Tab stop is "Skip to main content" and it becomes visible. Every control shows a visible focus outline, in this order: skip link, brand, Menu or nav links, language buttons, Name, Topic, Message, submit, links. Name, Topic and Message each have a `<label>` (clicking the label focuses the field). Enter in the Name field submits the form (a valid form opens the new tab). Skip link moves focus to `<main>`. In DevTools or Lighthouse, accessibility shows no "missing label" or "missing alt/name" failures. |
  | T-12 | browser compatibility | AC-02, AC-03 | Open `https://bamirresume.page.gd/portfolio/` or the local server in Chromium-based Chrome and Edge, and (if available) Firefox. In each, do T-02 (switch to Қазақша on Contact) and the T-09 valid submit. Also run `new RegExp("^[\\p{L}\\p{M} '’-]+$", 'u').test('Әлия-Нұр')` in the console. | In each browser the language switch works with no console errors. The valid submit opens the GitHub tab with the same URL as T-09. The regular expression returns `true`, so the Kazakh name `Әлия-Нұр` is accepted by the form. Note in the Observed column that only Chromium-based browsers are in scope if Firefox is not tested. |
  | T-13 | error handling | none | Local. Open `http://localhost:8000/lang/xx` style cases. (a) Open `contact.html?lang=de`. (b) Stop the server's `lang` folder access by renaming it, or in DevTools block `lang/kk.json`, then click Қазақша. (c) In DevTools set `localStorage.lang = 'zz'` and reload. (d) Open `nonexistent.html` on the deployed site (see T-14) and on local. | (a) The unknown code is ignored and the page shows English (or the stored supported language) with no console error. (b) The page stays in readable English with no broken or empty text and no uncaught exception. (c) The page loads in English. (d) Local `python -m http.server` returns its plain 404 (this is expected for local), and the deployed site returns the custom 404 page (see T-14). |
  | T-14 | deployed-site | none | In Chromium, open `http://bamirresume.page.gd/portfolio/` (plain HTTP). Then open `https://bamirresume.page.gd/portfolio/`, `.../contact.html`, `.../projects.html` and `.../portfolio/nonexistent.html`. Repeat the T-03 language switch and the T-09 valid submit on the deployed site. In DevTools Network, check the status codes and the response headers. | The HTTP URL redirects (301) to the HTTPS URL with no redirect loop. The HTTPS page loads index.html with a valid certificate and no mixed-content or CSP console errors. All CSS, JS and `lang/*.json` return 200. `.../nonexistent.html` returns status 404 and shows the 404 page (h1 "Page not found", button "Back to the home page" linking to index.html), styled with CSS. T-03 and T-09 give the same results as on the local server. |

  Note on T-13: the sub-case wording "(b) Stop the server's lang folder access" means block or rename `lang/kk.json` so the fetch fails. T-13 may be split by the tester into sub-results a–d, but one overall PASS needs all four to pass.

  AC coverage: AC-01 by T-01; AC-02 by T-02, T-10, T-12; AC-03 by T-04, T-05, T-12; AC-04 by T-06; AC-05 by T-08, T-10; AC-06 by T-09, T-12; AC-07 by T-03; AC-08 by T-11. T-07, T-13 and T-14 trace to "none". All nine categories are covered: navigation T-01, language switching T-02/T-03/T-10, responsive layout T-04/T-05, links T-06/T-07, forms T-08/T-09/T-10, accessibility T-11, browser compatibility T-12, error handling T-13, deployed-site T-14.

  Note for the report: the `report.md` §7.1 table lists only AC-01..AC-06 rows, so rows for AC-07 and AC-08 need adding. §7.2 has 12 rows (T-01..T-12), so T-13 and T-14 need adding.
```

### My evaluation

<!-- What was right, what was wrong, what you used, what you changed, how you verified it. Write below this line -->
*Draft by the Claude Code main session; the student must check and rewrite it.*
The 14 test cases used the real labels, rules and messages from the code, and they cover all nine categories, so they became §7.2 with the observed results. I executed them myself in the browser (local and deployed) rather than trusting the expected column. Two expectations were wrong for this environment: T-12 assumes Edge and Firefox are available (only the Chromium-based pane was), and T-14 expects a 301 status, while InfinityFree answered the HTTP request with a redirect to HTTPS plus its own ?i=1 parameter. Both are recorded as observed.

---

## Exchange 4

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | debugging |
| Tool and model | Claude Code, Explore subagent (read-only), claude-sonnet-5-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | the exact observation from my local test (the pop-up was blocked, but the status still said the tab opened), the fallback link URL, and site/js/app.js, contact.html and lang/*.json |

### Prompt

```text
Read-only debugging task: do not create or modify any file. Answer in your final reply.

Site: <project>\tsis01\tsis-01\site (js/app.js, contact.html, lang/en.json, lang/ru.json, lang/kk.json).

Observed bug (local test, Chromium-based browser pane, contact.html in English): I typed name "Әлия-Нұр", topic Feedback, message "Hello, nice site!" and submitted with Enter. The browser BLOCKED the pop-up (no new tab opened). The page still said, in the role="status" element: "A GitHub issue form was opened in a new tab. Nothing was stored on this site." The fallback link #issue-link did appear with the correct URL (https://github.com/W1dyy/se-practice/issues/new?title=%5BWebsite%5D%20Feedback%3A%20%D3%98%D0%BB%D0%B8%D1%8F-%D0%9D%D2%B1%D1%80&body=Hello%2C%20nice%20site!).

Find the root cause in the code (file and line), explain why the code cannot know whether the pop-up opened, and propose the smallest correct fix: the exact new wording of the form.status.opened text in English, Russian and Kazakh (it must stay true whether or not the tab opened, and point to the link below), plus any code change if needed. Keep it under 250 words.
```

### Response

The response, pasted unedited except that every line is indented by two spaces so its own headings are not read as this file's.

```text
  **Root cause:** `site/js/app.js` line 325-326. `window.open(url, '_blank', 'noopener,noreferrer');` is followed unconditionally by `setMessage(status, 'form.status.opened')`, so the status always claims a tab opened. Its own comment (lines 327-328) admits the problem, but the status text was never changed.

  **Why the code can't know:** with the `noopener` or `noreferrer` feature, `window.open()` always returns `null`, whether the tab opened or the pop-up blocker stopped it. A null return therefore can't separate the two cases. No event reports a blocked pop-up either. The code never learns the outcome, so the message must not assert one.

  **Fix (smallest):** no JS change is needed. The link `#issue-link` is already revealed with the same URL (lines 329-333). Only reword `form.status.opened` in the three lang files, line 94 of each. Also update the English fallback span in `contact.html` line 122, per the AGENTS.md convention. Keep the keys identical across languages.

  - en: "The GitHub issue form should open in a new tab. If it did not, use the link below. Nothing was stored on this site."
  - ru: "Форма GitHub issue должна открыться в новой вкладке. Если этого не произошло, воспользуйтесь ссылкой ниже. На этом сайте ничего не сохранено."
  - kk: "GitHub issue формасы жаңа қойындыда ашылуы тиіс. Ашылмаса, төмендегі сілтемені пайдаланыңыз. Бұл сайтта ештеңе сақталған жоқ."

  These stay true either way and point to the link below. The link's own text, `form.status.link` ("If no tab opened, open the issue form with this link."), already matches.

  **Optional hardening:** set `issueLink.hidden = false` before `setMessage`, or move focus to the link. This isn't required, because the link sits right under the status line in the DOM.
```

### My evaluation

<!-- What was right, what was wrong, what you used, what you changed, how you verified it. Write below this line -->
*Draft by the Claude Code main session; the student must check and rewrite it.*
Correct root cause: window.open with noopener always returns null, so the code cannot know whether the tab opened, and the message must not claim it. I applied its wording in all three languages and in the HTML fallback (commit da6c505). I did not take the optional focus change. Verified by reading the code and by the deployed page, where the status line now points to the fallback link.

---

## Exchange 5

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | refactoring |
| Tool and model | Claude Code, general-purpose subagent, claude-sonnet-5-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | review finding 9 (the issue URL hard-coded in app.js and contact.html), the two files it was allowed to edit, and the rule that behaviour must not change |

### Prompt

```text
Refactoring task on a small static website. Folder: <project>\tsis01\tsis-01\site

You may edit ONLY site/js/app.js and site/contact.html. Do not run git, do not install anything, do not touch other files.

Problem (from a code review, finding 9): the GitHub issue URL https://github.com/W1dyy/se-practice/issues/new is hard-coded twice: as `var ISSUE_URL` near the top of js/app.js and in contact.html (the "Or open an empty issue form on GitHub" link and the hidden fallback link with id="issue-link").
Refactor so the URL lives in ONE place in the markup: put it in a `data-issue-url` attribute on the contact `<form>` element, make js/app.js read it from there (keep a safe behaviour if the attribute is missing: do not open anything and do not throw), and remove the `ISSUE_URL` constant. The two plain links in contact.html may keep their href (they must work without JavaScript), but app.js must not contain the URL any more. Behaviour must not change: same validation, same messages, same opened URL format `<url>?title=...&body=...`, the #issue-link still gets the generated URL and is unhidden after a valid submit.
Afterwards run `node --check js/app.js` from the site folder and report: the exact diff of what you changed (unified diff), the node --check result, and any risk you see.
```

### Response

The response, pasted unedited except that every line is indented by two spaces so its own headings are not read as this file's.

```text
  Done. The issue URL now lives in a `data-issue-url` attribute on the contact form, and `js/app.js` reads it from there. I edited only `site/js/app.js` and `site/contact.html`, and ran no git.

  **node --check:** I ran `node --check js/app.js` from the site folder. Exit code 0, no output. `grep` finds no `ISSUE_URL` and no `github.com/W1dyy` in `app.js`. I did not run the form in a browser.

  **Diff (hand-written from my edits, not generated by git):**
  ```diff
  --- site/js/app.js
  +++ site/js/app.js
  @@ -9,7 +9,6 @@
     var SUPPORTED = ['kk', 'ru', 'en'];
     var DEFAULT_LANG = 'en';
     var STORAGE_KEY = 'lang';
  -  var ISSUE_URL = 'https://github.com/W1dyy/se-practice/issues/new';
     var TOPICS = ['question', 'feedback', 'collaboration'];
   
     var root = document.documentElement;
  @@ -315,7 +314,11 @@
         var title = '[Website] ' + topicLabel + ': ' + name;
         var body = messageField.value.trim();
   
  -      var url = ISSUE_URL +
  +      // The issue URL lives in the markup: data-issue-url on the form. Missing: open nothing.
  +      var issueUrl = form.getAttribute('data-issue-url');
  +      if (!issueUrl) return;
  +
  +      var url = issueUrl +
           '?title=' + encodeURIComponent(title) +
           '&body=' + encodeURIComponent(body);
   
  --- site/contact.html
  +++ site/contact.html
  @@ -66,1 +66,1 @@
  -        <form id="contact-form" class="form" novalidate>
  +        <form id="contact-form" class="form" data-issue-url="https://github.com/W1dyy/se-practice/issues/new" novalidate>
  ```
  The `contact.html` hunk header above is approximate; the `<form>` tag is on line 66. The two plain links in `contact.html` (the direct link and the hidden `#issue-link`) keep their `href` unchanged, so they work without JavaScript.

  **Behaviour:** Validation, messages, the `<url>?title=...&body=...` format, and the `#issue-link` href and unhide are unchanged. If the attribute is missing or empty, a valid submit does nothing: no `window.open`, no status message, no `#issue-link` update, and no throw. Validation errors still show as before.

  **Risks:**
  1. **Silent failure.** With the attribute missing, a valid submit gives the user no feedback. I chose "do not open anything" as you specified; a console warning or status message would be a separate decision.
  2. **Still in three places.** The URL is now in the form attribute plus two `href`s, so it is not literally in one place. The `href`s are kept on purpose for the no-JavaScript case.
  3. **Trailing slash or existing query.** `app.js` appends `?title=...` directly, as before. A value in the attribute that already has a query string or a fragment would produce a broken URL. This is not a problem with the current value.
  4. **Acceptance criterion text.** AC-06 in `AGENTS.md` names the URL literally. The behaviour still matches it, since the URL is unchanged.
```

### My evaluation

<!-- What was right, what was wrong, what you used, what you changed, how you verified it. Write below this line -->
*Draft by the Claude Code main session; the student must check and rewrite it.*
The refactor is small and correct: app.js reads data-issue-url from the form and no longer contains the URL (commit 218eb02; the real diff is evidence/ai/05-refactor.diff). Its hand-written diff in the answer had approximate hunk headers, which it said itself. I re-ran tests/site_checks.py and the valid-submit test (T-09): the generated URL is identical. Its risk notes are right: the URL still appears in two plain links on purpose, so the page works without JavaScript.

---

## Exchange 6

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | review |
| Tool and model | Claude Code, Explore subagent (read-only), claude-sonnet-5-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | site/ (all files), report.md §2 (FR, NFR, AC) as the yardstick, the deployment folder /portfolio/ over HTTPS; areas: requirements, security, accessibility, maintainability, Kazakh and Russian text |

### Prompt

```text
You are a read-only code reviewer. Do not create, modify or delete any file, and run no command that changes anything. Answer in your final reply.

Code: the static personal website in <project>\tsis01\tsis-01\site (index.html, learning.html, projects.html, contact.html, 404.html, css/style.css, js/app.js, lang/kk.json, lang/ru.json, lang/en.json, .htaccess, README.md, AGENTS.md). It is deployed to InfinityFree in the folder /portfolio/ of a domain, over HTTPS.
Requirements: section 2 of ..\report.md (FR-01..FR-10, NFR-01..NFR-07, acceptance criteria AC-01..AC-08). Read them.

Review the code against (1) the requirements and acceptance criteria, (2) security, (3) accessibility (WCAG 2.1 AA), (4) maintainability, and (5) the correctness of the Kazakh and Russian texts. For each finding give: the area, the file and line, what is wrong and why it matters, a concrete fix, and whether you confirmed it by reading the code or it is a guess. Give 6 to 10 findings, most important first. Do not invent problems; say "no issue found" for an area if that is the truth.
```

### Response

The response, pasted unedited except that every line is indented by two spaces so its own headings are not read as this file's.

```text
  Review of site/ against report.md section 2 (all paths under tsis-01/site/). I read every file except README.md. I did not run the site or open it in a browser. "Confirmed" means I saw it in the code; "guess" means it depends on how InfinityFree or a browser behaves. Language-file parity checked with a script: kk, ru and en have identical keys, and every key used in the HTML exists. The only keys unused by the HTML are the title and description keys, which app.js reads.

  1. Requirements (FR-10, NFR-01, AC-02) - the 404 page breaks on deep unknown URLs.
  - Files: 404.html lines 9-10, 497, 514-517, 535; .htaccess line 4 (`ErrorDocument 404 /portfolio/404.html`).
  - Problem: Apache serves the 404 page at the URL the visitor requested, but 404.html uses relative paths (`css/style.css`, `js/app.js`, `index.html`, and the `lang/` fetch in app.js line 127). For a URL like `/portfolio/foo/bar` they resolve to `/portfolio/foo/css/style.css` and so on. The visitor gets an unstyled page, English only, and a "Back to the home page" link that points to another missing page. The 404 page is the case where FR-10's link home and "three languages" are most likely to fail.
  - Fix: add `<base href="/portfolio/">` to 404.html only, or use root-absolute `/portfolio/...` paths in that file. Update AGENTS.md ("relative links only") to note the exception. Test with `/portfolio/a/b/c`, not only `/portfolio/x`.
  - Status: confirmed by reading the code. How Apache serves the page is standard behaviour, not tested here.

  2. Requirements (FR-02, FR-03, AC-02, AC-07) - a failed language load is silent and the choice is not kept in the URL.
  - File: js/app.js lines 118-141 (`loadLanguage` and the `.catch`), and 144-175.
  - Problem A: if `lang/kk.json` fails (network error, `file://`, or a host challenge page), the `.catch` calls `showFallback()`. The page goes to English, the Kazakh button is no longer `aria-pressed`, `html lang` becomes `en`, and no message is shown. The stored choice is still `kk`, so every page repeats this.
  - Problem B: the choice is carried between pages only by localStorage. Internal links (`href="learning.html"` and so on) carry no `?lang=`. If storage is blocked, `store()` swallows the error and the next page opens in English. That breaks the second half of FR-03 and AC-07.
  - Fix: on failure, keep the pressed state on the chosen language and show a visible `role="status"` note. Optionally add `?lang=xx` to the internal nav links in `updateUrl`/`setupLanguage` so the choice survives without storage.
  - Status: A confirmed. B confirmed, but only affects visitors with storage blocked.
  - Guess: InfinityFree's free plan is known for a JavaScript/cookie challenge page on some requests. If it answers the `fetch` for `lang/*.json` with an HTML page, `response.json()` throws and every visitor sees English. This could also conflict with NFR-04 (no cookies). Test the deployed site with fetch in a private window.

  3. Requirements (AC-06, FR-08) - a blocked pop-up is not detected, and the success text can be false.
  - File: js/app.js lines 322-323.
  - Problem: `window.open(url, '_blank', 'noopener,noreferrer')` always returns `null` when `noopener` is set, so a blocked pop-up cannot be detected. The page then says "A GitHub issue form was opened in a new tab" even if nothing opened. Opening a new tab in a submit handler also suits some mobile browsers badly.
  - Fix: put the generated URL in the status message as a real link (`target="_blank" rel="noopener noreferrer"`), or change the status text to "If no tab opened, use this link".
  - Status: confirmed by reading the code. How often it happens in practice is a guess.

  4. Security (NFR-05) - the page-level protections are thinner than the CSP suggests, and `.htaccess` adds none.
  - Files: the CSP `<meta>` in every HTML file (line 6 on the pages I read); .htaccess lines 1-14.
  - Problem: a `<meta>` CSP cannot enforce `frame-ancestors`, so the pages can be framed (clickjacking). `.htaccess` sets no `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` or `Permissions-Policy`. The HTTPS redirect itself is correct and loop-safe.
  - Worth stating: the CSP meta is otherwise sound. `script-src 'self'`, `form-action 'none'`, no inline scripts or styles (I grepped for `style=`, none), and form input is only written with `textContent` and `encodeURIComponent`. I found no XSS path. External links all use `rel="noopener noreferrer"`.
  - Fix: in an `<IfModule mod_headers.c>` block add `Header always set X-Content-Type-Options "nosniff"`, `Referrer-Policy "strict-origin-when-cross-origin"`, `X-Frame-Options "DENY"`, and a header CSP including `frame-ancestors 'none'`. Add HSTS only after HTTPS is confirmed on the real domain.
  - Status: confirmed by reading the code. Whether InfinityFree honours mod_headers is a guess.
  - Guess: InfinityFree can inject its own script or ad markup into free pages. If it does, `script-src 'self'` will block it and the console will show CSP errors. Check the deployed pages.

  5. Accessibility (WCAG 2.1 AA, NFR-03, AC-02) - flash of English text and a wrong `html lang` until the JSON arrives.
  - Files: every HTML file (`<html lang="en">` with English text); js/app.js line 114 sets the real `lang`.
  - Problem: a Kazakh or Russian visitor sees English first, and a screen reader may start reading with the English voice. If the JSON is slow or fails, the page stays English with `lang="en"` while the stored choice is still kk/ru (see finding 2). That is a risk against WCAG 3.1.1.
  - Fix: set the language and the `aria-pressed` state before the first paint. Use a tiny blocking script in `<head>` that reads the stored choice and sets `html.lang`, or hide `main` briefly (`.js:not(.i18n-ready) main {visibility:hidden}`). Alternatively accept the flash and document it.
  - Status: confirmed by reading the code. How long it lasts is a guess.

  6. Accessibility - small points, no blocker found.
  - The logo SVG has `role="img"` with `<title>BA</title>` inside the home link (every page, around lines 18-23 of index.html). The link's accessible name becomes "BA Bakhytzhan Amir". Use `aria-hidden="true"` on the SVG; the visible name is enough. Confirmed.
  - `.error` paragraphs (contact.html lines 418, 428, 435) are not live regions. This is acceptable because focus moves to the first invalid field and `aria-describedby` points at the message. `role="status"` on the form status is fine. Confirmed.
  - The `main:focus` outline is removed (style.css line 73). This is fine for a skip-link target.
  - Navigation, language buttons (`aria-pressed`), menu button (`aria-expanded`, Escape closes), focus ring, labels, one h1 per page, reduced-motion and forced-colors support are all present.
  - Contrast: the token comments claim 9:1 or better for the accent; I did not compute ratios, but the palette values look safe. The 2.5.8 target size is met (min-height 2.5rem).
  - No other accessibility issue found.

  7. Requirements (FR-05) - the Learning page does not meet "each with an accurate one-line description".
  - Files: learning.html lines 57-64; lang/*.json keys `learning.t1`..`t8`.
  - Problem: FR-05 asks for a course and topics, "each with an accurate one-line description". The page lists eight topic titles, and the home page promises "Topics from the course assignments, one line each". There are no descriptions, only topic names. This is a gap against the requirement as written, or the requirement text should change.
  - Fix: add a one-line description per topic (new keys in all three languages), or change FR-05 in the report to "lists the topics".
  - Status: confirmed.

  8. Kazakh and Russian texts (correctness).
  - Russian: no error found. Wording, plurals ("на 121 минуту"), the КБТУ expansion, and the form errors read correctly.
  - Kazakh (lang/kk.json), all small:
    - Line 78, `contact.notice.heading` "Жазбас бұрын": not the standard form; use "Жазу алдында" or "Жазбас бұрын" replaced with "Жазар алдында". I am fairly sure, not certain.
    - Line 93, `form.error.nameLength` "Аты 2 мен 60 таңба...": it should address the visitor like the neighbouring messages ("Атыңыз 2 мен 60 таңба аралығында болуы керек").
    - Line 52, `projects.intro` is a long, heavy sentence ("курс рұқсат ететін ЖИ көмегімен (D деңгейі)"); it would read better split into two sentences. Style only.
  - Kazakh and Russian title and description translations exist for all five pages, and `html lang` is switched correctly (AC-02). A native-speaker read would still be worth doing for Kazakh.
  - Status: Russian confirmed correct as far as I can read it. Kazakh points are my judgement, so treat them as probable and not as errors.

  9. Maintainability (NFR-07) - repeated markup and duplicated constants.
  - Files: the header, footer, CSP meta and logo SVG are copied into all five HTML files (about 30 identical lines each). `https://github.com/W1dyy/se-practice/issues/new` appears in js/app.js line 12 and contact.html line 445. The English text lives in the HTML and again in lang/en.json, and the hidden `.i18n-strings` block (contact.html lines 460-469) exists only to feed English fallbacks to the script.
  - Why it matters: one change to the nav or CSP must be made five times, and the English text can drift between the HTML and en.json. NFR-07 requires only one file per language, so it is met, but the duplication is the next weak point.
  - Fix: read the issue URL from a `data-` attribute on the form. Add a small check (the AGENTS.md key-parity command, extended to compare the HTML English text against en.json) to the test steps. A shared header include is not possible on static hosting without JS or PHP, so accept the duplication and document it.
  - Status: confirmed.

  10. Privacy wording (NFR-04, FR-09) - the name is public too.
  - Files: js/app.js lines 312-315 (the name goes into the issue title); contact.html line 408 and `contact.notice.public` in all three languages.
  - Problem: the notice warns against phone, address and e-mail, but the visitor's name is placed in the public issue title. It is entered voluntarily, so this is not a bug, but "No personal data is collected" (`privacy.p4`) and the notice should say the name and message become public once the issue is submitted.
  - Fix: add "your name and message" to `contact.notice.public` in kk, ru and en.
  - Status: confirmed by reading the code.

  Areas with no issue found: responsive layout and mobile menu logic (NFR-01, AC-03; I read the CSS but did not render it), validation logic (AC-05: empty name or message under 10 characters is blocked with a translated error), the `rel="noopener noreferrer"` rule, and the PR links (six cards, #11, #12, #13, #14, #18, #19, matching "six" in the text).
```

### My evaluation

<!-- What was right, what was wrong, what you used, what you changed, how you verified it. Write below this line -->
*Draft by the Claude Code main session; the student must check and rewrite it.*
Ten findings, each with file, line and confirmed-or-guess. I checked every one before acting. Accepted: 1 (404 base href), 3 (fallback link), 4 (security headers, confirmed live: nosniff, DENY, Referrer-Policy), 6 (logo aria-hidden), 10 (the name is public too). Corrected: 8 (I took the Kazakh error-message fix but kept "Жазбас бұрын", a normal Kazakh form the reviewer was unsure about). Rejected: 5 (hide the page until the JSON loads), because the English fallback is a design decision and hiding main would blank the page if the script fails. Left as limitations: 2, 7 and 9 (see report §8.3 and §9.1).

---
