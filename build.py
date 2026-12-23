#!/usr/bin/env python3
"""Assemble the DCM redesign into plain static HTML.

src/pages/*.html  -> site/*.html  (header, footer and icon sprite injected)
src/assets/       -> site/assets/

Each page starts with a JSON comment holding its metadata:
<!--{"key": "home", "title_en": "...", "title_th": "...", "desc": "..."}-->
Every page also gets its link preview (Open Graph) tags. The live build adds each page's main
address (canonical), sitemap.xml and a robots.txt that lets search engines in.
404.html is the page the web server shows for an unknown address.
Run:  python3 build.py             production build
      python3 build.py --preview   public preview: every page kept out of search engines
"""
import functools
import hashlib
import json
import pathlib
import re
import shutil
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT / "site"

# Where each build is served. Link previews and the sitemap need whole addresses.
LIVE_URL = "https://dcm.co.th/"
PREVIEW_URL = "https://shawnkrairit.github.io/dcm-website/"
SHARE_IMAGE = "assets/img/share.jpg"  # 1200 x 630, shown when a link is shared
NOT_FOUND = "404.html"

SHELL = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'">
<title>{{title_en}}</title>
<meta name="description" content="{{desc}}">
<meta name="title-th" content="{{title_th}}">
<meta name="theme-color" content="#2062A4">{{robots}}{{share}}
<link rel="icon" href="assets/img/dcm-logo.png">
<script>
  (function () {
    var d = document.documentElement;
    d.classList.add('js');
    // A shared link can carry ?lang=th or ?lang=en: it wins over the saved choice, is saved,
    // and leaves the address so a later switch of language is not undone on reload.
    var q = /[?&]lang=(th|en)(?:&|$)/.exec(location.search);
    var want = q ? q[1] : null;
    try {
      if (want) localStorage.setItem('dcm-lang', want);
      else want = localStorage.getItem('dcm-lang');
    } catch (e) {}
    // No link and no saved choice: a browser whose first language is Thai opens the site in Thai.
    // It is a default, not a choice, so it is not saved; a tap on EN or ไทย is, and wins from then on.
    if (!want) {
      var nl = (navigator.languages && navigator.languages[0]) || navigator.language || '';
      if (/^th(-|$)/i.test(nl)) want = 'th';
    }
    if (want === 'th') { d.lang = 'th'; d.dataset.lang = 'th'; }
    if (q) {
      try {
        var rest = location.search.replace(/([?&])lang=(?:th|en)(&|$)/, function (m, a, c) { return c ? a : ''; });
        history.replaceState(history.state, '', location.pathname + (rest === '?' ? '' : rest) + location.hash);
      } catch (e) {}
    }
    // A link to a part of a page (products.html#dtime, a QR code's use-cases.html#cafe): hold the
    // first paint until that part has loaded, so the page opens there rather than at its top,
    // and a product's logo travels to its real place.
    if (location.hash.length > 1) {
      var x = document.createElement('link');
      x.rel = 'expect';
      x.href = location.hash;
      x.setAttribute('blocking', 'render');
      document.head.appendChild(x);
      // Open at that part, not with a long smooth scroll down from the top; links within the
      // page scroll smoothly again once it has loaded.
      var de = document.documentElement;
      de.style.scrollBehavior = 'auto';
      addEventListener('load', function () { setTimeout(function () { de.style.removeProperty('scroll-behavior'); }, 600); });
      // Arriving by a link with a page transition, go there before the first frame is drawn
      // (the browser's own jump comes a frame late). Reload and Back keep their own place.
      addEventListener('pagereveal', function (e) {
        var a = window.navigation && navigation.activation;
        if (!e.viewTransition || (a && a.navigationType !== 'push' && a.navigationType !== 'replace')) return;
        var t = null;
        try { t = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (err) {}
        if (t) t.scrollIntoView({ behavior: 'instant' });
      });
    }
    // A view transition can be skipped (fast clicks, back/forward cache); swallow the expected rejection.
    function quiet(e) { var v = e.viewTransition, no = function () {}; if (v) { v.ready.catch(no); v.finished.catch(no); if (v.updateCallbackDone) v.updateCallbackDone.catch(no); } }
    addEventListener('pagereveal', quiet);
    addEventListener('pageswap', quiet);
  })();
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;500;600;700&family=Anuphan:wght@400;500;600;700&family=IBM+Plex+Sans+Thai+Looped:wght@400;500;600&display=swap">
<link rel="stylesheet" href="assets/css/site.css">
</head>
<body data-page="{{key}}">
{{sprite}}
<a class="skip-link" href="#main" data-th="ข้ามไปยังเนื้อหา">Skip to content</a>
{{header}}
<main id="main">
{{body}}
</main>
{{footer}}
<script src="assets/js/site.js" defer></script>
</body>
</html>
"""


@functools.lru_cache(maxsize=None)
def asset_version(path: str) -> str:
    """Short content hash of src/<path>, used as a ?v= cache-buster."""
    return hashlib.sha1((SRC / path).read_bytes()).hexdigest()[:10]


# Thai is written without spaces, so the browser finds line breaks with a word list, and that
# list splits many compounds and loanwords (กฎ|หมาย, เจ้า|ภาพ, ร้าน|กาแฟ, เรี|ยลไทม์). Every phrase
# in src/thai-keep.txt is kept on one line wherever it appears in a data-th value: it is wrapped
# in <thai-keep> (white-space: nowrap in site.css), which takes away the breaks inside it and
# leaves those around it. It is its own element, not a span, so no "… span" rule restyles it,
# and the run of text around it is held together in one plain inline <thai-text>.
THAI_LEADING_VOWEL = "เ-ไ"  # เ แ โ ใ ไ: written before the consonant they follow
THAI_MARK = "ัิ-ฺ็-๎"  # vowels and tone marks above or below a consonant
NOWRAP_TAG = re.compile(r"""class=["'][^"']*(?<![\w-])nowrap(?![\w-])""")
# An element and its data-th value. Its other attribute values may hold < or >, so they are
# skipped whole. Options, SVG text and the like take plain text only and are left alone.
DATA_TH = re.compile(r"""(<(\w[\w-]*)(?:[^<>"']|"[^"]*"|'[^']*')*?\sdata-th=)(["'])(.*?)\3""", re.S)
PLAIN_TEXT_ONLY = {"option", "textarea", "title", "text", "tspan", "desc"}
# Numbers stay with what they count: 2556–2559, 09:00–12:00, พ.ศ. 2563, ครั้งที่ 4/2569, 6.5 ชม.
THAI_NUMBER_KEEP = (
    r"\d+(?:[.:]\d+)?–\d+(?:[.:]\d+)?"
    r"|(?:พ\.ศ\.|พุทธศักราช) \d{4}"
    r"|(?:ครั้ง|รุ่น)?ที่ \d+(?:[/–]\d+)?"
    r"|\d+(?:\.\d+)? (?:ชม\.|วัน|นาที|คน)"
)


@functools.lru_cache(maxsize=None)
def thai_keep_pattern():
    path = SRC / "thai-keep.txt"
    if not path.exists():
        return None
    words = {w for line in path.read_text(encoding="utf-8").splitlines() if (w := line.split("#", 1)[0].strip())}
    if not words:
        return None
    longest_first = "|".join(re.escape(w) for w in sorted(words, key=len, reverse=True))
    return re.compile(rf"(?<![{THAI_LEADING_VOWEL}])(?:{longest_first}|{THAI_NUMBER_KEEP})(?![{THAI_MARK}])")


def keep_thai_phrases(html: str) -> str:
    pattern = thai_keep_pattern()
    if pattern is None:
        return html

    def one_value(m: re.Match) -> str:
        start, tag, quote, value = m.groups()
        if tag.lower() in PLAIN_TEXT_ONLY:
            return m.group(0)
        out, open_tags = [], []  # open_tags: is each open element a .nowrap one?
        for part in re.split(r"(<[^>]*>)", value):
            if part.startswith("</"):
                if open_tags:
                    open_tags.pop()
            elif part.startswith("<"):
                name = re.match(r"<\s*(\w+)", part)
                if name and name.group(1).lower() not in ("wbr", "br", "img") and not part.endswith("/>"):
                    open_tags.append(bool(NOWRAP_TAG.search(part)))
            elif part and not any(open_tags):
                kept = pattern.sub(lambda w: f"<thai-keep>{w.group(0)}</thai-keep>", part)
                # The run stays one piece in a flex or grid parent (a button, a tab, a list
                # item with an icon), where bare text beside elements would become separate items.
                if kept != part:
                    part = f"<thai-text>{kept}</thai-text>"
            out.append(part)
        return f"{start}{quote}{''.join(out)}{quote}"

    return DATA_TH.sub(one_value, html)


def page_url(base: str, name: str) -> str:
    return base if name == "index.html" else base + name


def share_tags(name: str, meta: dict, base: str, preview: bool) -> str:
    """The title, text and picture LINE, Facebook and others show for a shared link.

    They read the page without running its scripts, so they get the English title; the
    picture carries the headline in both languages.
    """
    url = page_url(base, name)
    tags = [
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="Digital Corporate Management">',
        f'<meta property="og:title" content="{meta["title_en"]}">',
        f'<meta property="og:description" content="{meta["desc"]}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:image" content="{base}{SHARE_IMAGE}?v={asset_version(SHARE_IMAGE)}">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:image:alt" content="DCM: time attendance and meeting software for Thai organizations">',
        '<meta name="twitter:card" content="summary_large_image">',
    ]
    # The preview is kept out of search engines, so it names no main address.
    if not preview:
        tags.insert(0, f'<link rel="canonical" href="{url}">')
    return "\n" + "\n".join(tags)


def from_root(html: str, base: str) -> str:
    """Point relative links at the site's root.

    The web server shows 404.html at whatever address was asked for (/old/page), where
    "assets/css/site.css" would be looked up under /old/. Links to #parts stay as they are.
    """
    root = urllib.parse.urlsplit(base).path
    return re.sub(r"""((?:href|src)=["'])(?![#/]|[a-z][a-z0-9+.-]*:)""", lambda m: m.group(1) + root, html)


def build(preview: bool = False) -> None:
    base = PREVIEW_URL if preview else LIVE_URL
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(SRC / "assets", OUT / "assets")

    partial = {p.stem: p.read_text(encoding="utf-8") for p in (SRC / "partials").iterdir()}

    listed = []  # the pages search engines should know about
    for page in sorted((SRC / "pages").glob("*.html"), key=lambda p: (p.name != "index.html", p.name)):
        raw = page.read_text(encoding="utf-8")
        match = re.match(r"<!--(.*?)-->\s*", raw, re.S)
        if not match:
            raise SystemExit(f"{page.name}: missing metadata comment")
        meta = json.loads(match.group(1))
        body = raw[match.end():]

        header = partial["header"].replace(
            f'data-key="{meta["key"]}"', f'data-key="{meta["key"]}" aria-current="page"'
        )
        not_found = page.name == NOT_FOUND
        if not not_found:
            listed.append(page.name)
        robots = "noindex, nofollow" if preview else "noindex" if not_found else ""
        html = SHELL
        for name, value in {
            "title_en": meta["title_en"],
            "title_th": meta["title_th"],
            "desc": meta["desc"],
            "key": meta["key"],
            "sprite": partial["icons"],
            "header": header,
            "footer": partial["footer"],
            "body": body,
            "robots": f'\n<meta name="robots" content="{robots}">' if robots else "",
            "share": "" if not_found else share_tags(page.name, meta, base, preview),
        }.items():
            html = html.replace("{{" + name + "}}", value)

        # Sprite icons sit next to visible text, so screen readers should skip them.
        html = re.sub(r'<svg class="(i[^"]*)">', r'<svg class="\1" aria-hidden="true">', html)

        # Thai compounds the browser would split stay on one line (see thai-keep.txt).
        html = keep_thai_phrases(html)

        # Notes for editors stay in src; the published pages do not carry them.
        html = re.sub(r"[ \t]*<!--.*?-->[ \t]*\n?", "", html, flags=re.S)

        # Stamp each stylesheet and script with a hash of its contents, so a browser
        # holding an older copy fetches the new one instead of mixing old and new files.
        html = re.sub(
            r'(?<=")(assets/(?:css|js)/[\w.-]+\.(?:css|js))(?=")',
            lambda m: m.group(1) + "?v=" + asset_version(m.group(1)),
            html,
        )

        if not_found:
            html = from_root(html, base)

        (OUT / page.name).write_text(html, encoding="utf-8")
        print(f"built {page.name}")

    # GitHub Pages: serve files as they are (no Jekyll).
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    if preview:
        (OUT / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
        print("preview: noindex on every page, robots.txt disallows all")
    else:
        urls = "".join(f"  <url><loc>{page_url(base, name)}</loc></url>\n" for name in listed)
        (OUT / "sitemap.xml").write_text(
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n',
            encoding="utf-8",
        )
        (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {base}sitemap.xml\n", encoding="utf-8")
        print(f"live: {len(listed)} pages in sitemap.xml, robots.txt lets search engines in")


if __name__ == "__main__":
    build(preview="--preview" in sys.argv[1:])
