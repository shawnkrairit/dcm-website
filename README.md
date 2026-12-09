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
| Use cases: a university and a café | `src/pages/use-cases.html` |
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

- `src/assets/css/site.css`: design tokens (brand blue `#2062a4`, navy, mist), components and motion. Interface motion stays under 300 ms; the few moves across the screen (see Motion below) take 0.4–0.5 s. Hover effects apply only to mouse pointers. The site respects the reduce-motion, reduce-transparency and increase-contrast settings.
- `src/assets/js/site.js`: the language switch (saved in `localStorage` as `dcm-lang`), the product demos, tabs, form checks and the contact hand-off.
- `src/assets/img/`: the DCM, DTime and Dmeets logos, the office photo, the leader photo and five drawn Solutions illustrations (SVG).
- `src/assets/img/shots/`: real screens from DTime and Dmeets. The Products page shows the three Dmeets mobile screens; `dtime-dashboard.webp` is kept for reference but no page uses it now. Before they were added, the DTime dashboard was cut above the "Out of office today" row, the list behind the Dmeets "New meeting" dialog was blurred, and a developer note was painted out of the mobile Create screen. Invoices, receipts, the meeting room and account screens were left out because they show client or personal data.
- Products page demos: the DTime and Dmeets desktop screens are rebuilt in HTML in `src/pages/products.html` and run on `src/assets/js/app-demos.js` with sample data, so visitors can check in, approve leave, filter the calendar, request time off, create a meeting and join one. Nothing is sent anywhere. "Watch the tour" moves a pointer to each feature, rings it, says what it does and clicks it. The tour plays once by itself when a demo first comes fully into view on a wide screen (never with reduced motion), and any click, key or scroll inside the window hands control back. The steps and captions are in `TOURS` in that file; the sample people, meetings and events are near the top of each demo's section.
- Use cases page: three working demos on sample data, built on the same tour, toast and dialog helpers (`window.DCMDemos` in `app-demos.js`) and run by `src/assets/js/use-cases.js`. A lecturer teaches a class on Dmeets (start the class, chat, a poll whose answer appears on the slide, raised hands); a university council secretary admits members from the waiting room and runs a vote with its vote report; a café owner on DTime sees who has checked in, approves time off, records payments (each creates a receipt, part payments allowed) and adds invoices with 7% VAT. The Dmeets room copies the real one (dark, the same controls in the same places). It shows only features the products have; Full screen, Settings and More are drawn but do nothing. It is linked from the main menu, the phone menu and the footer. Features for showing it to a group:
  - **Watch the full tour** (top of the page) plays every screen of all three demos in a row in the page, about 2½ minutes. A bar takes the header's place, showing the screen that is playing, with Back, Next, Auto-play and Stop. Any click, other key or scroll hands the page back.
  - **Present step by step** (top of the page) and **Present this part** (under each setting) show one demo at a time on a plain stage, scaled to fit the screen, full screen where the browser allows it (Esc leaves it). Each step waits for → / PageDown / Space / Enter, a presentation clicker or Next; ← / PageUp or Back replays the screen, or goes to the one before from its first step; Auto-play lets it run by itself. Clicking into the demo hands it over ("Your turn") until → or ←. Exit returns to where the presenter was. Only on screens wider than 960px.
  - **Start over** (in each demo window's bar) puts every screen of that demo back to its sample data and closes any open dialog.
  - **Share link** (in each demo window's bar) opens a dialog with a link and a QR code for the screen on show, in the language on show, with Copy and Save the QR code (PNG). On a local preview it says other devices can't open the link yet.
  - **Links to one screen**: `use-cases.html?lang=th#council-vote` opens the council vote screen in Thai. The part before the dash is the section id (`class`, `council`, `cafe`), the part after it the tab's `data-slug` (`list`, `live`; `lobby`, `vote`; `today`, `invoices`, `receipts`). `?lang=en|th` works on every page: the head script in `build.py` saves it as the language choice and removes it from the address bar.
  - **Print a one-page handout** (under each setting) prints that setting on one A4 landscape page: a DCM header, its steps, the demo as it is on screen, a QR code that opens that screen, and a footer with the company's contact details (no copyright line). Printing the page any other way (Ctrl+P) gives all three, one per page. The layout is the `@media print` block at the end of `site.css`; it changes only this page. The page has no margin, so the browser adds no date, title, address or page number. The layout follows the page's real width with a container query, because while printing Chrome matches media queries against the paper picked in its dialog rather than the page size; a browser that prints portrait anyway gets the parts stacked on one portrait page.
  - The QR codes come from `src/assets/js/qr.js`, a small encoder in the page (`window.DCMQR.svg(text, label)` and `.png(text)`), so no link is sent anywhere to make them.
  - How it fits together: while a show is on, `DCMDemos.hold(true)` keeps each demo from starting its own tour and `DCMDemos.presenting(true)` stops a tour from scrolling the page. Each demo's tour returns `{ play, stop, halt, next, resume, at }`: `play({ paced })` resolves to `'done'`, `'user'` (the visitor took over) or `'system'`; `paced` may be a function, so Auto-play can be switched mid-screen.
- Homepage hero: the DTime dashboard and Dmeets on a phone are HTML recreations (sample data) drawn at a fixed design size and scaled to their frames by `src/assets/js/hero-scene.js` (the CSS `tan(atan2())` value is only a no-script fallback, since Safari computes it wrongly). The same script plays one working day: Nattaya checks in and GPS confirms it, she approves Pichai's leave, the phone pastes a meeting ID and joins the board meeting, the resolution passes 7 to 1, and the signed minutes arrive. Each step lights the matching entry on the "Today" panel, whose replay button replays the whole scene. With reduced motion it shows the finished day at once. On phones the dashboard switches to its own narrow layout (drawn 360px wide, so its text stays readable): the attendance card, then a pan down to the approvals for that step. The phone is hidden there.
- Touch: small controls (the language switch, the replay and tour buttons, text links, Copy buttons, the small demo buttons) keep their look but get a 44px touch area from an invisible `::after` (search `site.css` for "touch area"). On phones the footer links are 44px-tall rows.
- Leader photos: Prof. Dej-Udom's comes from the Dej-Udom & Associates website (a cut-out; the blue background is drawn in CSS). His bio page follows his English profile dated 17 April 2026; it keeps three facts from that site's founder page that the profile leaves out (founding the firm in 1986, the 2016 course text, the Legal Aid Committee), and where the two differ the profile wins. Chanyanit's has a "Save contact" card, `src/assets/chanyanit-krairit.vcf`.
- Live apps: Dmeets at https://dmeets.dcm.co.th and the DTime admin sign-in at https://dtimeadmin.dcm.co.th/login. Both are linked from the homepage, the Products page and the footer.
- Thai text sits next to the English in the markup: `data-th` for text, `data-th-ph` for placeholders, `data-th-al` for aria-labels and `data-th-alt` for alt text.
- Fonts: Anuphan for headings and IBM Plex Sans Thai Looped for body text, both from Google Fonts.

## Motion

Motion answers something the visitor did; nothing moves on its own beyond the homepage hero and the demo tours. With reduced motion every one of these is off (the change happens at once), and a browser without view transitions changes at once as before.

- **Between pages**: the page fades and rises into the next one (`@view-transition` in `site.css`). The leader photos travel between About and each bio page, and a product's logo, name and tagline travel from its home page card to its section on the Products page (`products.html#dtime`, `#dmeets`) and back. Off screen when the link is clicked, they leave with the page instead of flying in from far away (`initPageMoves` in `site.js`). A link to a part of a page opens right there instead of scrolling smoothly down from the top, which matters most for the QR links to the Use cases demos; in Chrome it also holds the first paint until that part has loaded, so the top doesn't flash first (the head script in `build.py`). The header is `position: fixed`, not sticky: Safari draws a sticky header blank during a transition on a scrolled page.
- **EN/TH switch**: the page cross-fades in place: what is the same in both languages stays still, only the words change, and the switch's thumb slides on top (`switchLang` in `site.js`, `html.vt-lang` in `site.css`). Thai and English wrap to different lengths, so the switch keeps the reader's place: the line of text under the header stays where it was, again once the Thai font has loaded the first time. Browsers without view transitions get the old quick fade.
- **Present** (Use cases): the demo grows out of its place in the page onto the stage, and Exit shrinks it back as the stage fades. If its place is out of sight by then (Present step by step ending further down), it fades where it is. Out of full screen, it waits for the window to be its own size again so it lands in the right spot. Moving on to the next demo cross-fades. The tour starts once the zoom has landed (`glide` in `use-cases.js`).
- **Contact form**: the send button turns into the round mark of the panel that follows. A message really sent then gets DTime's check-in ping; the email hand-off doesn't, because nothing has been sent yet.

## Contact form

By default, **Send by email** opens the visitor's email app with the message addressed to `contact@dcm.co.th`. To send straight from the page instead, set `data-endpoint` on the form card in `src/pages/contact.html` to a form service, or to your own API that accepts a JSON POST.

## Before going live

- [ ] Chanyanit Krairit: the Thai spelling of the name, and confirm the draft bio (`src/pages/about.html`, `src/pages/chanyanit-krairit.html`). Add her LinkedIn link and experience once the profile has been read.
- [ ] Confirm that the About page may mention Dej-Udom & Associates.
- [ ] Prof. Dej-Udom's positions: his profile is in English only, so check the Thai names marked `CONFIRM` in `src/pages/dej-udom-krairit.html`: the Thai Bar's International Affairs Committee, the Advanced Judicial Administration Program, the two Senate committees, the National Reconciliation Commission (taken to be the 2005–2006 one, กอส.) and the Legal Governance Foundation (shown in English on the Thai page for now).
- [ ] Build without `--preview` for the live domain.
