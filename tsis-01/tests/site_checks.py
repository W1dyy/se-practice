"""Own static checks for tsis-01/site (not part of the course checker).

Run from tsis-01/:  python tests/site_checks.py
Checks: identical keys and no empty values in lang/*.json; every data-i18n key exists;
internal links and assets resolve; one h1 per page; lang, charset, title, viewport;
external links use rel="noopener noreferrer"; no placeholder text; no student ID or phone.
"""
import json, os, re, sys

SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
PAGES = ["index.html", "learning.html", "projects.html", "contact.html", "404.html"]
problems, passed = [], []


def check(ok, what):
    (passed if ok else problems).append(what)


langs = {}
for code in ("kk", "ru", "en"):
    with open(os.path.join(SITE, "lang", code + ".json"), encoding="utf-8") as f:
        langs[code] = json.load(f)
keys = {c: set(d) for c, d in langs.items()}
check(keys["kk"] == keys["ru"] == keys["en"], "lang/*.json have identical keys (%d)" % len(keys["en"]))
for c, d in langs.items():
    empty = [k for k, v in d.items() if not str(v).strip()]
    check(not empty, "%s.json has no empty values%s" % (c, (": " + ", ".join(empty)) if empty else ""))
kk_letters = set("әғқңөұүһі")
check(any(ch in kk_letters for v in langs["kk"].values() for ch in str(v).lower()), "kk.json uses Kazakh letters")

for page in PAGES:
    path = os.path.join(SITE, page)
    with open(path, encoding="utf-8") as f:
        html = f.read()
    check(re.search(r'<meta charset="utf-8"', html, re.I) is not None, page + ": utf-8")
    check(re.search(r"<html[^>]+lang=\"en\"", html) is not None, page + ": html lang fallback")
    check("<title" in html and 'name="viewport"' in html, page + ": title and viewport")
    check(len(re.findall(r"<h1[\s>]", html)) == 1, page + ": exactly one h1")
    for key in re.findall(r'data-i18n(?:-[a-z-]+)?="([^"]+)"', html):
        for part in key.split(";"):
            k = part.split(":")[-1].strip()
            check(k in keys["en"], "%s: key %s exists" % (page, k))
    for href in re.findall(r'<(?!base)[a-z]+[^>]*?(?:href|src)="([^"#]+)', html):
        if href.startswith(("http://", "https://", "mailto:")):
            continue
        target = os.path.normpath(os.path.join(SITE, href.split("?")[0]))
        check(os.path.exists(target), "%s: %s resolves" % (page, href))
    for tag in re.findall(r'<a [^>]*href="https?://[^"]+"[^>]*>', html):
        check('rel="noopener noreferrer"' in tag, page + ": external link has rel noopener noreferrer")
    for img in re.findall(r"<img\b[^>]*>", html):
        check(" alt=" in img, page + ": img has alt")

alltext = ""
for root, _, files in os.walk(SITE):
    for n in files:
        if n.endswith((".html", ".js", ".json", ".css", ".md")):
            with open(os.path.join(root, n), encoding="utf-8") as f:
                alltext += f.read()
for bad in ("lorem", "ipsum", "john doe", "todo", "xxx", "placeholder text"):
    check(bad not in alltext.lower(), "no '%s' in site/" % bad)
check(not re.search(r"(?<![A-Za-z0-9])\d{2}[A-Za-z]\d{6}(?![A-Za-z0-9])", alltext), "no student-ID pattern in site/")
check(not re.search(r"(?:\+7|8)[\s(.-]*7\d{2}[\s).-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}", alltext), "no phone number in site/")

uniq = sorted(set(problems))
print("site_checks: %d passed, %d failed" % (len(passed), len(problems)))
for p in uniq:
    print("FAIL", p)
sys.exit(1 if problems else 0)
