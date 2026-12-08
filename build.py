#!/usr/bin/env python3
"""Assemble the DCM redesign into plain static HTML.

src/pages/*.html  -> site/*.html  (header, footer and icon sprite injected)
src/assets/       -> site/assets/

Each page starts with a JSON comment holding its metadata:
<!--{"key": "home", "title_en": "...", "title_th": "...", "desc": "..."}-->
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

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT / "site"

SHELL = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{title_en}}</title>
<meta name="description" content="{{desc}}">
<meta name="title-th" content="{{title_th}}">
<meta name="theme-color" content="#2062A4">{{robots}}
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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anuphan:wght@400;500;600;700&family=IBM+Plex+Sans+Thai+Looped:wght@400;500;600&display=swap">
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


def build(preview: bool = False) -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(SRC / "assets", OUT / "assets")

    partial = {p.stem: p.read_text(encoding="utf-8") for p in (SRC / "partials").iterdir()}

    for page in sorted((SRC / "pages").glob("*.html")):
        raw = page.read_text(encoding="utf-8")
        match = re.match(r"<!--(.*?)-->\s*", raw, re.S)
        if not match:
            raise SystemExit(f"{page.name}: missing metadata comment")
        meta = json.loads(match.group(1))
        body = raw[match.end():]

        header = partial["header"].replace(
            f'data-key="{meta["key"]}"', f'data-key="{meta["key"]}" aria-current="page"'
        )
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
            "robots": '\n<meta name="robots" content="noindex, nofollow">' if preview else "",
        }.items():
            html = html.replace("{{" + name + "}}", value)

        # Sprite icons sit next to visible text, so screen readers should skip them.
        html = re.sub(r'<svg class="(i[^"]*)">', r'<svg class="\1" aria-hidden="true">', html)

        # Notes for editors stay in src; the published pages do not carry them.
        html = re.sub(r"[ \t]*<!--.*?-->[ \t]*\n?", "", html, flags=re.S)

        # Stamp each stylesheet and script with a hash of its contents, so a browser
        # holding an older copy fetches the new one instead of mixing old and new files.
        html = re.sub(
            r'(?<=")(assets/(?:css|js)/[\w.-]+\.(?:css|js))(?=")',
            lambda m: m.group(1) + "?v=" + asset_version(m.group(1)),
            html,
        )

        (OUT / page.name).write_text(html, encoding="utf-8")
        print(f"built {page.name}")

    # GitHub Pages: serve files as they are (no Jekyll).
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    if preview:
        (OUT / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
        print("preview: noindex on every page, robots.txt disallows all")


if __name__ == "__main__":
    build(preview="--preview" in sys.argv[1:])
