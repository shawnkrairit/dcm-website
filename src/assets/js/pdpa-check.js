/* DCM: the PDPA self-check (pdpa-check.html). Vanilla JS, no dependencies.
   One question at a time; each answer fills a column of ten dots on the board beside it, and the
   columns lead back to their questions. At the end: what to look at first, in the Act's own terms.
   Answers live in this page only. "Ask DCM about these" keeps the list of topics in this tab for
   the contact form; nothing is sent until the visitor sends that form. */
(() => {
  'use strict';

  const box = document.querySelector('[data-pc]');
  if (!box) return;
  const $ = (s, c = box) => c.querySelector(s);
  const $$ = (s, c = box) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
  const OUT = 'cubic-bezier(.23, 1, .32, 1)';
  const DOTS = 10;
  const FILL = { yes: 10, unsure: 5, no: 1, na: 0 };

  const STR = {
    en: {
      count: (a, b) => `Question ${a} of ${b}`,
      a: { yes: 'Yes', unsure: 'Not sure', no: 'No', na: "Doesn't apply" },
      col: (n, t, a) => `Question ${n}, ${t}: ${a || 'no answer yet'}`,
      said: (a, n) => `${a}. ${n} answered.`,
      done: (n) => (n === 0 ? 'No gaps in your ten answers' : n === 1 ? 'One thing to look at' : `${n} things to look at`),
      sub: (y, na) => `You answered Yes to ${y} of 10${na ? `, and ${na} ${na === 1 ? "doesn't" : "don't"} apply to you` : ''}.`,
      first: 'Start with the ones you answered No to.',
      only: 'Start by finding out the answer to these.',
      clear: 'Keep in mind that these ten questions don\'t cover every duty under the Act.',
      msg: 'We completed the PDPA self-check on your website and would like to ask about these topics:', msg0: 'We completed the PDPA self-check on your website and would like to talk about the PDPA.',
      file: 'PDPA self-check',
    },
    th: {
      count: (a, b) => `ข้อ ${a} จาก ${b}`,
      a: { yes: 'ใช่', unsure: 'ไม่แน่ใจ', no: 'ไม่ใช่', na: 'ไม่เกี่ยวข้อง' },
      col: (n, t, a) => `ข้อ ${n} ${t}: ${a || 'ยังไม่ได้ตอบ'}`,
      said: (a, n) => `${a} ตอบแล้ว ${n} ข้อ`,
      done: (n) => (n === 0 ? 'ไม่พบช่องว่างจากคำตอบทั้ง 10 ข้อ' : `มี ${n} เรื่องที่ควรตรวจสอบ`),
      sub: (y, na) => `คุณตอบ “ใช่” ${y} จาก 10 ข้อ${na ? ` และไม่เกี่ยวข้อง ${na} ข้อ` : ''}`,
      first: 'เริ่มจากข้อที่ตอบว่า “ไม่ใช่” ก่อน',
      only: 'เริ่มจากการหาคำตอบของข้อเหล่านี้',
      clear: 'โปรดทราบว่าคำถามทั้ง 10 ข้อนี้ไม่ได้ครอบคลุมทุกหน้าที่ตามกฎหมาย',
      msg: 'เราทำแบบตรวจสอบ PDPA บนเว็บไซต์ของคุณแล้ว และอยากสอบถามเรื่องต่อไปนี้', msg0: 'เราทำแบบตรวจสอบ PDPA บนเว็บไซต์ของคุณแล้ว และอยากปรึกษาเรื่อง PDPA',
      file: 'แบบตรวจสอบ PDPA',
    },
  };
  const s = () => STR[root.lang === 'th' ? 'th' : 'en'];
  const plain = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.trim(); };
  const words = (el, lang) => (lang === 'th' ? plain(el.dataset.th) : plain(el.dataset.en !== undefined ? el.dataset.en : el.innerHTML));

  const qs = $$('.pc-q');
  const board = $('[data-board]'), answers = $('[data-answers]'), back = $('[data-back]'), count = $('[data-count]'), done = $('[data-done]'), list = $('[data-list]');
  const given = Array(qs.length).fill(null);
  let at = 0, busy = false;

  /* ---- The board: a column of dots for each question ---- */
  const cols = qs.map((q, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pc-col';
    b.innerHTML = `<span class="pc-col__d">${'<i></i>'.repeat(DOTS)}</span><span class="pc-col__n">${i + 1}</span>`;
    // The dots light from the foot of the column up
    [...b.firstElementChild.children].forEach((d, k) => { d.style.transitionDelay = `${(DOTS - 1 - k) * 32}ms`; });
    b.addEventListener('click', () => { if (given[i] !== null || i <= reached()) show(i, true); });
    board.append(b);
    return b;
  });
  const reached = () => { const i = given.indexOf(null); return i < 0 ? qs.length : i; };

  function paint() {
    cols.forEach((b, i) => {
      const a = given[i];
      b.dataset.a = a || '';
      b.classList.toggle('is-at', i === at && done.hidden);
      b.setAttribute('aria-disabled', String(a === null && i > reached()));
      b.setAttribute('aria-label', s().col(i + 1, qs[i].querySelector('[data-t]').textContent.trim(), a && s().a[a]));
      [...b.firstElementChild.children].forEach((d, k) => d.classList.toggle('is-on', a !== null && DOTS - k <= FILL[a]));
    });
    count.textContent = s().count(Math.min(at + 1, qs.length), qs.length);
    $$('.pc-a').forEach((b) => b.setAttribute('aria-pressed', String(done.hidden && given[at] === b.dataset.a)));
  }

  /* ---- One question at a time: the old one leaves towards where the reader came from ---- */
  function show(i, focus) {
    const from = done.hidden ? qs[at] : done, dir = done.hidden && i < at ? -1 : 1;
    const to = i < qs.length ? qs[i] : done;
    if (from === to && !from.hidden) { if (focus) qs[i].querySelector('h2').focus({ preventScroll: true }); return; }
    if (to === done) finish();
    at = Math.min(i, qs.length - 1);
    const end = to === done;
    qs.forEach((q) => { q.hidden = q !== to; });
    done.hidden = !end;
    list.hidden = answers.hidden = count.hidden = end;
    back.hidden = end || i === 0;
    if (!end) $('.pc-a--na').hidden = !qs[i].hasAttribute('data-na');
    paint();
    box.classList.toggle('is-done', end);
    if (!reduce) {
      const parts = end ? [...done.children].filter((c) => !c.hidden) : [...to.children];
      parts.forEach((p, k) => p.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, delay: k * 50, easing: OUT, fill: 'backwards' }));
    }
    if (focus) {
      const h = to.querySelector('h2');
      h.focus({ preventScroll: true });
      // On a phone a long question can leave the next one's first line above the screen
      const top = box.querySelector('.pc__ask').getBoundingClientRect().top, head = (document.querySelector('.site-header') || h).offsetHeight;
      if (top < head || top > innerHeight * 0.6) scrollTo({ top: scrollY + top - head - 24, behavior: reduce ? 'instant' : 'smooth' });
    }
  }

  function answer(a) {
    if (busy) return;
    given[at] = a;
    paint();
    $('[data-say]').textContent = s().said(s().a[a], given.filter((x) => x !== null).length);
    if (window.DCMSignal) window.DCMSignal.ping(cols[at], { power: a === 'yes' ? 0.9 : 0.6, width: 34 });
    busy = true;
    const next = given.every((x) => x !== null) ? qs.length : at + 1 < qs.length ? at + 1 : given.indexOf(null);
    // Long enough to see the column fill
    setTimeout(() => { busy = false; show(next, true); }, reduce ? 0 : 420);
  }

  /* ---- The end: No first, then Not sure, each with what the Act says ---- */
  function finish() {
    const pick = (a) => qs.filter((q, i) => given[i] === a);
    const no = pick('no'), unsure = pick('unsure'), yes = pick('yes').length, na = pick('na').length;
    const todo = [...no, ...unsure];
    $('[data-done-h]').textContent = s().done(todo.length);
    $('[data-done-p]').textContent = `${s().sub(yes, na)} ${todo.length ? (no.length ? s().first : s().only) : s().clear}`;
    const ol = $('[data-todo]');
    ol.textContent = '';
    ol.hidden = !todo.length;
    todo.forEach((q) => {
      const li = document.createElement('li');
      const a = given[qs.indexOf(q)];
      li.className = `pc-todo pc-todo--${a}`;
      const h = document.createElement('h3'), tag = document.createElement('span'), p = document.createElement('p'), sec = document.createElement('small');
      h.textContent = q.querySelector('[data-t]').textContent.trim();
      tag.textContent = s().a[a];
      h.append(' ', tag);
      p.textContent = q.querySelector('[data-law]').textContent.trim();
      sec.textContent = q.querySelector('[data-sec]').textContent.trim();
      li.append(h, p);
      // The section number, unless the text already names it
      if (!(sec.textContent.match(/\d+(\(\d\))?/g) || []).every((n) => p.textContent.includes(n))) li.append(sec);
      ol.append(li);
    });
    $('[data-askus]').href = 'contact.html?subject=other&note=check';
  }
  function keep() {
    const ids = [...qs.filter((q, i) => given[i] === 'no'), ...qs.filter((q, i) => given[i] === 'unsure')];
    const text = (lang) => (ids.length ? `${STR[lang].msg}\n${ids.map((q) => `- ${words(q.querySelector('[data-t]'), lang)}`).join('\n')}` : STR[lang].msg0);
    try { sessionStorage.setItem('dcm-note', JSON.stringify({ from: 'check', subject: 'other', en: text('en'), th: text('th') })); } catch (e) { /* storage is off: the form opens empty */ }
  }

  $$('.pc-a').forEach((b) => b.addEventListener('click', () => answer(b.dataset.a)));
  back.addEventListener('click', () => { if (!busy) show(at - 1, true); });
  $('[data-askus]').addEventListener('click', keep);
  $('[data-print]').addEventListener('click', () => window.print());
  $('[data-again]').addEventListener('click', () => { given.fill(null); show(0, true); });
  document.addEventListener('langchange', () => { if (!done.hidden) finish(); paint(); });
  let title = '';
  addEventListener('beforeprint', () => { title = document.title; document.title = s().file; });
  addEventListener('afterprint', () => { if (title) document.title = title; });

  box.classList.add('is-live');
  count.hidden = answers.hidden = false;
  $('[data-board-wrap]').hidden = false;
  qs.forEach((q, i) => { q.hidden = i !== 0; });
  paint();
})();
