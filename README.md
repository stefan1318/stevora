# STEVORA — website

Static website (HTML, CSS, JavaScript) for STEVORA, in Bulgarian and English: idea, features, packages and prices, services, honest comparison, coming-soon cloud and AI services, walkthrough videos and an installation enquiry form.

Live site: https://stefan1318.github.io/stevora/ (GitHub Pages, branch `main`).

## Structure
- `experience.js` — simulated lighting scenes, media and catalogue controls, four hub design views and animated star field. The simulation has no connection to real devices. The new hub is shown in development using design renders.
- `assets/villa.jpg` — generated architectural visual for the interactive demo.
- `index.html`, `style.css`, `app.js` — page, styles, language switch and English texts (`data-i18n`).
- `config.js` — contact data and links to the legal documents (e-mail, phone, owner, privacy, terms, license, notices).
- `assets/` — logo, screenshots, hub images and the walkthrough videos (`assets/video`, with voice-over and captions, BG and EN. The construction film uses Bulgarian narration and bilingual subtitles).

## Notes
- All prices on the site include VAT.
- The enquiry form opens the visitor's own mail client; the site stores nothing and uses no tracking cookies or external scripts.
- Legal documents live in the public [stevora-os-updates](https://github.com/stefan1318/stevora-os-updates) repository: [PRIVACY.md](https://github.com/stefan1318/stevora-os-updates/blob/main/PRIVACY.md), [TERMS.md](https://github.com/stefan1318/stevora-os-updates/blob/main/TERMS.md), [LICENSE](https://github.com/stefan1318/stevora-os-updates/blob/main/LICENSE), [THIRD_PARTY_NOTICES.md](https://github.com/stefan1318/stevora-os-updates/blob/main/THIRD_PARTY_NOTICES.md).
- Copyright (c) 2026 Stefan Bojidarov Georgiev. All rights reserved. The STEVORA name and logos are trademarks of the owner; Home Assistant is a trademark of the Open Home Foundation, with which STEVORA is not affiliated.
- Contact: stephan.georgiev13@gmail.com

## Interactive demo
The hero and overview open `#demo`. Its local frame loads only on demand. The room views, device controls and energy scenarios run on local sample data. The demo has no device backend. Exiting clears the session. The standalone preview is also available at `demo/index.html?lang=en` or `?lang=bg`.
