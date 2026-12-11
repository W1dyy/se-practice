**Root cause:** `site/js/app.js` line 325-326. `window.open(url, '_blank', 'noopener,noreferrer');` is followed unconditionally by `setMessage(status, 'form.status.opened')`, so the status always claims a tab opened. Its own comment (lines 327-328) admits the problem, but the status text was never changed.

**Why the code can't know:** with the `noopener` or `noreferrer` feature, `window.open()` always returns `null`, whether the tab opened or the pop-up blocker stopped it. A null return therefore can't separate the two cases. No event reports a blocked pop-up either. The code never learns the outcome, so the message must not assert one.

**Fix (smallest):** no JS change is needed. The link `#issue-link` is already revealed with the same URL (lines 329-333). Only reword `form.status.opened` in the three lang files, line 94 of each. Also update the English fallback span in `contact.html` line 122, per the AGENTS.md convention. Keep the keys identical across languages.

- en: "The GitHub issue form should open in a new tab. If it did not, use the link below. Nothing was stored on this site."
- ru: "Форма GitHub issue должна открыться в новой вкладке. Если этого не произошло, воспользуйтесь ссылкой ниже. На этом сайте ничего не сохранено."
- kk: "GitHub issue формасы жаңа қойындыда ашылуы тиіс. Ашылмаса, төмендегі сілтемені пайдаланыңыз. Бұл сайтта ештеңе сақталған жоқ."

These stay true either way and point to the link below. The link's own text, `form.status.link` ("If no tab opened, open the issue form with this link."), already matches.

**Optional hardening:** set `issueLink.hidden = false` before `setMessage`, or move focus to the link. This isn't required, because the link sits right under the status line in the DOM.
