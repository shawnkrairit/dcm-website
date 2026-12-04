# DCM website

A redesign of [dcm.co.th](https://dcm.co.th) for Digital Corporate Management Co., Ltd.: business software for Thai organizations (DTime, Dmeets, custom development and PDPA work). It is bilingual: English and Thai.

**Preview:** https://shawnkrairit.github.io/dcm-website/

The preview is view-only. Every page carries `noindex` and `robots.txt` blocks crawlers, so it stays out of search engines and does not compete with dcm.co.th.

## Pages

| Page | File |
| --- | --- |
| Home | `src/pages/index.html` |
| About (with Leadership) | `src/pages/about.html` |
| Bio: Prof. Dej-Udom Krairit | `src/pages/dej-udom-krairit.html` |
| Bio: Chanyanit Krairit | `src/pages/chanyanit-krairit.html` |
| Solutions | `src/pages/solutions.html` |
| Products: DTime and Dmeets | `src/pages/products.html` |
| Contact | `src/pages/contact.html` |
| Privacy policy | `src/pages/privacy-policy.html` |

## Build

Plain HTML, CSS and JavaScript. There is no framework and no dependencies, only Python 3.

```bash
python3 build.py             # production build into site/
python3 build.py --preview   # the same, kept out of search engines
python3 -m http.server 4321 --directory site
```

`build.py` adds the shared header, footer and icon sprite to every page, marks the current page in the nav, and removes the editor notes (`<!-- ... -->`) from the published HTML. It also adds `?v=` and a hash of the file's contents to every stylesheet and script URL, so a browser holding an older copy fetches the new one.

Every push to `main` runs `.github/workflows/pages.yml`. It builds with `--preview` and publishes `site/` to GitHub Pages.

## How it is put together

- `src/assets/css/site.css`: design tokens (brand blue `#2062a4`, navy, mist), components and motion. Interface motion stays under 300 ms. Hover effects apply only to mouse pointers. The site respects the reduce-motion, reduce-transparency and increase-contrast settings.
- `src/assets/js/site.js`: the language switch (saved in `localStorage` as `dcm-lang`), the product demos, tabs, form checks and the contact hand-off.
- `src/assets/img/`: the DCM, DTime and Dmeets logos, the office photo, the leader photo and five drawn Solutions illustrations (SVG).
- `src/assets/img/shots/`: real screens from DTime and Dmeets. The Products page shows the three Dmeets mobile screens; `dtime-dashboard.webp` is kept for reference but no page uses it now. Before they were added, the DTime dashboard was cut above the "Out of office today" row, the list behind the Dmeets "New meeting" dialog was blurred, and a developer note was painted out of the mobile Create screen. Invoices, receipts, the meeting room and account screens were left out because they show client or personal data.
- Products page demos: the DTime and Dmeets desktop screens are rebuilt in HTML in `src/pages/products.html` and run on `src/assets/js/app-demos.js` with sample data, so visitors can check in, approve leave, filter the calendar, request time off, create a meeting and join one. Nothing is sent anywhere. "Watch the tour" moves a pointer to each feature, rings it, says what it does and clicks it. The tour plays once by itself when a demo first comes fully into view on a wide screen (never with reduced motion), and any click, key or scroll inside the window hands control back. The steps and captions are in `TOURS` in that file; the sample people, meetings and events are near the top of each demo's section.
- Homepage hero: the DTime dashboard and Dmeets on a phone are HTML recreations (sample data) drawn at a fixed design size and scaled to their frames by `src/assets/js/hero-scene.js` (the CSS `tan(atan2())` value is only a no-script fallback, since Safari computes it wrongly). The same script plays one working day: Nattaya checks in and GPS confirms it, she approves Pichai's leave, the phone pastes a meeting ID and joins the board meeting, the resolution passes 7 to 1, and the signed minutes arrive. Each step lights the matching entry on the "Today" panel, whose replay button replays the whole scene. With reduced motion it shows the finished day at once. On phones the dashboard switches to its own narrow layout (drawn 360px wide, so its text stays readable): the attendance card, then a pan down to the approvals for that step. The phone is hidden there.
- Touch: small controls (the language switch, the replay and tour buttons, text links, Copy buttons, the small demo buttons) keep their look but get a 44px touch area from an invisible `::after` (search `site.css` for "touch area"). On phones the footer links are 44px-tall rows.
- Leader photos: Prof. Dej-Udom's comes from the Dej-Udom & Associates website (a cut-out; the blue background is drawn in CSS). His bio page uses only facts from that site's founder page. Chanyanit's has a "Save contact" card, `src/assets/chanyanit-krairit.vcf`.
- Live apps: Dmeets at https://dmeets.dcm.co.th and the DTime admin sign-in at https://dtimeadmin.dcm.co.th/login. Both are linked from the homepage, the Products page and the footer.
- Thai text sits next to the English in the markup: `data-th` for text, `data-th-ph` for placeholders, `data-th-al` for aria-labels and `data-th-alt` for alt text.
- Fonts: Anuphan for headings and IBM Plex Sans Thai Looped for body text, both from Google Fonts.

## Contact form

By default, **Send by email** opens the visitor's email app with the message addressed to `contact@dcm.co.th`. To send straight from the page instead, set `data-endpoint` on the form card in `src/pages/contact.html` to a form service, or to your own API that accepts a JSON POST.

## Before going live

- [ ] Chanyanit Krairit: the Thai spelling of the name, and confirm the draft bio (`src/pages/about.html`, `src/pages/chanyanit-krairit.html`). Add her LinkedIn link and experience once the profile has been read.
- [ ] Confirm that the About page may mention Dej-Udom & Associates.
- [ ] Build without `--preview` for the live domain.
