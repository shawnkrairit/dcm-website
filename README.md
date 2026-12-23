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
| Plan your demo | `src/pages/demo-planner.html` |
| PDPA self-check (not on the live site until a lawyer approves it) | `src/pages/pdpa-check.html` |
| Contact | `src/pages/contact.html` |
| Privacy policy | `src/pages/privacy-policy.html` |
| Page not found | `src/pages/404.html` |

## Build

Plain HTML, CSS and JavaScript. There is no framework and no dependencies, only Python 3.

```bash
python3 build.py             # production build into site/
python3 build.py --preview   # the same, kept out of search engines
python3 -m http.server 4321 --directory site
```

`build.py` adds the shared header, footer and icon sprite to every page, marks the current page in the nav, and removes the editor notes (`<!-- ... -->`) from the published HTML. It also adds `?v=` and a hash of the file's contents to every stylesheet and script URL, so a browser holding an older copy fetches the new one.

For search engines and shared links, `build.py` also adds:

- **Link previews** (Open Graph tags) on every page: its English title and description, and one picture, `src/assets/img/share.jpg` (1200 x 630). Apps like LINE and Facebook read the page without running its scripts, so they always get the English text; the picture carries the headline in both languages. The picture is a still of the homepage hero: make a new one if that headline changes.
- **One main address per page** (`rel="canonical"`), `sitemap.xml` and a `robots.txt` that lets search engines in. Live build only: the preview stays `noindex` and names no main address.
- **`404.html`**, the page for an unknown address. Its links start at the site's root, because the web server can show it at any address. GitHub Pages picks it up by itself; on nginx it needs `error_page 404 /404.html;`. It carries `noindex` and is left out of the sitemap.

The addresses come from `LIVE_URL` and `PREVIEW_URL` at the top of `build.py`.

Every push to `main` runs `.github/workflows/pages.yml`. It builds with `--preview` and publishes `site/` to GitHub Pages. The workflow grants nothing by default: the build job can only read, and only the deploy job can publish or get a sign-in token.

Security: every page carries a small Content Security Policy (`object-src 'none'; base-uri 'self'`) in `build.py`. It blocks plugin content and a planted `<base>` tag, and it does not block scripts, fonts or analytics a host adds. A stricter policy, with a list of allowed script sources, belongs in the web server's headers, set by whoever hosts the site: a list in the page would block the host's own scripts (analytics, an ICP licence badge) without a word. The audit of December 2026 (Cloudflare's security-audit skill, 10 units) found no security defect.

## How it is put together

- `src/assets/css/site.css`: design tokens (brand blue `#2062a4`, navy, mist), components and motion. Interface motion stays under 300 ms; the few moves across the screen (see Motion below) take 0.4–0.5 s. Hover effects apply only to mouse pointers. The site respects the reduce-motion, reduce-transparency and increase-contrast settings.
- Shared sizes at the top of `site.css`, used instead of one-off values:
  - Corners: `--r-ctl` 10px (small controls), `--r-field` 12px (inputs, buttons, small tiles), `--r-card` 16px, `--r-panel` 24px. A box inside a rounded box with an inset (the sliding thumb of the homepage product switch) takes the outer corner minus the inset, so the two curves stay parallel.
  - Control heights: `--ctl-xs` 32, `--ctl-sm` 40, `--ctl-md` 48, `--ctl-lg` 54. Controls are centred with `inline-flex` and `line-height: 1`, so the menu links, tabs, jump links, the language switch, Back to top and Copy buttons are the same height in English and Thai. The menu links, product feature tabs, jump links, Back to top, Copy and tour buttons share one pill rule (search `site.css` for "One pill").
  - Card and panel titles: `--fs-title-sm` 18px, `--fs-title` 22px, `--fs-title-lg` 28px.
  - Focus ring: `--focus` (blue on light grounds, sky on navy ones, white on the blue closing band), 2px wide with a 2px gap. Set `--focus` on a section to change it there.
  - Section spacing: `--section-y`; two sections in a row on the same ground share one gap.
  - Text colours meet 4.5:1 on their own grounds (`--slate-2` grey, the amber and green chip text). Text in the demos is at least 12px, except drawings that screen readers skip.
- `src/assets/js/site.js`: the language switch (saved in `localStorage` as `dcm-lang`), the product demos, tabs, form checks and the contact hand-off. The switch is a group of two buttons, EN and ไทย; the one in use has `aria-pressed="true"`.
- Tabs (`data-tabs` in the markup, `initTabs` in `site.js`): add `data-tabs-stack` to keep the box one height whatever tab is open. Its panels then sit in one grid cell and the ones not shown are hidden with `visibility`, `inert` and `aria-hidden` instead of `hidden`, so the page below doesn't jump; `data-tabs-stack="all"` does the same for the demo's views (`data-view`). The homepage Solutions explorer and product switch, and both Products feature boxes, use it.
- `src/assets/img/`: the DCM, DTime and Dmeets logos, the office photo, the leader photos and the drawn Solutions illustrations (SVG). Solutions now uses three of them (custom software, digital consulting, PDPA); `sol-hr.svg` and `sol-meetings.svg` are kept but no page uses them, since those two sections show the products themselves.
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
- Vote report maker (`src/pages/vote-report.html`, `src/assets/js/vote-report.js`, the `.vm` rules in `site.css`): the visitor writes an agenda item, casts the votes of 3 to 15 members round a table, and a sample vote report fills in beside it, to print or save as a PDF (one A4 page, only the paper).
  - It is always marked as a sample, on screen and in print, and its footer says it isn't a record of a real meeting. Keep both: it carries the visitor's organization name and the Dmeets logo.
  - What is typed stays in the page. Nothing is stored or sent, and it is only written as text (`textContent`).
  - An item passes when For is more than half of the votes cast, the same rule as the vote on the Products page. The page says so, and that an organization's own rules may differ.
  - The parts of the report (item, votes cast, For, Against, Abstain, resolution) are the ones the Products page lists for Dmeets. The layout is ours, not a copy of the real report.
  - Linked from the homepage's Dmeets panel, the Products page ("Every vote ends in a report you can file"), the council vote on Use cases, and the footer.
- Demo planner (`src/pages/demo-planner.html`, `src/assets/js/demo-planner.js`, the `.dp` rules in `site.css`): the visitor chooses topics, a length, a team size and times, and a run sheet fills in beside them. Topics are only things DTime and Dmeets do; add one only when the product does it.
  - The plan keeps 10 minutes for questions (5 in a 30-minute demo) and shares the rest equally. Under 5 minutes a topic, it suggests fewer topics or a longer demo.
  - **Send this plan** opens the contact form with the plan as the message, in the language of the page. The plan travels in `sessionStorage` (`dcm-note`), so it stays in the visitor's browser tab until they press Send. `demo-planner.html?product=dtime` or `?product=dmeets` starts with that product's topics chosen.
- PDPA self-check (`src/pages/pdpa-check.html`, `src/assets/js/pdpa-check.js`, the `.pc` rules in `site.css`): ten questions, each with what the Act says and its section number, and a list at the end of what to look at first.
  - The law was written from the Act's official Thai text (Office of the Council of State) and checked against it section by section on 23 December 2026. It covers the Act only, not the Committee's notifications. A lawyer still has to approve it. If you change a sentence, have it checked again.
  - It never says an organization complies or doesn't. Keep it that way: ten Yes answers don't prove compliance, and a No doesn't prove a breach.
  - Answers stay in the page. "Ask DCM about these" puts only the topics, not the answers, in the contact form.
- Homepage, top to bottom: the hero (headline naming DTime and Dmeets, "Request a demo" and "Try the live demos", the line of the day and the stage below); About DCM (one band of facts about the CEO, worded as on `dej-udom-krairit.html`); the Solutions explorer; Featured products (try check-in and voting in place); a bento of five screens from the working demos, each linking to the demo or product section it comes from (still pictures with sample data: no figures, nothing counts up); Security (two plain lists of what DTime and Dmeets do, nothing that can't be checked); and the closing band. Add nothing to these that the products or the CEO's profile don't show.
- Homepage hero: the DTime dashboard and Dmeets on a phone are HTML recreations (sample data) drawn at a fixed design size (the dashboard 1080px wide, the phone 260px, so the phone's text shows near its real size) and scaled to their frames by `src/assets/js/hero-scene.js` (the CSS `tan(atan2())` value is only a no-script fallback, since Safari computes it wrongly). The dashboard's three cards read left to right in the day's order: attendance, approvals, then "My time off", which the phone covers; the phone never covers the approvals. The window has no foot: the hero's bottom edge cuts it, through filler rows only. The same script plays one working day once at least half the stage is on screen: Nattaya checks in and GPS confirms it, she approves Pichai's leave, the phone pastes a meeting ID and joins the board meeting, the resolution passes 7 to 1, and the signed minutes arrive. Each moment fills its dot on the line of page text above the stage (`[data-day]`), and its replay button plays the day again. With reduced motion it shows the finished day at once. While the hero's buttons are on screen, the header's "Request a demo" is an outline (`.is-hero` on the header), so the first screen has one solid button. On phones the dashboard switches to its own narrow layout (drawn 360px wide, so its text stays readable): the attendance card, then a pan down to the approvals for that step. The phone is hidden there.
- Interior pages (everything but Home) share these parts:
  - **Page hero** (`.page-hero`): the header's height plus 32px above, 32px below. The h1 names what the page offers (one step smaller than the home headline, `.h-1`). On Products and Contact it has two columns (`.page-hero__grid`): the words on the left, the page's first real object on the right (the DTime and Dmeets cards; email and phone). One column below 900px. Products' hero has its own "Request a demo" (`.page-hero__actions`); while it is on screen the header's demo button is an outline (`.is-hero`, set in `initHeader` in `site.js`).
  - **Closing band** (`.cta-band`): a heading that names the thing ("See DTime and Dmeets with your own team"), "Request a demo" (`contact.html?subject=demo`) and one second link. "Request a demo" / "ขอทดลองใช้งาน" is the only demo label on the site; the Products panels add `&product=dtime|dmeets`, which fills in the message.
  - **Plain facts only**: no figures, uptime, "end-to-end encryption", "enterprise-grade", security audits, "trusted", "proven", "affordable", support teams or reply times. Say what the products do.
- About: a factual lead (the company, what it makes, for whom, the Charn Issara Tower 1 office), Who we are (two paragraphs and the office photo), Leadership straight after it (the leader photos travel to the bio pages), then the closing band. No values, mission or vision.
- Products: hero with the DTime and Dmeets cards on the right, then each product: its description, the feature tabs, the working demo, and a panel with who it's for and "Request a demo" plus the live app link.
- Solutions: five sections with the "On this page" list beside them (it hides below 1000px, and below 760px of column width a section stacks). Time attendance and Online meetings show still crops of the products drawn with the demos' own parts and sample data (the DTime attendance and approvals cards, the Dmeets Polls panel after a vote); the other three keep their drawings. No status chips on the pictures.
- Contact: email and phone in the hero, the office and business hours beside the form, then four common questions as an open list (an h3 and a paragraph each; no accordion). Replies are promised only as "by email or phone", with no time.
- Bio pages: the role sits under the name as its subtitle. Dej-Udom's page says only what his profile says; Chanyanit's says only her title until her profile has been checked. Both end with the closing band.
- Demo windows (Products, Use cases): the real DTime and Dmeets logos in the app bars. Above 700px the window has a fixed height (the presenter and tours measure it), so a screen longer than the window ends in a 48px fade that takes its own space at the end, and the last row always scrolls clear of it. Each sample person keeps one avatar tone everywhere they appear (`av` in the demo data, `avatar--b|c|d` in the markup).
- Footer: its labels match the pages (Solutions links use the Solutions headings; About, Contact).
- Touch: small controls (the language switch, menu links, product feature tabs, breadcrumb links, the replay and tour buttons, text links, Copy buttons, the small demo buttons) keep their look but get a 44px touch area from an invisible `::after` (search `site.css` for "touch area"; the toggle switches and a few demo controls use `::before`). On phones the footer links are 44px-tall rows, and the hero, page-hero and closing-band buttons go full width.
- Leader photos: Prof. Dej-Udom's comes from the Dej-Udom & Associates website (a cut-out; the blue background is drawn in CSS). His bio page follows his English profile dated 17 April 2026; it keeps three facts from that site's founder page that the profile leaves out (founding the firm in 1986, the 2016 course text, the Legal Aid Committee), and where the two differ the profile wins. Chanyanit's has a "Save contact" card, `src/assets/chanyanit-krairit.vcf`.
- Live apps: Dmeets at https://dmeets.dcm.co.th and the DTime admin sign-in at https://dtimeadmin.dcm.co.th/login. Both are linked from the homepage, the Products page and the footer.
- Thai text sits next to the English in the markup: `data-th` for text, `data-th-ph` for placeholders, `data-th-al` for aria-labels and `data-th-alt` for alt text.
- Fonts: Anuphan for headings and IBM Plex Sans Thai Looped for body text, both from Google Fonts.

## Motion

Motion answers something the visitor did, or what comes into view as they scroll. Beyond that, only the homepage hero, the homepage app panels, the closing band's glow, the demo tours and the first few seconds of the dots (see The signal layer) move on their own. The owner wants the site lively, so keep this motion. Interface motion stays under 300ms and eases out on one curve, `--ease-out: cubic-bezier(.23, 1, .32, 1)`; only moves across the screen (between pages, Present, the tour pointer) take longer. The timings are tokens in `:root` in `site.css`, by role: `--t-press` 100ms, `--t-nudge` 150ms, `--t-swap-out` 120ms, `--t-swap-in` 180ms, `--t-num` 180ms, `--t-fade` 200ms, `--t-reveal` 200ms, `--t-move` 240ms, `--t-draw` 240ms and `--t-enter` 400ms (the first screen on a fresh landing). Hover effects only happen with a mouse or trackpad (`(hover: hover) and (pointer: fine)`). With reduced motion every one of these is off (the change happens at once, nothing shakes), and a browser without view transitions changes at once as before.

- **Between pages**: the page fades and rises into the next one (`@view-transition` in `site.css`). The leader photos travel between About and each bio page, and a product's logo, name and tagline travel from its home page card to its section on the Products page (`products.html#dtime`, `#dmeets`) and back. Off screen when the link is clicked, they leave with the page instead of flying in from far away (`initPageMoves` in `site.js`). A link to a part of a page opens right there instead of scrolling smoothly down from the top, which matters most for the QR links to the Use cases demos; in Chrome it also holds the first paint until that part has loaded, so the top doesn't flash first (the head script in `build.py`). The header is `position: fixed`, not sticky: Safari draws a sticky header blank during a transition on a scrolled page.
- **Arriving on a page**: on a fresh landing the first screen's parts (`[data-anim]`) settle in once: they fade in over 400ms and rise 12px, 60ms apart. Arriving from another page through a page transition, that transition is the entrance: the head script in `build.py` marks `html.from-vt` and the parts are simply there.
- **The signal layer** (`src/assets/js/signal.js`): one idea used across the site, a field of dots like the ones the map of Thailand is drawn with, that light up when something happens.
  - **Fields** sit behind page heroes, navy sections, closing bands and anything with `data-signal` (`light`, `dark` or `blue`). A ring opens each one the first time it is seen, the pointer lights the dots round it, a tap sends a ring out, and short packets run along the grid while the page scrolls.
  - **Product moments** send a ring from where they happen: `DCMSignal.ping(element)`. The hero's check-in, approval, vote and vote report do, and so do the vote report maker's stamp, a topic added to the demo plan and an answer in the self-check.
  - **The map** (`data-land`) sends packets between dots inside Thailand; none crosses the border.
  - **Cards** listed in `LIT` (or marked `data-lit`) take a soft light under the mouse.
  - Dots keep clear of words and buttons; mark anything else they should avoid with `data-quiet`. Whatever starts by itself stops within 5 seconds, and nothing is drawn while a field is still or off screen. With reduced motion the dots stand still.
- **Scrolling down** (`initScrollMotion` in `site.js`): each part plays once per page view, when it comes into view. Anything already on screen when the page opens is never hidden.
  - **Section headings** (`RISE_HEADS`) rise into view word by word from behind a mask, one line after another, and the lead paragraph under each heading fades up 12px after them.
  - **Groups** (`RISE_GROUPS`: the facts and leader cards on About, the books, the FAQ, the next steps and so on) bring their items up 24px on uneven gaps, so they arrive as a wave rather than a metronome.
  - **The bio timeline** draws a blue line down as the page scrolls, and each year's dot fills when the line reaches it.
  - **The closing band's** soft glow drifts only while the band is on screen.
  - **Leader cards** lift 2px on hover, and their photos zoom in slightly (CSS only, with a mouse).
  - Hero, page hero, forms, dialogs and the legal text never wait.
- **Homepage app panels** (`initApps` in `home.js`): when the DTime and Dmeets panels come into view, their parts slide in:
  - The phone and the vote report lead.
  - The time-off card, the back page and the waiting-room card follow.
  - The vote tallies count up.
  - The minutes' lines draw.
  - The "Passed" stamp lands with a small give in the page.
  - A soft ring then invites a tap on the hold button and on Admit: first about 2.5 seconds after the panels settle, then every 6 seconds, at most 5 times. It stops at the first touch.
- **EN/TH switch**: only the words change, and the two languages are never readable on top of each other: the old words blur out (160ms) and the new ones fade in 40ms later (220ms). Pictures on screen are the same in both languages, so for the length of the switch each one gets a name of its own (`holdPictures` in `site.js`, class `lang-media` in `site.css`) and stays still, or moves once if the text around it reflows; the photos inside the demo windows are left out, since other parts of a demo can cover them. The switch's thumb slides on top (240ms) as the labels change colour (200ms), and the switch gives a little under the finger (`scale(.97)`). Thai and English wrap to different lengths, so the switch keeps the reader's place: the line of text under the header stays where it was, again once the Thai font has loaded the first time. Browsers without view transitions get the old quick fade.
- **Present** (Use cases): the demo grows out of its place in the page onto the stage, and Exit shrinks it back as the stage fades. If its place is out of sight by then (Present step by step ending further down), it fades where it is. Out of full screen, it waits for the window to be its own size again so it lands in the right spot. Moving on to the next demo cross-fades. The tour starts once the zoom has landed (`glide` in `use-cases.js`).
- **Words and icons that change**: a label that changes in place (Copy → Copied, the DTime leave button's Send request → Request sent → New request, a demo toast whose message changes while it shows, the share dialog's Copy link) never jumps: the old words go up and out (120ms, with a 2px blur), and the new ones come up in 40ms later (180ms). The Copy buttons hold both labels in one cell, so they keep one width in either language; a toast or button whose words a script replaces eases to its new size (`swapText` in `site.js`, shared with the demos as `window.DCMMotion`). Copy buttons swap their icon for a check that draws itself (240ms). The menu button's two bars turn into a cross.
- **Phone menu**: the sheet fades and grows slightly out of the menu button (180ms, `@starting-style`), and its links follow 25ms apart. Closing, the whole sheet goes at once and faster (120ms).
- **Numbers in the demos**: a count the visitor changed (DTime's pending requests, Dmeets vote counts, the waiting room) comes up into place from a little below with a slight blur (180ms), in figures of even width. Never on the marketing pages' figures, and nothing counts up there.
- **Small feedback**: buttons and controls give a little when pressed (`scale(.97)`, 100ms), the language switch and the menu button included. "Learn more" arrows and the back-to-top arrow move 2 to 3px toward where they go on hover (150ms). A lazy picture that arrives after the page is drawn fades in over 200ms (opacity only); one already there doesn't blink.
- **Indicators**: the Solutions contents marker and the Use cases tour progress bar move and stretch on transforms only (`scaleY`, `scaleX`), not by changing their size.
- **Tour pointer** (Products and Use cases): the pointer aims low and to the right of what it clicks (85% across, at most 10px from its right edge; 70% down), so the arrow doesn't cover the words. The ring around the control travels with the pointer, over the same time on the same curve, and a ring that wasn't showing appears only when the pointer lands, never ahead of it.
- **Contact form**: a field's message opens under it (rows `0fr` to `1fr` with a fade, 200ms) instead of pushing the form down in one frame, and closes the same way. On Send only, never while typing, the first field to fix takes focus and shakes once (300ms, 6px). The consent box's tick draws itself in. The send button turns into the round mark of the panel that follows, and that panel's check draws itself. A message really sent then gets DTime's check-in ping; the email hand-off doesn't, because nothing has been sent yet.

## Contact form

By default, **Send by email** opens the visitor's email app with the message addressed to `contact@dcm.co.th`. To send straight from the page instead, put the address of a form service, or of your own API that accepts a JSON POST, in `form_endpoint` in `src/facts.json` (see Facts from DCM).

## Facts from DCM

Some parts of the site need facts only DCM has. They are built and stay hidden until the fact is in `src/facts.json`. Leave an entry blank and nothing about it shows. If an entry is half filled in, the build stops and says what is missing. Never fill one with an example: whatever is in this file is published.

| Entry | What it shows |
| --- | --- |
| `form_endpoint` | The contact form sends from the page instead of opening an email app. A whole `https://` address. |
| `line_name`, `line_url` | LINE on the Contact page and in the footer. |
| `customers` | "Organizations that use DTime and Dmeets" on the homepage. `permission` must be `true`: the customer has agreed to be named. |
| `setup_steps` | "What happens after you say yes" on Products. |
| `prices` | Prices on Products. |
| `visitor_counter` | The script of a visitor counting service, on the live site only. |
| `pdpa_check_approved` | `true` puts the PDPA self-check, and the links to it, on the live site. The preview always shows it, marked as a draft. |

How the entries are written:

```json
"customers": [
  { "name": "", "logo": "file-in-assets-img.png", "permission": true,
    "quote_en": "", "quote_th": "", "person_en": "", "person_th": "" }
],
"setup_steps": [
  { "title_en": "", "title_th": "", "text_en": "", "text_th": "" }
],
"prices": [
  { "name_en": "", "name_th": "", "price_en": "", "price_th": "",
    "unit_en": "", "unit_th": "", "covers_en": "", "covers_th": "" }
],
"visitor_counter": { "script": "https://...", "attributes": { "data-site": "" } }
```

A customer needs only `name` and `permission`; the logo and the quote are optional. A quote needs all four of its parts.

## Before going live

- [ ] Chanyanit Krairit: the Thai spelling of the name, and a bio (`src/pages/about.html`, `src/pages/chanyanit-krairit.html`). Her page now says only her title; add her LinkedIn link, what she does and her experience once the profile has been read.
- [ ] Privacy policy, section 8 (Security): it now says only "appropriate technical and organizational measures". Add specific measures (encryption, access controls, audits) only if DCM confirms them, and check the "Last updated" date.
- [ ] Confirm the About photo shows DCM's own office.
- [ ] Confirm that the About page may mention Dej-Udom & Associates.
- [ ] Homepage: confirm "Thai and English" (both products work in both languages) and "PDPA consulting" (offered as a service) under the hero buttons, and that the Security list matches how DTime and Dmeets are set up (`src/pages/index.html`).
- [ ] Prof. Dej-Udom's positions: his profile is in English only, so check the Thai names marked `CONFIRM` in `src/pages/dej-udom-krairit.html`: the Thai Bar's International Affairs Committee, the Advanced Judicial Administration Program, the two Senate committees, the National Reconciliation Commission (taken to be the 2005–2006 one, กอส.) and the Legal Governance Foundation (shown in English on the Thai page for now).
- [ ] Vote report maker: compare the sample with a real Dmeets vote report, and match its headings and order if they differ (`src/pages/vote-report.html`).
- [ ] PDPA self-check: a lawyer reads all ten questions in both languages, and DCM confirms it offers PDPA consulting. Then set `pdpa_check_approved` to `true` in `src/facts.json`. Until then the live build leaves the page out.
- [ ] `src/facts.json`: fill in what DCM supplies (see Facts from DCM). If a form service or a visitor counter is added, update the privacy policy to name it (section 9 covers cookies).
- [ ] The web server: show `404.html` for unknown addresses, open `about.html` at `/about` (the old site's addresses had no `.html`), and send `/case-studies` to `/use-cases.html`.
- [ ] Build without `--preview` for the live domain.
