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
