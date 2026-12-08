/* DCM — site behaviour. Vanilla JS, no dependencies. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     Strings that JavaScript writes at runtime
     ------------------------------------------------------------------ */
  const STR = {
    en: {
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      passed: 'Resolution passed',
      notPassed: 'Resolution not passed',
      report: 'Vote report 4-2569.pdf',
      revote: 'Vote again',
      castVote: 'Cast your vote to see the report.',
      joined: '{name} joined the meeting',
      nobodyWaiting: 'No one is waiting.',
      copied: 'Copied',
      mailSubject: 'Website inquiry',
      mailTo: 'To',
      mailSubjectLabel: 'Subject',
      sendFailed: "We couldn't send your message. Check your connection and try again, or email contact@dcm.co.th.",
      openNow: 'Open now, until 18:00',
      closedNow: 'Closed now. We reply on the next business day.',
      errName: 'Enter your full name.',
      errEmail: 'Enter an email address like name@company.com.',
      errSubject: 'Choose a subject.',
      errMessage: 'Write at least 10 characters so we know how to help.',
      errConsent: 'Tick the box so we can use your details to reply.',
      msgDtime: "I'd like to book a demo of DTime for our team.",
      msgDmeets: "I'd like to book a demo of Dmeets for our meetings.",
      requestSent: 'Request sent',
      newRequest: 'New request',
      sendRequest: 'Send request',
      leaveApproved: 'Leave approved by HR manager',
      replay: 'Replay the day',
      greetMorning: 'Good morning',
      greetAfternoon: 'Good afternoon',
      greetEvening: 'Good evening',
    },
    th: {
      openMenu: 'เปิดเมนู',
      closeMenu: 'ปิดเมนู',
      passed: 'ผ่านมติ',
      notPassed: 'ไม่ผ่านมติ',
      report: 'รายงานผลการลงมติ 4-2569.pdf',
      revote: 'ลงคะแนนใหม่',
      castVote: 'ลงคะแนนเพื่อดูรายงานผล',
      joined: '{name} เข้าร่วมประชุมแล้ว',
      nobodyWaiting: 'ไม่มีผู้รอเข้าห้อง',
      copied: 'คัดลอกแล้ว',
      mailSubject: 'ติดต่อจากเว็บไซต์',
      mailTo: 'ถึง',
      mailSubjectLabel: 'เรื่อง',
      sendFailed: 'ส่งข้อความไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง หรืออีเมลถึง contact@dcm.co.th',
      openNow: 'เปิดทำการอยู่ ถึง 18.00 น.',
      closedNow: 'ปิดทำการ เราจะตอบกลับในวันทำการถัดไป',
      errName: 'กรุณากรอกชื่อ-นามสกุล',
      errEmail: 'กรุณากรอกอีเมลให้ถูกต้อง เช่น name@company.com',
      errSubject: 'กรุณาเลือกหัวข้อ',
      errMessage: 'กรุณาพิมพ์ข้อความอย่างน้อย 10 ตัวอักษร',
      errConsent: 'กรุณายืนยันความยินยอม เพื่อให้เราใช้ข้อมูลติดต่อกลับได้',
      msgDtime: 'ต้องการนัดหมายเดโม DTime สำหรับทีมของเรา',
      msgDmeets: 'ต้องการนัดหมายเดโม Dmeets สำหรับการประชุมของเรา',
      requestSent: 'ส่งคำขอแล้ว',
      newRequest: 'ส่งคำขอใหม่',
      sendRequest: 'ส่งคำขอลา',
      leaveApproved: 'ผู้จัดการฝ่ายบุคคลอนุมัติแล้ว',
      replay: 'เล่นอีกครั้ง',
      greetMorning: 'สวัสดีตอนเช้า',
      greetAfternoon: 'สวัสดีตอนบ่าย',
      greetEvening: 'สวัสดีตอนเย็น',
    },
  };

  let lang = root.lang === 'th' ? 'th' : 'en';
  const t = (k) => (STR[lang] && STR[lang][k]) || STR.en[k] || k;
  const locale = () => (lang === 'th' ? 'th-TH' : 'en-GB');

  /* ------------------------------------------------------------------
     Language: every translatable element carries its Thai in data-th;
     English is captured from the markup on first switch.
     ------------------------------------------------------------------ */
  const ATTRS = [
    ['thPh', 'placeholder'],
    ['thAl', 'aria-label'],
    ['thAlt', 'alt'],
  ];

  function applyLang(next) {
    lang = next;
    root.lang = next;
    root.dataset.lang = next;

    $$('[data-th]').forEach((el) => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      el.innerHTML = next === 'th' ? el.dataset.th : el.dataset.en;
    });

    ATTRS.forEach(([key, attr]) => {
      $$(`[data-${key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}]`).forEach((el) => {
        const store = key + 'En';
        if (el.dataset[store] === undefined) el.dataset[store] = el.getAttribute(attr) || '';
        el.setAttribute(attr, next === 'th' ? el.dataset[key] : el.dataset[store]);
      });
    });

    const thTitle = $('meta[name="title-th"]');
    if (thTitle) {
      if (!root.dataset.titleEn) root.dataset.titleEn = document.title;
      document.title = next === 'th' ? thTitle.content : root.dataset.titleEn;
    }

    document.dispatchEvent(new CustomEvent('langchange', { detail: next }));
  }

  /* Thai and English wrap to different lengths, so a switch moves everything below the first
     change. Keep the reader's place: whatever sits just under the header stays there. Returns
     the step to run once the new language is in. */
  function holdPlace() {
    const main = $('main');
    if (scrollY < 4 || !main) return () => {};
    const head = $('.site-header');
    const y = (head ? head.getBoundingClientRect().bottom : 0) + 16;
    // The line of text being read: the smallest translated element across the reading line,
    // else the first one below it. A [data-th] element stays in the page on a switch (only its
    // words change), unlike text a script draws, which may be drawn again.
    let across = null, below = null;
    $$('[data-th]', main).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.height || r.bottom <= y - 2000 || r.top >= innerHeight) return;
      if (r.top <= y && r.bottom > y) { if (!across || r.height < across.r.height) across = { el, r }; }
      else if (r.top > y && (!below || r.top < below.r.top)) below = { el, r };
    });
    const pick = across || below;
    if (!pick) return () => {};
    const { el, r } = pick;
    const f = pick === across ? (y - r.top) / r.height : 0; // how far through it the reader is
    root.style.overflowAnchor = 'none'; // the browser's own scroll anchoring would fight this
    const fix = () => {
      if (!el.isConnected) return;
      const n = el.getBoundingClientRect();
      const dy = n.top + f * n.height - (r.top + f * r.height);
      if (n.height && Math.abs(dy) >= 1) scrollTo({ top: scrollY + dy, behavior: 'instant' });
    };
    const release = () => requestAnimationFrame(() => { root.style.overflowAnchor = ''; });
    return () => {
      fix();
      // The first time, the Thai font may still be on its way and move the words again when
      // it lands: hold the place once more then, unless the reader has scrolled since.
      if (!document.fonts || document.fonts.status !== 'loading') { release(); return; }
      const at = scrollY;
      document.fonts.ready.then(() => { if (Math.abs(scrollY - at) < 2) fix(); release(); });
    };
  }

  let langMove = null; // the language switch's view transition, while it runs
  function switchLang(next) {
    const keep = holdPlace();
    const swap = () => { applyLang(next); keep(); };
    if (reduce) { swap(); return; }
    if (document.startViewTransition) {
      // The page cross-fades: what is the same in both languages stays still and only the words change.
      root.classList.add('vt-lang');
      const vt = document.startViewTransition(swap);
      langMove = vt;
      vt.finished.finally(() => { if (langMove === vt) { langMove = null; root.classList.remove('vt-lang'); } });
      return;
    }
    const fading = $$('main, .site-footer');
    fading.forEach((el) => { el.style.transition = 'opacity .14s'; el.style.opacity = '0'; });
    setTimeout(() => {
      swap();
      fading.forEach((el) => { el.style.transition = 'opacity .24s cubic-bezier(.22,1,.36,1)'; el.style.opacity = ''; });
    }, 140);
  }

  function initLang() {
    if (lang === 'th') applyLang('th');
    root.classList.add('lang-ready');

    $$('[data-lang-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = lang === 'th' ? 'en' : 'th';
        try { localStorage.setItem('dcm-lang', next); } catch (e) { /* private mode */ }
        switchLang(next);
      });
    });
  }

  /* ------------------------------------------------------------------
     Header: condensed on scroll, hover pill, mobile menu
     ------------------------------------------------------------------ */
  function initHeader() {
    const header = $('[data-header]');
    if (!header) return;

    let ticking = false;
    const update = () => {
      header.classList.toggle('is-scrolled', scrollY > 8 || document.body.classList.contains('menu-open'));
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    const nav = $('[data-nav]');
    const pill = nav && $('.nav__pill', nav);
    if (nav && pill) {
      $$('.nav__link', nav).forEach((a) => {
        a.addEventListener('mouseenter', () => {
          const first = !nav.classList.contains('is-hovering');
          if (first) pill.classList.add('no-anim');
          pill.style.setProperty('--x', a.offsetLeft + 'px');
          pill.style.setProperty('--w', a.offsetWidth + 'px');
          nav.classList.add('is-hovering');
          if (first) requestAnimationFrame(() => requestAnimationFrame(() => pill.classList.remove('no-anim')));
        });
      });
      nav.addEventListener('mouseleave', () => nav.classList.remove('is-hovering'));
    }

    const burger = $('[data-burger]');
    const menu = $('[data-mobile-menu]');
    if (!burger || !menu) return;
    $$('.mobile-menu__nav a', menu).forEach((a, i) => a.style.setProperty('--k', i));

    const setLabel = () => burger.setAttribute('aria-label', t(menu.hidden ? 'openMenu' : 'closeMenu'));
    // While the menu covers the page, keep keyboard and screen-reader focus inside the menu and header.
    const backdrop = () => [$('main'), $('.site-footer'), $('.skip-link')].filter(Boolean);
    const open = () => {
      backdrop().forEach((el) => { el.inert = true; });
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
      burger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      update();
      setLabel();
    };
    const close = () => {
      backdrop().forEach((el) => { el.inert = false; });
      menu.classList.remove('is-open');
      menu.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      update();
      setLabel();
    };
    burger.addEventListener('click', () => (menu.hidden ? open() : close()));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); burger.focus(); } });
    addEventListener('resize', () => { if (innerWidth > 960 && !menu.hidden) close(); });
    $$('a', menu).forEach((a) => a.addEventListener('click', close));
    document.addEventListener('langchange', setLabel);
    setLabel();
  }

  /* ------------------------------------------------------------------
     Bangkok clocks and dates
     ------------------------------------------------------------------ */
  const bkk = (opts) => new Intl.DateTimeFormat(locale(), { timeZone: 'Asia/Bangkok', ...opts });
  const bkkTime = (secs) =>
    bkk({ hour: '2-digit', minute: '2-digit', ...(secs ? { second: '2-digit' } : {}), hourCycle: 'h23' }).format(new Date());

  function tickClocks() {
    $$('[data-clock]').forEach((el) => { el.textContent = bkkTime(el.dataset.clock === 'hms'); });
    const hour = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
    const greet = t(hour < 12 ? 'greetMorning' : hour < 17 ? 'greetAfternoon' : 'greetEvening');
    $$('[data-greet]').forEach((el) => { if (el.textContent !== greet) el.textContent = greet; });
    $$('[data-date]').forEach((el) => {
      const long = el.dataset.date === 'long';
      el.textContent = bkk(long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date());
    });
  }
  function initClocks() {
    if (!$('[data-clock], [data-date], [data-greet]')) return;
    tickClocks();
    setInterval(tickClocks, 1000);
    document.addEventListener('langchange', tickClocks);
  }

  /* ------------------------------------------------------------------
     Count-up numbers
     ------------------------------------------------------------------ */
  function countUp(el, to, { dur = 1400, decimals = 0, suffix = '', from = 0 } = {}) {
    if (reduce) { el.textContent = to.toFixed(decimals) + suffix; return; }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = (from + (to - from) * eased).toFixed(decimals) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------
     In-view: adds .is-in once, fires 'inview'
     ------------------------------------------------------------------ */
  function initInView() {
    const els = $$('[data-inview]');
    if (!els.length) return;
    const fire = (el) => { el.classList.add('is-in'); el.dispatchEvent(new CustomEvent('inview')); };
    if (!('IntersectionObserver' in window)) { els.forEach(fire); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { fire(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -5% 0px' });
    els.forEach((el) => io.observe(el));
  }

  function initCounts() {
    $$('[data-count]').forEach((el) => {
      const host = el.closest('[data-inview]');
      const suffix = el.dataset.suffix || '';
      const from = parseFloat(el.dataset.from || 0);
      if (!reduce) el.textContent = from + suffix;
      const run = () => countUp(el, parseFloat(el.dataset.count), { suffix, from, decimals: +(el.dataset.decimals || 0) });
      if (host) host.addEventListener('inview', run, { once: true }); else run();
    });
  }

  /* Small generated visuals: data-gen="20" makes 20 <i> children */
  function initGenerated() {
    $$('[data-gen]').forEach((el) => {
      const n = +el.dataset.gen;
      const dip = el.dataset.dip ? el.dataset.dip.split(',').map(Number) : [];
      const frag = document.createDocumentFragment();
      for (let i = 0; i < n; i++) {
        const node = document.createElement('i');
        node.style.setProperty('--k', i);
        if (dip.includes(i)) node.className = 'dip';
        frag.appendChild(node);
      }
      el.prepend(frag);
    });

    $$('[data-week]').forEach((el) => {
      const cls = { o: '', l: 'week__cell--late', v: 'week__cell--leave', x: 'week__cell--off' };
      let k = 0;
      el.dataset.week.split('|').forEach((row) => {
        const [who, tone, cells] = row.split(':');
        const a = document.createElement('i');
        a.className = 'avatar ' + (tone ? 'avatar--' + tone : '');
        a.textContent = who;
        el.appendChild(a);
        cells.split(',').forEach((c) => {
          const cell = document.createElement('span');
          cell.className = 'week__cell ' + cls[c];
          cell.style.setProperty('--k', k++);
          el.appendChild(cell);
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     Hero: a working day replayed on the time rail
     ------------------------------------------------------------------ */
  function initToday() {
    const el = $('[data-today]');
    if (!el) return;
    const items = $$('.rail__item', el);
    const rail = $('.rail', el);
    const status = $('[data-status]', el);
    let timers = [];

    const step = (i) => {
      items[i].classList.add('is-on');
      rail.style.setProperty('--p', i / (items.length - 1));
      if (i === 1 && status) timers.push(setTimeout(() => status.classList.add('is-done'), reduce ? 0 : 650));
      if (i === 2) $$('[data-to]', items[i]).forEach((n) => countUp(n, +n.dataset.to, { dur: 900 }));
    };

    const play = () => {
      timers.forEach(clearTimeout);
      timers = [];
      items.forEach((it) => it.classList.remove('is-on'));
      status && status.classList.remove('is-done');
      rail.style.setProperty('--p', 0);
      $$('[data-to]', el).forEach((n) => { n.textContent = '0'; });
      // A page script can take over the timing (the home hero's scene) and light each step itself.
      if (el.dataset.driven) { el.dispatchEvent(new CustomEvent('today:play')); return; }
      if (reduce) { items.forEach((_, i) => step(i)); return; }
      items.forEach((_, i) => timers.push(setTimeout(() => step(i), 700 + i * 1100)));
    };
    el.todayStep = step;
    el.todayPlay = play;

    const replay = $('[data-replay]', el);
    if (replay) replay.addEventListener('click', play);
    play();
  }

  /* ------------------------------------------------------------------
     Tabs (ARIA): data-tabs="vertical" | "horizontal"
     ------------------------------------------------------------------ */
  function initTabs() {
    $$('[data-tabs]').forEach((box) => {
      const own = (el) => el.closest('[data-tabs]') === box;
      const tabs = $$('[role="tab"]', box).filter(own);
      const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
      const ind = $$('[data-tabs-indicator]', box).filter(own)[0];
      const views = $$('[data-view]', box).filter(own);
      const vertical = box.dataset.tabs === 'vertical';

      const place = () => {
        const a = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
        if (!ind || !a) return;
        if (vertical) {
          ind.style.setProperty('--y', a.offsetTop + 'px');
          ind.style.setProperty('--h', a.offsetHeight + 'px');
        } else {
          ind.style.setProperty('--x', a.offsetLeft + 'px');
          ind.style.setProperty('--w', a.offsetWidth + 'px');
        }
      };

      const enter = (el) => {
        if (!el) return;
        el.hidden = false;
        el.classList.remove('is-entering');
        void el.offsetWidth;
        el.classList.add('is-entering', 'is-live');
      };

      const select = (i, focus) => {
        tabs.forEach((tab, j) => {
          const on = i === j;
          tab.setAttribute('aria-selected', String(on));
          tab.tabIndex = on ? 0 : -1;
          const p = panels[j];
          if (!p) return;
          if (on) enter(p); else { p.hidden = true; p.classList.remove('is-live'); }
        });
        views.forEach((v, j) => { if (j === i) enter(v); else { v.hidden = true; v.classList.remove('is-live'); } });
        if (focus) tabs[i].focus();
        place();
        box.dispatchEvent(new CustomEvent('tabchange', { detail: { index: i } }));
      };

      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(i));
        tab.addEventListener('keydown', (e) => {
          const [prev, next] = vertical ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
          let n = null;
          if (e.key === next) n = (i + 1) % tabs.length;
          if (e.key === prev) n = (i - 1 + tabs.length) % tabs.length;
          if (e.key === 'Home') n = 0;
          if (e.key === 'End') n = tabs.length - 1;
          if (n !== null) { e.preventDefault(); select(n, true); }
        });
      });

      // First panel comes alive when the block scrolls into view
      const start = () => {
        const i = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
        if (panels[i]) panels[i].classList.add('is-live');
        if (views[i]) views[i].classList.add('is-live');
      };
      if (box.hasAttribute('data-inview')) box.addEventListener('inview', start, { once: true }); else start();

      place();
      if ('ResizeObserver' in window) new ResizeObserver(place).observe(box);
      document.addEventListener('langchange', () => requestAnimationFrame(place));
      if (document.fonts) document.fonts.ready.then(place);
    });
  }

  /* ------------------------------------------------------------------
     DTime: press and hold to check in
     ------------------------------------------------------------------ */
  function initHold() {
    $$('[data-checkin]').forEach((wrap) => {
      const btn = $('[data-hold]', wrap);
      const face = $('.checkin', wrap);
      const done = $('.checkin__done', wrap);
      const stamp = $('[data-checkin-time]', wrap);
      const undo = $('[data-undo]', wrap);
      if (!btn) return;

      const DUR = 900;
      let p = 0;
      let holding = false;
      let raf = 0;
      let t0 = 0;
      const set = (v) => { p = v; btn.style.setProperty('--p', v.toFixed(4)); };

      const complete = () => {
        holding = false;
        btn.classList.remove('is-holding');
        if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(25);
        stamp.textContent = bkkTime(false);
        face.hidden = true;
        done.hidden = false;
        if (undo) undo.focus({ preventScroll: true });
      };
      const tick = (now) => {
        const v = Math.min(1, (now - t0) / DUR);
        set(v);
        if (v >= 1) { complete(); return; }
        raf = requestAnimationFrame(tick);
      };
      const begin = () => {
        if (holding) return;
        holding = true;
        btn.classList.add('is-holding');
        t0 = performance.now() - p * DUR;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(tick);
      };
      const cancel = () => {
        if (!holding) return;
        holding = false;
        btn.classList.remove('is-holding');
        cancelAnimationFrame(raf);
        const from = p;
        const r0 = performance.now();
        const back = (now) => {
          if (holding) return;
          const v = Math.max(0, from * (1 - (now - r0) / 260));
          set(v);
          if (v > 0) raf = requestAnimationFrame(back);
        };
        raf = requestAnimationFrame(back);
      };

      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        begin();
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* pointer already released */ }
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => btn.addEventListener(ev, cancel));
      btn.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin(); }
      });
      btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') cancel(); });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());

      if (undo) undo.addEventListener('click', () => {
        done.hidden = true;
        face.hidden = false;
        set(0);
        btn.focus({ preventScroll: true });
      });
    });
  }

  /* ------------------------------------------------------------------
     Dmeets: cast a vote
     ------------------------------------------------------------------ */
  function initVotes() {
    $$('[data-vote]').forEach((el) => {
      const base = el.dataset.base.split(',').map(Number);
      const btns = $$('[data-choice]', el);
      const fills = $$('.vbar__fill', el);
      const nums = $$('.vbar b', el);
      const result = $('[data-vote-result]', el);
      let counts = base.slice();
      let voted = false;

      const render = () => {
        const total = counts.reduce((a, b) => a + b, 0);
        fills.forEach((f, i) => f.style.setProperty('--v', (counts[i] / total).toFixed(3)));
        nums.forEach((n, i) => { n.textContent = counts[i]; });
      };
      const showResult = () => {
        if (!voted) { result.innerHTML = `<span>${t('castVote')}</span>`; return; }
        const passed = counts[0] > counts[1] + counts[2];
        result.innerHTML =
          `<span class="chip ${passed ? 'chip--green' : 'chip--amber'}"><svg class="i"><use href="#i-check"/></svg>${t(passed ? 'passed' : 'notPassed')}</span>` +
          `<span class="doc-chip"><svg class="i"><use href="#i-file"/></svg>${t('report')}</span>` +
          `<button class="link-btn" type="button" data-revote>${t('revote')}</button>`;
        $('[data-revote]', result).addEventListener('click', () => {
          voted = false;
          counts = base.slice();
          btns.forEach((x) => { x.disabled = false; x.setAttribute('aria-pressed', 'false'); });
          render();
          showResult();
          btns[0].focus({ preventScroll: true });
        });
      };

      btns.forEach((b) => b.addEventListener('click', () => {
        voted = true;
        counts = base.slice();
        counts[+b.dataset.choice] += 1;
        btns.forEach((x) => { x.disabled = true; x.setAttribute('aria-pressed', String(x === b)); });
        render();
        showResult();
      }));

      render();
      showResult();
      document.addEventListener('langchange', showResult);
    });
  }

  /* ------------------------------------------------------------------
     Small product interactions
     ------------------------------------------------------------------ */
  function initSwitches() {
    $$('[role="switch"]').forEach((sw) => {
      sw.addEventListener('click', () => {
        if (sw.disabled) return;
        sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
      });
    });
  }

  function initPicks() {
    $$('[data-pick-group]').forEach((group) => {
      const picks = $$('.pick', group);
      picks.forEach((p) => p.addEventListener('click', () => {
        picks.forEach((x) => x.setAttribute('aria-pressed', String(x === p)));
      }));
    });
  }

  function initLeave() {
    $$('[data-leave]').forEach((el) => {
      const btn = $('[data-leave-submit]', el);
      const status = $('[data-status]', el);
      const note = $('[data-leave-note]', el);
      if (!btn) return;
      let state = 0;
      const label = () => {
        btn.textContent = t(['sendRequest', 'requestSent', 'newRequest'][state]);
        btn.disabled = state === 1;
        if (note) note.textContent = state === 2 ? t('leaveApproved') : '';
      };
      btn.addEventListener('click', () => {
        if (state) {
          state = 0;
          status.hidden = true;
          status.classList.remove('is-done');
          label();
          return;
        }
        state = 1;
        status.hidden = false;
        label();
        setTimeout(() => { if (state) { state = 2; status.classList.add('is-done'); label(); } }, reduce ? 0 : 1400);
      });
      document.addEventListener('langchange', label);
      label();
    });
  }

  function initWaiting() {
    $$('[data-waiting]').forEach((list) => {
      const count = $('[data-participants]');
      list.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-admit]');
        if (!btn) return;
        const li = btn.closest('li');
        const name = $('.who', li).textContent;
        li.classList.add('is-leaving');
        setTimeout(() => {
          li.remove();
          if (count) count.textContent = +count.textContent + 1;
          if (!$('li', list)) {
            const p = document.createElement('p');
            p.className = 'waiting__empty';
            p.textContent = t('nobodyWaiting');
            list.after(p);
          }
        }, reduce ? 0 : 320);
        toast(t('joined').replace('{name}', name));
      });
    });
  }

  let toastEl;
  let toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.innerHTML = '<svg class="i"><use href="#i-check-circle"/></svg><span></span>';
      document.body.appendChild(toastEl);
    }
    $('span', toastEl).textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  }

  /* ------------------------------------------------------------------
     Accordion
     ------------------------------------------------------------------ */
  function initAccordions() {
    $$('[data-acc]').forEach((acc) => {
      const btn = $('.acc__btn', acc);
      const panel = $('.acc__panel', acc);
      const sync = () => {
        const open = acc.classList.contains('is-open');
        btn.setAttribute('aria-expanded', String(open));
        panel.inert = !open;
      };
      btn.addEventListener('click', () => { acc.classList.toggle('is-open'); sync(); });
      sync();
    });
  }

  /* ------------------------------------------------------------------
     Scrollspy + reading progress
     ------------------------------------------------------------------ */
  function initSpy() {
    const nav = $('[data-spy]');
    if (!nav) return;
    const links = $$('a[href^="#"]', nav);
    const ind = $('.spy__ind', nav);
    const sections = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
    let active = null;

    const setActive = (a) => {
      if (!a || active === a) return;
      if (active) { active.classList.remove('is-active'); active.removeAttribute('aria-current'); }
      a.classList.add('is-active');
      a.setAttribute('aria-current', 'location');
      active = a;
      if (ind) {
        ind.style.setProperty('--y', a.offsetTop + 'px');
        ind.style.setProperty('--h', a.offsetHeight + 'px');
      }
    };
    let ticking = false;
    const onScroll = () => {
      const line = innerHeight * 0.32;
      let cur = sections[0];
      sections.forEach((s) => { if (s.getBoundingClientRect().top - line <= 0) cur = s; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = sections[sections.length - 1];
      setActive(links[sections.indexOf(cur)]);
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    document.addEventListener('langchange', () => { const a = active; active = null; setActive(a); });
    onScroll();
  }

  function initProgress() {
    const bar = $('[data-progress]');
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------
     Contact page
     ------------------------------------------------------------------ */
  function initOpenState() {
    const el = $('[data-open-state]');
    if (!el) return;
    const render = () => {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Bangkok', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const wd = parts.find((p) => p.type === 'weekday').value;
      const hr = +parts.find((p) => p.type === 'hour').value;
      const open = !['Sat', 'Sun'].includes(wd) && hr >= 9 && hr < 18;
      el.classList.toggle('is-open', open);
      el.classList.toggle('is-closed', !open);
      $('span:last-child', el).textContent = t(open ? 'openNow' : 'closedNow');
    };
    render();
    setInterval(render, 60000);
    document.addEventListener('langchange', render);
  }

  function initCopy() {
    $$('[data-copy], [data-copy-url]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.hasAttribute('data-copy-url') ? location.href.split('#')[0] : btn.dataset.copy;
        try { await navigator.clipboard.writeText(text); } catch (e) { return; }
        const before = btn.innerHTML;
        btn.textContent = t('copied');
        btn.classList.add('is-done');
        setTimeout(() => {
          btn.classList.remove('is-done');
          btn.innerHTML = lang === 'th' && btn.dataset.th ? btn.dataset.th : (btn.dataset.en || before);
        }, 1600);
      });
    });
  }

  function initForm() {
    const form = $('[data-contact-form]');
    if (!form) return;
    const sent = $('[data-sent]');
    const handoff = $('[data-handoff]');
    const alertBox = $('[data-form-alert]', form);
    const submit = $('button[type="submit"]', form);
    const card = form.closest('[data-form-card]');
    const to = card.dataset.to || 'contact@dcm.co.th';
    const endpoint = (card.dataset.endpoint || '').trim();
    card.dataset.mode = endpoint ? 'post' : 'mail';
    let composed = '';

    const q = new URLSearchParams(location.search);
    const subject = q.get('subject');
    if (subject && form.elements.subject.querySelector(`option[value="${CSS.escape(subject)}"]`)) form.elements.subject.value = subject;
    const product = q.get('product');
    if (product === 'dtime' || product === 'dmeets') form.elements.message.value = t(product === 'dtime' ? 'msgDtime' : 'msgDmeets');

    const rules = {
      name: (el) => el.value.trim().length >= 2 || 'errName',
      email: (el) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()) || 'errEmail',
      subject: (el) => !!el.value || 'errSubject',
      message: (el) => el.value.trim().length >= 10 || 'errMessage',
      consent: (el) => el.checked || 'errConsent',
    };

    const check = (el) => {
      const rule = rules[el.name];
      if (!rule) return true;
      const field = el.closest('.field');
      const err = $('.err', field);
      const res = rule(el);
      if (res === true) {
        field.classList.remove('is-invalid');
        field.classList.toggle('is-valid', el.type === 'checkbox' ? false : !!el.value.trim());
        el.removeAttribute('aria-invalid');
        delete err.dataset.key;
        err.textContent = '';
        return true;
      }
      field.classList.add('is-invalid');
      field.classList.remove('is-valid');
      el.setAttribute('aria-invalid', 'true');
      err.dataset.key = res;
      err.textContent = t(res);
      return false;
    };

    Object.keys(rules).forEach((name) => {
      const el = form.elements[name];
      if (!el) return;
      el.addEventListener('blur', () => { if (el.value || el.dataset.touched) { el.dataset.touched = '1'; check(el); } });
      el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (el.closest('.field').classList.contains('is-invalid') || el.type === 'checkbox' || el.tagName === 'SELECT') check(el);
      });
    });

    const msg = form.elements.message;
    const counter = $('[data-counter]', form);
    const count = () => { if (counter) counter.textContent = `${msg.value.length} / ${msg.maxLength}`; };
    msg.addEventListener('input', count);
    count();

    document.addEventListener('langchange', () => {
      $$('.err[data-key], [data-form-alert][data-key]', form).forEach((err) => { err.textContent = t(err.dataset.key); });
    });

    const fieldText = (name) => {
      const el = form.elements[name];
      if (!el) return '';
      return (el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value).trim();
    };
    const labelText = (name) => {
      const label = form.querySelector(`label[for="${form.elements[name].id}"]`);
      return label ? label.textContent.replace('*', '').trim() : name;
    };
    const compose = () => {
      const details = ['name', 'company', 'email', 'phone', 'subject'].map((n) => `${labelText(n)}: ${fieldText(n) || '-'}`);
      return {
        subject: `${t('mailSubject')}: ${fieldText('subject')} (${fieldText('name')})`,
        body: `${fieldText('message')}\n\n---\n${details.join('\n')}`,
      };
    };
    // Open the mail link through a temporary anchor rather than navigating the page.
    const openMail = (href) => {
      const a = document.createElement('a');
      a.href = href;
      document.body.append(a);
      a.click();
      a.remove();
    };
    // The send button turns into the panel's round mark; once a message is really sent,
    // the mark gives DTime's check-in ping.
    const show = (panel) => {
      const tick = $('.tick', panel);
      const swap = (still) => {
        form.hidden = true;
        $('[data-form-intro]').hidden = true;
        panel.hidden = false;
        if (!still) { $('h2', panel).focus(); return; }
        // In the morph the page settles at once (a smooth scroll would move the mark's landing spot).
        $('h2', panel).focus({ preventScroll: true });
        panel.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      };
      const ping = () => {
        if (panel !== sent || reduce || !tick) return;
        tick.classList.remove('is-ping');
        void tick.offsetWidth;
        tick.classList.add('is-ping');
      };
      if (reduce || !document.startViewTransition || !tick) { swap(); ping(); return; }
      submit.style.viewTransitionName = 'form-mark';
      // The mark arrives by the morph, so its own pop-in stays off (until Start over).
      panel.classList.add('is-morph');
      const vt = document.startViewTransition(() => {
        submit.style.removeProperty('view-transition-name');
        swap(true);
        tick.style.viewTransitionName = 'form-mark';
      });
      vt.finished.finally(() => {
        tick.style.removeProperty('view-transition-name');
        submit.style.removeProperty('view-transition-name');
        ping(); // as the mark lands
      });
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let first = null;
      Object.keys(rules).forEach((name) => {
        const el = form.elements[name];
        if (el && !check(el) && !first) first = el;
      });
      if (first) { first.focus(); return; }
      alertBox.hidden = true;
      delete alertBox.dataset.key;

      const mail = compose();
      composed = `${t('mailTo')}: ${to}\n${t('mailSubjectLabel')}: ${mail.subject}\n\n${mail.body}`;

      // No endpoint: hand the message to the visitor's email app, addressed to DCM.
      if (!endpoint) {
        const href = `mailto:${to}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body.replace(/\n/g, '\r\n'))}`;
        $('[data-mail-again]', handoff).href = href;
        openMail(href);
        show(handoff);
        return;
      }

      submit.classList.add('is-loading');
      submit.disabled = true;
      try {
        const data = Object.fromEntries(new FormData(form));
        data.subject = fieldText('subject');
        data._subject = mail.subject;
        data._replyto = data.email;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        show(sent);
      } catch (err) {
        alertBox.dataset.key = 'sendFailed';
        alertBox.textContent = t('sendFailed');
        alertBox.hidden = false;
      } finally {
        submit.classList.remove('is-loading');
        submit.disabled = false;
      }
    });

    const copyBtn = $('[data-copy-message]');
    if (copyBtn) copyBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(composed); } catch (e) { return; }
      const label = $('span', copyBtn);
      const before = label.innerHTML;
      label.textContent = t('copied');
      copyBtn.classList.add('is-done');
      setTimeout(() => { copyBtn.classList.remove('is-done'); label.innerHTML = before; }, 1600);
    });

    $$('[data-again]').forEach((again) => again.addEventListener('click', () => {
      form.reset();
      $$('.field', form).forEach((f) => f.classList.remove('is-valid', 'is-invalid'));
      $$('[data-touched]', form).forEach((el) => delete el.dataset.touched);
      count();
      sent.hidden = true;
      if (handoff) handoff.hidden = true;
      $$('.sent', card).forEach((p) => p.classList.remove('is-morph'));
      $('[data-form-intro]').hidden = false;
      form.hidden = false;
      form.elements.name.focus();
    }));
  }

  /* ------------------------------------------------------------------
     Page to page: a product's logo, name and tagline travel to the Products page
     (site.css) only from where the visitor can see them. Scrolled out of
     sight, they leave with the rest of the page instead of flying in
     from far away.
     ------------------------------------------------------------------ */
  function initPageMoves() {
    let held = [];
    window.addEventListener('pageswap', (e) => {
      if (!e.viewTransition) return;
      // Logo, name and tagline go together or not at all.
      $$('.product__id').forEach((id) => {
        const r = id.getBoundingClientRect();
        if (!r.height || (r.bottom > 0 && r.top < innerHeight)) return;
        $$('img, :is(h2, h3), :is(h2, h3) + span', id).forEach((el) => {
          el.style.viewTransitionName = 'none';
          held.push(el);
        });
      });
    });
    // Back to this page from the history: let them travel again.
    window.addEventListener('pageshow', () => {
      held.forEach((el) => el.style.removeProperty('view-transition-name'));
      held = [];
    });
  }

  /* ------------------------------------------------------------------
     Misc
     ------------------------------------------------------------------ */
  function initToTop() {
    $$('[data-to-top]').forEach((b) => b.addEventListener('click', () => {
      scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      const target = $('#main');
      if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
    }));
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function boot() {
    initGenerated();
    initLang();
    initHeader();
    initClocks();
    initInView();
    initCounts();
    initTabs();
    initToday();
    initHold();
    initVotes();
    initSwitches();
    initPicks();
    initLeave();
    initWaiting();
    initAccordions();
    initSpy();
    initProgress();
    initOpenState();
    initCopy();
    initForm();
    initPageMoves();
    initToTop();
    requestAnimationFrame(() => root.classList.add('is-loaded'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
