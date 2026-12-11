# Bakhytzhan Amir: personal website

A small static website about what I learn and build in the course
**AI-Driven Software Engineering** (KBTU, Fall 2026). It has five pages:
Home, Learning, Projects, Contact and a 404 page, in three languages:
Kazakh (kk), Russian (ru) and English (en).

There is no framework, no build step, no CDN and no web fonts: plain HTML5,
one stylesheet (`css/style.css`) and one script (`js/app.js`).

## Files

```
index.html        Home
learning.html     Topics from the course assignments
projects.html     Six assignments with links to their pull requests
contact.html      Contact form (opens a GitHub issue) and privacy statement
404.html          "Page not found"
css/style.css     All styles
js/app.js         Language switch, mobile menu, form validation
lang/kk.json      Kazakh texts
lang/ru.json      Russian texts
lang/en.json      English texts
.htaccess         404 page and HTTPS redirect for Apache
AGENTS.md         Rules for coding agents working on this folder
```

## Run locally

The language files are loaded with `fetch`, which browsers block for
`file://` pages (you would only see the English fallback). Start a small
local server in this folder instead:

```
python -m http.server 8000
```

Then open <http://localhost:8000/index.html>. To test a language directly,
add `?lang=kk`, `?lang=ru` or `?lang=en` to the address.

`python -m http.server` does not read `.htaccess`, so the custom 404 page
and the HTTPS redirect only work on the real Apache host.

## Deploy to InfinityFree

1. Log in to the InfinityFree control panel and open the **File Manager**
   of the account.
2. Open `htdocs/` and create a folder named `portfolio` (if it does not exist).
3. Upload everything from this folder into `htdocs/portfolio/`, keeping the
   sub-folders `css/`, `js/` and `lang/`. Upload `.htaccess` too (the File
   Manager may hide dot-files; it is still uploaded).
   `README.md` and `AGENTS.md` are not needed on the server.
4. Open `https://<your-domain>/portfolio/` and check all pages, the three
   languages, and a wrong address such as `/portfolio/missing.html`
   (it should show the 404 page).

All links inside the site are relative, so the site works in the
`/portfolio/` folder without changes. Only `.htaccess` names the folder
(`ErrorDocument 404 /portfolio/404.html`); change it there if the folder
name changes.

## Privacy

No cookies, no analytics or trackers, no personal data collected. Only the
chosen language is saved in the browser's `localStorage` (key `lang`).
The contact form sends nothing from this site: it opens GitHub's
"new issue" page in a new tab, and the message reaches GitHub only if the
visitor submits it there.

## Licences

All code, texts, the "BA" logo and the design are my own work. No
third-party code, fonts, images or icons are used.
