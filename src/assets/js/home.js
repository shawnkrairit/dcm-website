/* Home page, below the hero.
   1. The statement "Data stored in Thailand." assembles once as it scrolls in (the dot map of Thailand
      beside it appears north to south at the same time): each grapheme rises
      into place (Thai is split with Intl.Segmenter by grapheme, so vowel and tone marks stay on their
      consonant). When it is done the heading gets its own markup back, so the language switch and
      the browser's kerning see plain text again. Phones and reduced motion: it is simply there.
   2. The leave request beside the DTime phone can be approved or rejected, and undone. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.23, 1, .32, 1)';

  /* ---------- 1. The statement ---------- */
  function initStatement() {
    var box = document.querySelector('[data-stmt]');
    if (!box) return;
    var h = box.querySelector('.stmt__h');
    var p = box.querySelector('.stmt__p');
    if (!h || reduce || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    if (!window.matchMedia('(min-width: 641px)').matches) return;

    var seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter(document.documentElement.lang === 'th' ? 'th' : 'en', { granularity: 'grapheme' }) : null;
    var graphemes = function (s) {
      if (seg) return Array.from(seg.segment(s), function (x) { return x.segment; });
      return Array.from(s);
    };

    box.classList.add('is-armed');

    // Wrap each word (or each Thai phrase) in a no-break box, and each grapheme in its own span.
    var pieces = [];
    function split(node) {
      Array.from(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span');
            w.className = 'stmt__w';
            graphemes(part).forEach(function (g) {
              var s = document.createElement('span');
              s.className = 'stmt__g';
              s.textContent = g;
              w.appendChild(s);
              pieces.push(s);
            });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'WBR') {
          split(n);
        }
      });
    }

    var io = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      var html = h.innerHTML;
      // The segmenter follows the language on show now, not the one the page loaded in.
      seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter(document.documentElement.lang === 'th' ? 'th' : 'en', { granularity: 'grapheme' }) : null;
      h.setAttribute('aria-label', h.textContent);
      split(h);
      var step = Math.min(34, 700 / Math.max(pieces.length, 1));
      var last;
      pieces.forEach(function (s, i) {
        last = s.animate(
          [{ opacity: 0, transform: 'translateY(.42em)' }, { opacity: 1, transform: 'none' }],
          { duration: 560, delay: i * step, easing: EASE, fill: 'backwards' }
        );
      });
      box.classList.remove('is-armed');
      // The country appears north to south while the words rise, done a little after the last of them.
      var map = box.querySelector('.stmt__map');
      if (map) map.animate(
        [{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }],
        { duration: Math.max(900, pieces.length * step + 400), easing: EASE, fill: 'backwards' }
      );
      if (p) p.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 400, delay: pieces.length * step + 120, easing: EASE, fill: 'backwards' });
      var restore = function () {
        // Only if nothing (a language switch) has replaced the words meanwhile.
        if (h.querySelector('.stmt__g')) h.innerHTML = html;
        h.removeAttribute('aria-label');
      };
      if (last) last.finished.then(restore, restore); else restore();
    }, { threshold: 0.45 });
    // A language switch before the line has played needs nothing: the reveal splits whatever words
    // are on show when it starts. A switch during it replaces the spans, and restore() then stands aside.
    io.observe(box);
  }

  /* ---------- 2. The leave request ---------- */
  function initRequest() {
    document.querySelectorAll('[data-req]').forEach(function (req) {
      req.addEventListener('click', function (e) {
        var act = e.target.closest('[data-req-act]');
        if (act) {
          req.dataset.state = act.dataset.reqAct;
          var undo = req.querySelector('[data-req-undo]');
          if (undo) undo.focus({ preventScroll: true });
          return;
        }
        if (e.target.closest('[data-req-undo]')) {
          var was = req.dataset.state;
          delete req.dataset.state;
          var back = req.querySelector('[data-req-act="' + was + '"]');
          if (back) back.focus({ preventScroll: true });
        }
      });
    });
  }

  /* The two app panels, the first time they come into view:
     DTime: the phone rises, then the leave request lands beside it, tilted, and settles.
     Dmeets: the report rises while the sheet behind it fans out; its tally counts up row by row and
     its text lines write themselves; the waiting room slides in from the lower left; the Passed stamp
     lands last and the page gives under it.
     Then each panel invites a try with a soft ring from its one button (Check in, Admit): the first
     about 2.5 s after the panel has settled and every 6 s after, the two panels taking turns, five
     times at most, only while the panel is on screen, and never again once the visitor has touched it.
     Reduced motion: none of it; everything stands as drawn. */
  function initApps() {
    var stages = document.querySelectorAll('.app-panel__stage');
    if (!stages.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
    var OUT = 'cubic-bezier(.22, 1, .36, 1)';

    function go(el, frames, opts) {
      if (!el) return null;
      var o = { easing: OUT, fill: 'backwards' };
      for (var k in opts) o[k] = opts[k];
      return el.animate(frames, o);
    }
    // Opacity arrives in half the time the move takes, so a part is solid well before it settles.
    function enter(el, from, delay, dur) {
      go(el, [{ opacity: 0 }, { opacity: 1 }], { duration: dur * 0.5, delay: delay });
      go(el, [{ translate: from.translate || '0 0', rotate: from.rotate || '0deg', scale: from.scale || '1' },
        { translate: '0 0', rotate: '0deg', scale: '1' }], { duration: dur, delay: delay });
    }
    // Counts up from 0 on the animations' own clock (an empty animation as the timer), so the
    // number keeps step with the moving parts, including when they are paused or skipped ahead.
    function count(b, delay, dur) {
      var m = b.textContent.match(/^(\D*)(\d+)([\s\S]*)$/);
      if (!m) return;
      var to = +m[2];
      var clock = b.animate([], { duration: dur, delay: delay, fill: 'both', easing: 'cubic-bezier(.33, 1, .68, 1)' });
      var step = function () {
        var p = clock.effect.getComputedTiming().progress || 0;
        b.textContent = m[1] + Math.round(to * p) + m[3];
        if (clock.playState !== 'finished') requestAnimationFrame(step);
        else b.textContent = m[1] + to + m[3];
      };
      step();
    }
    function ring(el) {
      var cs = getComputedStyle(el);
      var base = cs.boxShadow === 'none' ? '' : cs.boxShadow + ', ';
      var tint = cs.backgroundColor.replace(/^rgba?\(([^,]+),([^,]+),([^,)]+).*$/, 'rgba($1,$2,$3,');
      el.animate([{ boxShadow: base + '0 0 0 0 ' + tint + '.5)' }, { boxShadow: base + '0 0 0 18px ' + tint + '0)' }],
        { duration: 1400, easing: 'cubic-bezier(.23, 1, .32, 1)' });
    }
    function invite(stage, find, first) {
      var touched = false, seen = true, runs = 0;
      ['pointerdown', 'keydown', 'focusin'].forEach(function (t) {
        stage.addEventListener(t, function () { touched = true; });
      });
      new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(stage);
      var tick = function () {
        if (touched || runs >= 5) return;
        var el = find();
        if (el && el.getClientRects().length && seen && !document.hidden) { ring(el); runs++; }
        setTimeout(tick, 6000);
      };
      setTimeout(tick, first);
    }

    function playDTime(stage) {
      enter(stage.querySelector('.phone'), { translate: '0 56px' }, 0, 900);
      enter(stage.querySelector('.app-sat--leave'), { translate: '44px 28px', rotate: '5deg', scale: '.92' }, 260, 860);
      invite(stage, function () { return stage.querySelector('.hold__face'); }, 3400);
    }
    function playDmeets(stage) {
      var page = stage.querySelector('.vdoc__page:not(.vdoc__page--back)');
      enter(stage.querySelector('.vdoc'), { translate: '0 64px' }, 0, 940);
      go(stage.querySelector('.vdoc__page--back'),
        [{ transform: 'none' }, { transform: 'rotate(-4deg) translate(-12px, 10px)' }], { duration: 820, delay: 320 });
      enter(stage.querySelector('.app-sat--wait'), { translate: '-28px 40px', scale: '.96' }, 420, 880);
      [560, 640, 710, 770].forEach(function (d, i) {
        var b = stage.querySelectorAll('.vdoc__tally b')[i];
        if (b) count(b, d, 620);
      });
      Array.prototype.forEach.call(stage.querySelectorAll('.vdoc__lines i'), function (line, i) {
        go(line, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 560, delay: 980 + i * 60 });
      });
      var stamp = stage.querySelector('.vdoc__stamp');
      // Falls fast onto the paper (ease in), then gives a little and settles (ease out).
      go(stamp, [
        { opacity: 0, transform: 'rotate(-18deg) scale(1.9)', easing: 'cubic-bezier(.55, 0, 1, .45)' },
        { opacity: 0.88, transform: 'rotate(-6deg) scale(.94)', offset: 0.6, easing: 'cubic-bezier(.23, 1, .32, 1)' },
        { opacity: 0.88, transform: 'rotate(-8deg) scale(1)' }
      ], { duration: 520, delay: 1360, easing: 'linear' });
      go(page, [{ scale: '1' }, { scale: '.985', offset: 0.35 }, { scale: '1' }], { duration: 320, delay: 1672, fill: 'none' });
      invite(stage, function () { return stage.querySelector('.wr__admit'); }, 6400);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target.querySelector('.vdoc')) playDmeets(e.target); else playDTime(e.target);
        e.target.classList.remove('apps-wait');
      });
    }, { threshold: 0.3 });
    Array.prototype.forEach.call(stages, function (st) {
      var r = st.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) return; // on screen already: it stands as drawn
      st.classList.add('apps-wait');
      io.observe(st);
    });
  }

  function boot() { initStatement(); initRequest(); initApps(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
