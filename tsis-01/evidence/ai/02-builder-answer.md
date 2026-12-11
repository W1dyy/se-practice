I built the site in `C:\Users\s8776\AppData\Local\Temp\claude\s\795090957694\scratchpad\tsis\first\site`. I never opened it in a real browser: the browser pane only shows a static snapshot for local files, and I didn't start a local server. So the language switching, the mobile menu, the form and the 320–1920px layouts are untested.

What I did check:
- The three language files each have the same 104 keys.
- Every `data-i18n` key used in the HTML exists in them.
- Every page has exactly one `<main>` and one `<h1>`.
- `node --check js/app.js` passes.
- The name rule accepts names in Kazakh, Latin with an apostrophe or hyphen, and Chinese. It rejects digits and other symbols.

**Files** (all under `C:\Users\s8776\AppData\Local\Temp\claude\s\795090957694\scratchpad\tsis\first\site\`):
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
