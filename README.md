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

`build.py` adds the shared header, footer and icon sprite to every page, marks the current page in the nav, and removes the editor notes (`<!-- ... -->`) from the published HTML.

Every push to `main` runs `.github/workflows/pages.yml`. It builds with `--preview` and publishes `site/` to GitHub Pages.

## How it is put together

- `src/assets/css/site.css`: design tokens (brand blue `#2062a4`, navy, mist), components and motion. Interface motion stays under 300 ms. Hover effects apply only to mouse pointers. The site respects the reduce-motion, reduce-transparency and increase-contrast settings.
- `src/assets/js/site.js`: the language switch (saved in `localStorage` as `dcm-lang`), the product demos, tabs, form checks and the contact hand-off.
- `src/assets/img/`: the DCM, DTime and Dmeets logos, the office photo, the leader photo and five drawn Solutions illustrations (SVG).
- `src/assets/img/shots/`: real screens from DTime and Dmeets, shown on the homepage hero and the Products page. On Products, numbered hotspots explain each screen (the positions and notes are in the markup, as `--x`/`--y` percentages of the image); on phones the screen pans sideways so the dots stay on target. Before they were added, the DTime dashboard was cut above the "Out of office today" row, the list behind the Dmeets "New meeting" dialog was blurred, and a developer note was painted out of the mobile Create screen. Invoices, receipts, the meeting room and account screens were left out because they show client or personal data.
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
