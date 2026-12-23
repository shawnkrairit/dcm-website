/* DCM — the vote report maker (vote-report.html). Vanilla JS, no dependencies.
   The visitor writes an agenda item, casts the members' votes round a table, and the sample report
   beside it fills in as they go. Everything stays in the page: nothing is stored or sent, and what
   is typed is only ever written as text. */
(() => {
  'use strict';

  const box = document.querySelector('[data-vm]');
  if (!box) return;
  const $ = (s, c = box) => c.querySelector(s);
  const $$ = (s, c = box) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
  const num = (el, v) => (window.DCMMotion ? window.DCMMotion.num(el, v) : (el.textContent = String(v)));

  const MIN = 3, MAX = 15;
  const OUT = 'cubic-bezier(.23, 1, .32, 1)';
  const STR = {
    en: {
      kinds: ['For', 'Against', 'Abstain'],
      cast: 'votes cast', passed: 'Passed', failed: 'Not passed', pending: 'Waiting for the votes',
      of: (a, b) => `${a} of ${b}`,
      left: (n) => (n === 1 ? 'One more vote finishes the report.' : `${n} more votes finish the report.`),
      ready: 'Your report is ready.',
      seat: (n, k) => (k ? `Member ${n}: ${k}. Press to change.` : `Member ${n}: no vote yet`),
      said: (n, k, a, b) => `Member ${n} votes ${k}. ${a} of ${b} votes cast.`,
      all: (r) => `All the votes are in. ${r}.`,
      cleared: 'Votes cleared.',
      foot: (d) => [`Sample made on the DCM website, ${d}.`, 'Not a record of a real meeting.'],
      file: 'Sample vote report',
    },
    th: {
      kinds: ['เห็นชอบ', 'ไม่เห็นชอบ', 'งดออกเสียง'],
      cast: 'ลงคะแนนแล้ว', passed: 'ผ่าน', failed: 'ไม่ผ่าน', pending: 'รอผลการลงคะแนน',
      of: (a, b) => `${a} จาก ${b}`,
      left: (n) => `อีก ${n} เสียง รายงานจะเสร็จสมบูรณ์`,
      ready: 'รายงานของคุณพร้อมแล้ว',
      seat: (n, k) => (k ? `คนที่ ${n}: ${k} กดเพื่อเปลี่ยน` : `คนที่ ${n}: ยังไม่ลงคะแนน`),
      said: (n, k, a, b) => `คนที่ ${n} ลงคะแนน ${k} ลงคะแนนแล้ว ${a} จาก ${b}`,
      all: (r) => `ลงคะแนนครบแล้ว มติ${r}`,
      cleared: 'ล้างคะแนนแล้ว',
      foot: (d) => [`เอกสารตัวอย่าง จัดทำบนเว็บไซต์ DCM เมื่อ ${d}`, 'ไม่ใช่หลักฐานการประชุมจริง'],
      file: 'ตัวอย่างรายงานผลการลงคะแนน',
    },
  };
  const th = () => root.lang === 'th';
  const s = () => STR[th() ? 'th' : 'en'];
  const MARKS = ['M20 6 9 17l-5-5', 'M18 6 6 18M6 6l12 12', 'M5 12h14'];

  const seatsBox = $('[data-seats]');
  const paper = $('[data-paper]');
  const stamp = $('[data-stamp]');
  const say = $('[data-say]');
  const inputs = Object.fromEntries($$('[data-in]').map((el) => [el.dataset.in, el]));
  const outs = Object.fromEntries($$('[data-out]').map((el) => [el.dataset.out, el]));

  let votes = Array(7).fill(null); // null, 0 For, 1 Against, 2 Abstain; in seat order
  let when = new Date();           // the time on the report: now, then the moment the vote closed
  let run = 0;                     // "Let the rest vote" stops when this changes
  let closed = null;               // the result standing on the paper: 'passed', 'failed' or null
  let shownOnce = false;           // phones: the paper has been scrolled to for this item
  let idea = null;                 // the example that filled the agenda item

  const tally = () => {
    const c = [0, 0, 0];
    votes.forEach((v) => { if (v !== null) c[v] += 1; });
    return c;
  };

  /* ---- Dates: 23 December 2026 in English, B.E. in Thai, as on the site's other samples ---- */
  function dates(d) {
    const p = (n) => String(n).padStart(2, '0');
    const part = (loc, o) => new Intl.DateTimeFormat(loc, o).format(d);
    if (th()) {
      const day = part('th-TH', { weekday: 'long' });
      const be = d.getFullYear() + 543;
      const time = `${p(d.getHours())}.${p(d.getMinutes())} น.`;
      return {
        long: `${day.startsWith('วัน') ? day : 'วัน' + day}ที่ ${d.getDate()} ${part('th-TH', { month: 'long' })} ${be} เวลา ${time}`,
        short: `${d.getDate()} ${part('th-TH', { month: 'short' })} ${be} เวลา ${time}`,
      };
    }
    const time = `${p(d.getHours())}:${p(d.getMinutes())}`;
    return {
      long: `${part('en-GB', { weekday: 'long' })} ${d.getDate()} ${part('en-GB', { month: 'long' })} ${d.getFullYear()}, ${time}`,
      short: `${d.getDate()} ${part('en-GB', { month: 'short' })} ${d.getFullYear()}, ${time}`,
    };
  }

  /* ---- The table: seats at equal distances round an ellipse, wide times as wide as it is high ---- */
  function places(n, wide) {
    const steps = 720, pts = [], at = (i) => {
      const a = (i / steps) * 2 * Math.PI - Math.PI / 2;
      return [Math.cos(a), Math.sin(a)];
    };
    const len = [0];
    for (let i = 1; i <= steps; i += 1) {
      const [x0, y0] = at(i - 1), [x1, y1] = at(i);
      len.push(len[i - 1] + Math.hypot((x1 - x0) * wide, y1 - y0));
    }
    for (let k = 0, i = 0; k < n; k += 1) {
      while (len[i] < (k / n) * len[steps]) i += 1;
      pts.push(at(i));
    }
    return pts;
  }
  function drawSeats() {
    while (seatsBox.children.length > votes.length) seatsBox.lastElementChild.remove();
    while (seatsBox.children.length < votes.length) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vm-seat';
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span aria-hidden="true"></span>';
      b.lastElementChild.textContent = String(seatsBox.children.length + 1);
      seatsBox.append(b);
    }
    const seat = seatsBox.firstElementChild.offsetWidth;
    const room = seatsBox.parentElement;
    places(votes.length, (room.clientWidth - seat) / (room.clientHeight - seat) || 2).forEach(([x, y], i) => {
      seatsBox.children[i].style.setProperty('--x', x.toFixed(4));
      seatsBox.children[i].style.setProperty('--y', y.toFixed(4));
    });
    // One stop for the Tab key; the arrow keys go from seat to seat.
    if (!$('.vm-seat[tabindex="0"]')) [...seatsBox.children].forEach((b, i) => { b.tabIndex = i ? -1 : 0; });
  }

  /* ---- Everything on the screen, from the state above ---- */
  function render() {
    const t = s();
    const c = tally();
    const n = votes.length;
    const cast = c[0] + c[1] + c[2];
    const next = votes.indexOf(null);
    const done = cast === n;
    const result = done ? (c[0] * 2 > n ? 'passed' : 'failed') : null;
    if (done && !closed) when = new Date();

    Object.entries(inputs).forEach(([k, el]) => {
      const typed = el.value.trim();
      outs[k].textContent = typed || el.placeholder;
      outs[k].classList.toggle('is-example', !typed);
    });
    const d = dates(when);
    $('[data-when]').textContent = d.long;
    t.foot(d.short).forEach((line, i) => { $$('[data-foot] span')[i].textContent = line; });

    [...seatsBox.children].forEach((b, i) => {
      const v = votes[i];
      const was = b.dataset.v || '';
      b.dataset.v = v === null ? '' : String(v);
      b.classList.toggle('is-next', i === next);
      b.setAttribute('aria-label', t.seat(i + 1, v === null ? '' : t.kinds[v]));
      if (v !== null) b.querySelector('path').setAttribute('d', MARKS[v]);
      if (v !== null && was !== b.dataset.v && !reduce) {
        b.animate([{ scale: '.7' }, { scale: '1.12', offset: 0.45 }, { scale: '1' }], { duration: 260, easing: OUT });
      }
    });

    num($('[data-cast]'), cast);
    $('[data-of]').textContent = `/${n}`;
    const word = $('[data-table-t]');
    word.textContent = done ? t[result] : t.cast;
    box.dataset.result = result || '';
    $('[data-size-n]').textContent = String(n);
    $$('[data-size]').forEach((b) => b.setAttribute('aria-disabled', String(+b.dataset.size < 0 ? n <= MIN : n >= MAX)));

    [0, 1, 2].forEach((k) => {
      num($(`[data-n="${k}"]`), c[k]);
      num($(`[data-r="${k}"]`), c[k]);
    });
    $$('[data-cast-vote], [data-rest]').forEach((b) => b.setAttribute('aria-disabled', String(done)));
    $('[data-clear]').setAttribute('aria-disabled', String(!cast));

    $('[data-r-cast]').textContent = t.of(cast, n);
    $('[data-result]').textContent = done ? t[result] : t.pending;
    $('[data-left]').textContent = done ? t.ready : t.left(n - cast);
    $$('[data-print-report], [data-another]').forEach((b) => { b.disabled = !done; });

    stamp.textContent = result ? t[result] : '';
    if (result !== closed) {
      closed = result;
      if (result) close();
    }
  }

  /* The last vote is in: on a phone the paper is below the table, so go to it; then the stamp falls. */
  function close() {
    const r = paper.getBoundingClientRect();
    const away = matchMedia('(max-width: 900px)').matches && !shownOnce && (r.top > innerHeight * 0.45 || r.bottom < innerHeight * 0.4);
    shownOnce = true;
    if (reduce) {
      if (away) paper.scrollIntoView({ block: 'center', behavior: 'instant' });
      return;
    }
    if (away) setTimeout(() => { if (closed) stamp.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 380);
    const delay = away ? 1000 : 160;
    stamp.getAnimations().forEach((a) => a.cancel());
    // Falls fast onto the paper, then gives a little and settles (as on the home page).
    stamp.animate([
      { opacity: 0, transform: 'rotate(-18deg) scale(1.9)', easing: 'cubic-bezier(.55, 0, 1, .45)' },
      { opacity: 0.9, transform: 'rotate(-5deg) scale(.94)', offset: 0.6, easing: OUT },
      { opacity: 0.9, transform: 'rotate(-7deg) scale(1)' },
    ], { duration: 480, delay, fill: 'backwards' });
    paper.animate([{ scale: '1' }, { scale: '.988', offset: 0.35 }, { scale: '1' }], { duration: 300, delay: delay + 288 });
    // The stamp lands and the dots behind the paper feel it (signal.js).
    if (window.DCMSignal) window.DCMSignal.ping(paper, { delay: delay + 288, power: 1, width: 40, speed: 700 });
  }

  const announce = (text) => { say.textContent = text; };
  function vote(seat, kind) {
    votes[seat] = kind;
    render();
    const t = s();
    const cast = votes.filter((v) => v !== null).length;
    announce(closed ? `${t.said(seat + 1, t.kinds[kind], cast, votes.length)} ${t.all(t[closed])}` : t.said(seat + 1, t.kinds[kind], cast, votes.length));
  }
  const off = (b) => b.getAttribute('aria-disabled') === 'true';

  /* ---- Step 1: the words, on the paper as they are typed ---- */
  Object.entries(inputs).forEach(([k, el]) => {
    el.addEventListener('input', () => { if (k === 'item') idea = null; render(); });
    el.addEventListener('focus', () => outs[k].classList.add('is-lit'));
    el.addEventListener('blur', () => outs[k].classList.remove('is-lit'));
  });
  $$('[data-idea]').forEach((b) => b.addEventListener('click', () => {
    idea = b;
    inputs.item.value = b.textContent;
    render();
    if (!reduce) outs.item.animate([{ opacity: 0, translate: '0 5px' }, { opacity: 1, translate: '0 0' }], { duration: 240, easing: OUT });
  }));
  $('form').addEventListener('submit', (e) => e.preventDefault());

  /* ---- Step 2: the votes ---- */
  $$('[data-cast-vote]').forEach((b) => b.addEventListener('click', () => {
    run += 1;
    const seat = votes.indexOf(null);
    if (seat >= 0) vote(seat, +b.dataset.castVote);
  }));
  seatsBox.addEventListener('click', (e) => {
    const b = e.target.closest('.vm-seat');
    if (!b) return;
    run += 1;
    const i = [...seatsBox.children].indexOf(b);
    stop(i);
    vote(i, votes[i] === null ? 0 : (votes[i] + 1) % 3);
  });
  function stop(i) { [...seatsBox.children].forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; }); }
  seatsBox.addEventListener('keydown', (e) => {
    const all = [...seatsBox.children];
    const i = all.indexOf(document.activeElement);
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (i < 0 || to === undefined) return;
    e.preventDefault();
    const k = (to + all.length) % all.length;
    stop(k);
    all[k].focus();
  });
  // The members still to vote do so one after another, mostly For. Any other press stops them.
  $('[data-rest]').addEventListener('click', (e) => {
    if (off(e.currentTarget)) return;
    const mine = (run += 1);
    const step = () => {
      const seat = votes.indexOf(null);
      if (mine !== run || seat < 0) return;
      const r = Math.random();
      vote(seat, r < 0.72 ? 0 : r < 0.86 ? 1 : 2);
      if (reduce) step(); else setTimeout(step, 130);
    };
    step();
  });
  $('[data-clear]').addEventListener('click', (e) => {
    if (off(e.currentTarget)) return;
    run += 1;
    votes.fill(null);
    shownOnce = false;
    when = new Date();
    render();
    announce(s().cleared);
  });
  $$('[data-size]').forEach((b) => b.addEventListener('click', () => {
    if (off(b)) return;
    run += 1;
    const n = Math.min(MAX, Math.max(MIN, votes.length + (+b.dataset.size)));
    if (n < votes.length) votes.length = n; else votes.push(null);
    drawSeats();
    render();
  }));

  /* ---- Step 3: keep it, or go on to the next item of the same meeting ---- */
  const print = $('[data-print-report]');
  print.addEventListener('click', () => window.print());
  // The apps that open links in a browser of their own (LINE, Facebook, Instagram) often can't print.
  if (/\bLine\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent)) $('[data-inapp]').hidden = false;
  // The page's title is the file name a browser offers for a PDF.
  let title = null;
  addEventListener('beforeprint', () => {
    title = document.title;
    const org = inputs.org.value.trim();
    document.title = org ? `${s().file} - ${org}` : s().file;
  });
  addEventListener('afterprint', () => { if (title !== null) document.title = title; title = null; });

  $('[data-another]').addEventListener('click', () => {
    run += 1;
    // The finished sheet is lifted away and a clean one is under it.
    if (!reduce) {
      const old = paper.cloneNode(true);
      old.setAttribute('aria-hidden', 'true');
      old.removeAttribute('data-paper');
      old.classList.add('is-leaving');
      paper.parentElement.append(old);
      const gone = old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate(12%, -14%) rotate(7deg)' }], { duration: 420, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' });
      gone.finished.then(() => old.remove(), () => old.remove());
      paper.animate([{ transform: 'scale(.97)' }, { transform: 'none' }], { duration: 480, easing: OUT });
    }
    votes.fill(null);
    inputs.item.value = '';
    idea = null;
    shownOnce = false;
    when = new Date();
    render();
    inputs.item.focus();
  });

  document.addEventListener('langchange', () => {
    if (idea) inputs.item.value = idea.textContent; // an example follows the language; typed words stay
    render();
  });
  // Back and reload: the browser puts the typed words back after this has run.
  addEventListener('pageshow', render);

  addEventListener('resize', drawSeats);

  drawSeats();
  render();
})();
