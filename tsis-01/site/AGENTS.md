# AGENTS.md

Instructions for coding agents (and people) changing this website.

## Scope

- Work only inside this folder. It is a static site that is uploaded as-is
  to `htdocs/portfolio/` on InfinityFree (Apache, no server-side code).
- Allowed: HTML5, `css/style.css`, `js/app.js`, `lang/*.json`, `.htaccess`,
  `README.md`, this file.
- Not allowed: frameworks, build steps, package managers, CDNs, web fonts,
  analytics, cookies, extra scripts or stylesheets, requests to any host
  other than this site (links to `github.com` are fine).
- Content must stay truthful. Do not add personal details that are not
  already on the site (no hobbies, hometown, school, skill levels, awards,
  photos, e-mail or phone).

## Commands

```
# serve locally, then open http://localhost:8000/
python -m http.server 8000

# check that the three language files have identical keys
python -c "import json;k={c:set(json.load(open(f'lang/{c}.json',encoding='utf-8'))) for c in ('kk','ru','en')};print('OK' if k['kk']==k['ru']==k['en'] else {c:sorted(k['en']^k[c]) for c in k})"
```

## Conventions

- **Relative links only** (`index.html`, `css/style.css`, `lang/en.json`).
  The site lives in `/portfolio/`; only `.htaccess` names that folder.
- **Texts live in `lang/kk.json`, `lang/ru.json`, `lang/en.json`.** The
  three files have **identical keys** (flat, dot-separated, e.g.
  `nav.home`, `projects.p11.title`). Add or remove a key in all three at
  once.
- In HTML, every visible text element has `data-i18n="key"` and contains
  the **English text as fallback**. Attributes use
  `data-i18n-attr="attr:key"` (several pairs separated by `;`), e.g.
  `data-i18n-attr="aria-label:nav.label"`.
- The page `<title>` and meta description use the keys
  `<page>.title` and `<page>.description`, where `<page>` is the
  `data-page` value on `<body>` (`home`, `learning`, `projects`, `contact`,
  `notfound`).
- Texts that the script shows later (form errors, status line) are kept as
  English fallback in the hidden `.i18n-strings` block of `contact.html`.
- Language choice: `?lang=` in the URL, else `localStorage["lang"]`, else
  `en`. Buttons save to `localStorage` and update `?lang=` with
  `history.replaceState`. If a language file cannot be loaded, the English
  fallback stays, without an error message.
- Every page: `<meta charset="utf-8">`, viewport meta, title, meta
  description, skip link, the same header (logo "BA", name, nav with
  `aria-current="page"`, language buttons with `aria-pressed`), one `<main>`
  with exactly one `<h1>`, the same footer (privacy line + GitHub link).
- External links: `target="_blank" rel="noopener noreferrer"` plus the
  hidden "(opens in a new tab)" text (`a11y.newTab`).
- Styles: keep the blueprint tokens in `:root`; animations only inside
  `@media (prefers-reduced-motion: no-preference)`; body text at least 1rem.
- Kazakh texts use the Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і); do not
  replace them with Russian look-alikes.

## Acceptance criteria (summary)

- **AC-01 Pages and structure.** `index`, `learning`, `projects`, `contact`
  and `404` exist; each has charset, viewport, title, description, skip
  link, header, nav, language switch, one `<main>` with one `<h1>`, footer
  with privacy line and GitHub link.
- **AC-02 Three languages.** All visible texts, titles, descriptions,
  labels, error messages and the 404 text come from `lang/*.json`; the three
  files have identical keys; English is in the HTML as fallback.
- **AC-03 Language choice.** `?lang=` beats `localStorage` beats `en`;
  `<html lang>`, title and description update; the active button has
  `aria-pressed="true"`; switching does not reload or leave the page and is
  kept across internal links; a failed fetch silently keeps English.
- **AC-04 Responsive.** Under 720px the nav is behind a "Menu" button with
  `aria-expanded` and `aria-controls`; no horizontal scroll from 320px to
  1920px; three-column cards on desktop, one column on mobile; content
  max-width about 1100px; sticky header.
- **AC-05 Accessibility.** Skip link to `<main>`; visible 2px focus outline;
  every form field has a label; contrast at least 4.5:1; body text 16px or
  more; motion only with `prefers-reduced-motion: no-preference`.
- **AC-06 Contact form.** `novalidate`; name 2–60 characters (letters of any
  alphabet, spaces, hyphen, apostrophe), topic one of question / feedback /
  collaboration, message 10–1000 characters; errors next to the field in
  the current language with `aria-describedby` and `aria-invalid`; focus
  moves to the first invalid field; valid input opens
  `https://github.com/W1dyy/se-practice/issues/new` with
  `title=[Website] <topic>: <name>` and `body=<message>` (URL-encoded) in a
  new tab and shows the status line. The public-issue and GitHub-account
  notice is shown before the form.
- **AC-07 Privacy.** No cookies, no analytics or trackers, no external
  requests (only links to github.com); only the language is stored in
  `localStorage`; full statement on `contact.html`, short line in every
  footer.
- **AC-08 Hosting.** Relative links only; works in `/portfolio/` on
  InfinityFree; `.htaccess` sets `ErrorDocument 404 /portfolio/404.html` and
  forces HTTPS; the 404 page links back to `index.html` and is translated.
