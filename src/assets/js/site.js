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
      closedNow: 'Closed now',
      errName: 'Enter your full name.',
      errEmail: 'Enter an email address like name@company.com.',
      errSubject: 'Choose a subject.',
      errMessage: 'Write at least 10 characters so we know how to help.',
      errConsent: 'Tick the box so we can use your details to reply.',
      msgDtime: "I'd like to request a demo of DTime for our team.",
      msgDmeets: "I'd like to request a demo of Dmeets for our meetings.",
      msgDtimeTrial: "I'd like to request a trial of DTime for our team.",
      msgDmeetsTrial: "I'd like to request a trial of Dmeets for our meetings.",
      requestSent: 'Request sent',
      newRequest: 'New request',
      sendRequest: 'Send request',
      leaveApproved: 'Leave approved by HR manager',
      greetMorning: 'Good morning',
      greetAfternoon: 'Good afternoon',
      greetEvening: 'Good evening',
    },
    th: {
      openMenu: 'เปิดเมนู',
      closeMenu: 'ปิดเมนู',
      passed: 'มติผ่าน',
      notPassed: 'มติไม่ผ่าน',
      report: 'รายงานผลการลงคะแนน 4-2569.pdf',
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
      closedNow: 'ปิดทำการอยู่',
      errName: 'กรุณากรอกชื่อ-นามสกุล',
      errEmail: 'กรุณากรอกอีเมลให้ถูกต้อง เช่น name@company.com',
      errSubject: 'กรุณาเลือกหัวข้อ',
      errMessage: 'กรุณาพิมพ์ข้อความอย่างน้อย 10 ตัวอักษร',
      errConsent: 'กรุณายืนยันความยินยอม เพื่อให้เราใช้ข้อมูลติดต่อกลับได้',
      msgDtime: 'ขอนัดสาธิต DTime สำหรับทีมของเรา',
      msgDmeets: 'ขอนัดสาธิต Dmeets สำหรับการประชุมของเรา',
      msgDtimeTrial: 'ขอทดลองใช้งาน DTime สำหรับทีมของเรา',
      msgDmeetsTrial: 'ขอทดลองใช้งาน Dmeets สำหรับการประชุมของเรา',
      requestSent: 'ส่งคำขอแล้ว',
      newRequest: 'ส่งคำขอใหม่',
      sendRequest: 'ส่งคำขอลา',
      leaveApproved: 'ผู้จัดการฝ่ายบุคคลอนุมัติแล้ว',
      greetMorning: 'สวัสดีตอนเช้า',
      greetAfternoon: 'สวัสดีตอนบ่าย',
      greetEvening: 'สวัสดีตอนเย็น',
    },
  };

  let lang = root.lang === 'th' ? 'th' : 'en';
  const t = (k) => (STR[lang] && STR[lang][k]) || STR.en[k] || k;
  const locale = () => (lang === 'th' ? 'th-TH' : 'en-GB');

  /* ------------------------------------------------------------------
     State changes in place (site.css "State changes"). Shared with the demos
     as window.DCMMotion.
     ------------------------------------------------------------------ */
  const EASE = 'cubic-bezier(.23, 1, .32, 1)';
  const T_MOVE = parseFloat(getComputedStyle(root).getPropertyValue('--t-move')) || 240; // small moves (site.css)

  /* Replace the text of a label: the old words go up and out, the new ones come up in. el becomes
     a one-cell grid holding the label. With opts.box (a toast, a button whose size follows its
     label), the box eases from its old size to the new one instead of jumping. */
  function swapText(el, text, opts = {}) {
    if (!el) return;
    text = String(text);
    let cur = el.querySelector(':scope > .swap__t:not(.is-out)');
    if (!cur) {
      el.classList.add('swap');
      cur = document.createElement('span');
      cur.className = 'swap__t';
      cur.textContent = el.textContent;
      el.textContent = '';
      el.append(cur);
    }
    el.querySelectorAll(':scope > .swap__t.is-out').forEach((x) => x.remove());
    if (cur.textContent === text) return;
    if (reduce || opts.instant || !el.getClientRects().length) { cur.textContent = text; return; }
    const box = opts.box;
    const before = cur.getBoundingClientRect();
    const size = box && { w: box.offsetWidth, h: box.offsetHeight };
    const next = document.createElement('span');
    next.className = 'swap__t is-in';
    next.textContent = text;
    cur.classList.remove('is-in');
    cur.classList.add('is-out');
    cur.setAttribute('aria-hidden', 'true');
    el.append(next);
    // The old label leaves the flow; it stays where it was on screen while it fades.
    Object.assign(cur.style, { position: 'absolute', width: `${before.width}px`, left: '0px', top: '0px' });
    const drop = () => cur.remove();
    cur.addEventListener('animationend', drop, { once: true });
    setTimeout(drop, 400);
    if (box && box.animate && (box.offsetWidth !== size.w || box.offsetHeight !== size.h)) {
      // The box eases from its old size to the new one; the new label keeps its final width
      // meanwhile, so it doesn't wrap while the box is still small. Its used width, rounded up:
      // offsetWidth rounds 214.3px down to 214 and the last word would wrap for the length of the
      // resize (and a bounding rect would include the Present stage's scale).
      next.style.width = `${Math.ceil(parseFloat(getComputedStyle(next).width) || next.offsetWidth + 1)}px`;
      box.classList.add('is-resizing');
      const a = box.animate(
        [{ width: `${size.w}px`, height: `${size.h}px` }, { width: `${box.offsetWidth}px`, height: `${box.offsetHeight}px` }],
        { duration: 220, easing: EASE },
      );
      const end = () => { next.style.removeProperty('width'); box.classList.remove('is-resizing'); };
      a.finished.then(end, end);
    }
    // Measured with the box at its old size (the resize starts from there).
    const at = el.getBoundingClientRect();
    Object.assign(cur.style, { left: `${before.left - at.left}px`, top: `${before.top - at.top}px` });
  }

  /* A control's done state (Copy -> Copied, with its icon turning into a check), for ms. */
  function markDone(btn, ms = 1600) {
    if (!btn) return;
    clearTimeout(btn._doneTimer);
    const pair = btn.querySelector('.swap-pair');
    const set = (on) => {
      btn.classList.toggle('is-done', on);
      if (pair) [...pair.children].forEach((c, i) => c.setAttribute('aria-hidden', String(on ? i === 0 : i === 1)));
    };
    set(true);
    btn._doneTimer = setTimeout(() => set(false), ms);
  }

  /* A number in a demo: set it, and if the visitor's action changed it, it comes up into place. */
  function setNum(el, v) {
    if (!el) return;
    const s = String(v);
    el.classList.add('num');
    if (el.textContent === s) return;
    el.textContent = s;
    if (reduce || !el.getClientRects().length) return;
    // Counts that run up quickly (a vote coming in) pop at most once per pop, not every frame.
    const now = performance.now();
    if (el.classList.contains('is-pop') && now - (el._popAt || 0) < 180) return;
    el._popAt = now;
    el.classList.remove('is-pop');
    void el.offsetWidth;
    el.classList.add('is-pop');
  }

  /* A copy icon that turns into a drawn check (for buttons a script draws). */
  const copyIcon = (id = 'i-clipboard') =>
    `<span class="ico-swap" aria-hidden="true"><svg class="i"><use href="#${id}"/></svg><svg class="i ico-tick" viewBox="0 0 24 24"><path pathLength="1" d="M20 6 9 17l-5-5"/></svg></span>`;

  window.DCMMotion = { swapText, done: markDone, num: setNum, copyIcon, ease: EASE };

  /* ------------------------------------------------------------------
     Language: every translatable element carries its Thai in data-th;
     English is captured from the markup on first switch.
     ------------------------------------------------------------------ */
  const ATTRS = [
    ['thPh', 'placeholder'],
    ['thAl', 'aria-label'],
    ['thAlt', 'alt'],
    ['thSrc', 'src'],   // the App Store and Google Play badges have Thai artwork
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

  /* Pictures look the same in both languages, so during the switch each one on screen gets a name
     of its own (class lang-media): it stays put, or moves once if the text around it reflows,
     instead of fading out and in with the words. Not the pictures inside the demo windows or the
     home page's drawn screens, which other parts of the demo can cover. */
  let heldPictures = [];
  function releasePictures() {
    heldPictures.forEach((u) => { u.el.style.viewTransitionName = u.name; u.el.style.viewTransitionClass = u.cls; });
    heldPictures = [];
  }
  function holdPictures() {
    releasePictures();
    if (!('viewTransitionClass' in root.style)) return;
    const undo = heldPictures;
    let n = 0;
    $$('img').forEach((img) => {
      if (n >= 40 || img.closest('.shots__view--app, .mr, .hero__stage, [hidden], [inert], dialog')) return;
      const r = img.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight) return;
      // A portrait that travels between pages is named already: it keeps its name, and only
      // changes how it fades for the switch. A picture cropped by its frame (rounded corners)
      // is held by that frame, so the corners stay rounded during the switch.
      const host = img.closest('[style*="view-transition-name"]');
      const frame = img.parentElement;
      const crops = frame && frame !== document.body && !frame.textContent.trim() && getComputedStyle(frame).overflow !== 'visible';
      const el = host && !host.textContent.trim() ? host : crops ? frame : img;
      if (undo.some((u) => u.el === el)) return;
      const named = getComputedStyle(el).viewTransitionName !== 'none';
      undo.push({ el, name: el.style.viewTransitionName, cls: el.style.viewTransitionClass });
      if (!named) el.style.viewTransitionName = `lang-m-${n += 1}`;
      el.style.viewTransitionClass = 'lang-media';
    });
  }

  /* The Thai faces (Google Fonts, split by script) arrive only once Thai text is on the page, so
     the first switch to Thai would draw in a fallback face and reflow again ~100ms later when they
     land. Ask for them as soon as the visitor reaches for the switch, and give them a moment
     (at most 250ms) before the new words are drawn. */
  const THAI_FACES = ['500 1em Anuphan', '600 1em Anuphan', '400 1em "IBM Plex Sans Thai Looped"', '600 1em "IBM Plex Sans Thai Looped"'];
  let thaiFaces = null;
  const loadThai = () => {
    if (!thaiFaces && document.fonts && document.fonts.load) {
      thaiFaces = Promise.all(THAI_FACES.map((f) => document.fonts.load(f, 'ไทย'))).catch(() => null);
    }
    return thaiFaces || Promise.resolve();
  };
  const fontsFor = (next) => (next === 'th' ? Promise.race([loadThai(), new Promise((r) => setTimeout(r, 250))]) : Promise.resolve());

  let langMove = null; // the language switch's view transition, while it runs
  function switchLang(next) {
    const keep = holdPlace();
    const swap = () => { applyLang(next); keep(); };
    if (reduce) { fontsFor(next).then(swap); return; }
    if (document.startViewTransition) {
      // Only the words change: the old ones blur out before the new ones fade in (site.css).
      // The new words are taken once their face has landed (fontsFor), so they are drawn once.
      root.classList.add('vt-lang');
      holdPictures();
      const vt = document.startViewTransition(() => fontsFor(next).then(swap));
      langMove = vt;
      vt.finished.finally(() => {
        if (langMove === vt) { langMove = null; root.classList.remove('vt-lang'); releasePictures(); }
      });
      return;
    }
    const fading = $$('main, .site-footer');
    fading.forEach((el) => { el.style.transition = 'opacity .14s'; el.style.opacity = '0'; });
    setTimeout(() => {
      swap();
      fading.forEach((el) => { el.style.transition = 'opacity .24s cubic-bezier(.22,1,.36,1)'; el.style.opacity = ''; });
    }, 140);
  }

  /* The switch is a group of two buttons; aria-pressed tells a screen reader which one is on. */
  const markLang = () => $$('[data-lang-toggle] [data-l]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));

  function initLang() {
    if (lang === 'th') applyLang('th');
    markLang();
    root.classList.add('lang-ready');
    document.addEventListener('langchange', markLang);

    $$('[data-lang-toggle] [data-l]').forEach((btn) => {
      if (btn.dataset.l === 'th') {
        ['pointerenter', 'touchstart', 'focus'].forEach((type) => btn.addEventListener(type, () => { if (lang !== 'th') loadThai(); }, { passive: true }));
      }
      btn.addEventListener('click', () => {
        const next = btn.dataset.l === 'th' ? 'th' : 'en';
        if (next === lang) return;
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

    /* Interior pages whose hero has its own "Request a demo" (Products): while it is on screen the
       header's demo button is an outline, so the first screen has one solid button. The home page
       does the same from hero-scene.js. */
    const heroDemo = $('.page-hero__actions [href*="subject=demo"]');
    if (heroDemo && 'IntersectionObserver' in window) {
      header.classList.add('is-hero');
      new IntersectionObserver(([e]) => header.classList.toggle('is-hero', e.isIntersecting), {
        rootMargin: `-${header.offsetHeight || 76}px 0px 0px 0px`,
      }).observe(heroDemo);
    }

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
    // The sheet fades in from the button (site.css, @starting-style); its links follow once it is
    // drawn. Closing, the links stay as they are and leave with the sheet, which goes faster.
    let gone;
    const open = () => {
      clearTimeout(gone);
      backdrop().forEach((el) => { el.inert = true; });
      menu.hidden = false;
      void menu.offsetWidth; // draw the sheet's first frame, so the links have a state to move from
      menu.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      update();
      setLabel();
    };
    const close = () => {
      backdrop().forEach((el) => { el.inert = false; });
      menu.hidden = true;
      clearTimeout(gone);
      gone = setTimeout(() => { if (menu.hidden) menu.classList.remove('is-open'); }, 160);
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
      // data-tabs-stack: the panels share one grid cell (site.css), so the box keeps the tallest
      // one's height. A panel not shown stays in place, hidden from sight, focus and screen readers.
      // data-tabs-stack="all" does the same for the demo's views (data-view).
      const stacked = new Set(box.hasAttribute('data-tabs-stack') ? panels.concat(box.dataset.tabsStack === 'all' ? views : []) : []);
      const show = (p, on) => {
        if (!stacked.has(p)) { p.hidden = !on; return; }
        p.hidden = false;
        p.inert = !on;
        p.classList.toggle('is-off', !on);
        if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
      };
      stacked.forEach((p) => p && show(p, !p.hidden));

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
        show(el, true);
        el.classList.remove('is-entering');
        void el.offsetWidth;
        el.classList.add('is-entering', 'is-live');
      };

      // A demo window (not stacked) takes its screen's height on phones, and its screens differ in
      // height: it eases from the old height to the new one (--t-move) instead of jumping, when
      // the change can be seen. The tabs sit above the window, so they stay under the finger.
      const win = !stacked.size && panels[0] ? panels[0].closest('.shots__view') : null;
      let grow = null;
      const ease = (from) => {
        const to = win.offsetHeight;
        const top = win.getBoundingClientRect().top;
        if (reduce || !win.animate || Math.abs(to - from) < 2) return;
        if (top + Math.min(from, to) >= innerHeight || top + Math.max(from, to) <= 0) return;
        grow = win.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: T_MOVE, easing: EASE });
        grow.onfinish = () => { grow = null; };
      };

      const select = (i, focus) => {
        // Measured mid-ease if one is running, so a quick second tap carries on from there.
        const from = win && win.offsetHeight;
        if (grow) { grow.cancel(); grow = null; }
        tabs.forEach((tab, j) => {
          const on = i === j;
          tab.setAttribute('aria-selected', String(on));
          tab.tabIndex = on ? 0 : -1;
          const p = panels[j];
          if (!p) return;
          if (on) enter(p); else { show(p, false); p.classList.remove('is-live'); }
        });
        views.forEach((v, j) => { if (j === i) enter(v); else { show(v, false); v.classList.remove('is-live'); } });
        if (focus) tabs[i].focus();
        place();
        box.dispatchEvent(new CustomEvent('tabchange', { detail: { index: i } }));
        if (win) ease(from);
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

  /* Feature and screen tabs (.fx-tabs): one navy thumb slides to the chosen tab, instead of each
     tab flipping its own background, so the row reads as one control. It follows aria-selected,
     whoever sets it (a click, the arrow keys, a tour). On phones the row is one line that scrolls
     sideways (site.css): the chosen tab is brought fully into the row, without scrolling the page.
     The thumb jumps rather than slides on its first placing, a resize or a change of language. */
  function initTabThumbs() {
    $$('.fx-tabs').forEach((row) => {
      const tabs = $$('[role="tab"]', row);
      if (!tabs.length) return;
      const thumb = document.createElement('span');
      thumb.className = 'fx-tabs__thumb';
      thumb.setAttribute('aria-hidden', 'true');
      row.prepend(thumb);
      row.classList.add('has-thumb');
      const chosen = () => tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');

      const place = (jump) => {
        const a = chosen();
        if (!a || !a.offsetWidth) return;
        if (jump) thumb.classList.add('no-anim');
        thumb.style.setProperty('--x', a.offsetLeft + 'px');
        thumb.style.setProperty('--y', a.offsetTop + 'px');
        thumb.style.setProperty('--w', a.offsetWidth + 'px');
        thumb.style.setProperty('--h', a.offsetHeight + 'px');
        thumb.classList.add('is-on');
        if (jump) { void thumb.offsetWidth; thumb.classList.remove('no-anim'); }
      };
      const reveal = (smooth) => {
        const a = chosen();
        if (!a || row.scrollWidth <= row.clientWidth + 1) return;
        const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
        const min = a.offsetLeft + a.offsetWidth + pad - row.clientWidth;
        const max = a.offsetLeft - pad;
        const to = Math.min(max, Math.max(min, row.scrollLeft));
        if (Math.abs(to - row.scrollLeft) > 1) row.scrollTo({ left: to, behavior: smooth && !reduce ? 'smooth' : 'auto' });
      };

      new MutationObserver(() => { place(false); reveal(true); })
        .observe(row, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(() => place(true));
        ro.observe(row);
        tabs.forEach((tab) => ro.observe(tab));
      }
      document.addEventListener('langchange', () => requestAnimationFrame(() => place(true)));
      place(true);
      reveal(false);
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
      // Checked in with Space or Enter: focus moves to "Done" while the key is still down, so its
      // release (Space) or repeats (Enter) must not press "Done" straight away.
      let keyHeld = false;
      let swallow = false;

      const complete = () => {
        holding = false;
        btn.classList.remove('is-holding');
        if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(25);
        stamp.textContent = bkkTime(false);
        // Focus follows only if it was on the button (keyboard); a press with the mouse or a finger
        // leaves it where it was, so "Done" doesn't light up with a focus ring.
        const hadFocus = wrap.contains(document.activeElement);
        face.hidden = true;
        done.hidden = false;
        swallow = keyHeld;
        keyHeld = false;
        if (undo && hadFocus) undo.focus({ preventScroll: true });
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
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); keyHeld = true; begin(); }
      });
      btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { keyHeld = false; cancel(); } });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());

      if (undo) {
        undo.addEventListener('keydown', (e) => { if (swallow && (e.key === ' ' || e.key === 'Enter')) e.preventDefault(); });
        undo.addEventListener('keyup', (e) => { if (swallow && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); swallow = false; } });
        // "Done" goes back to the check-in screen, which rises in again (site.css .checkin.is-back)
        undo.addEventListener('click', () => {
          const hadFocus = document.activeElement === undo;
          swallow = false;
          done.hidden = true;
          face.hidden = false;
          set(0);
          face.classList.remove('is-back');
          void face.offsetWidth;
          face.classList.add('is-back');
          if (hadFocus) btn.focus({ preventScroll: true });
        });
        face.addEventListener('animationend', (e) => { if (e.target.parentElement === face) face.classList.remove('is-back'); });
      }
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
        nums.forEach((n, i) => setNum(n, counts[i]));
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
      // The button's words change in place (swapText), so its label lives in its own span.
      const words = document.createElement('span');
      words.textContent = btn.textContent;
      btn.textContent = '';
      btn.append(words);
      // moved: the visitor's request moved it on (the words swap); otherwise a language switch.
      const label = (moved) => {
        swapText(words, t(['sendRequest', 'requestSent', 'newRequest'][state]), { instant: moved !== true });
        btn.disabled = state === 1;
        if (note) note.textContent = state === 2 ? t('leaveApproved') : '';
      };
      btn.addEventListener('click', () => {
        if (state) {
          state = 0;
          status.hidden = true;
          status.classList.remove('is-done');
          label(true);
          return;
        }
        state = 1;
        status.hidden = false;
        label(true);
        setTimeout(() => { if (state) { state = 2; status.classList.add('is-done'); label(true); } }, reduce ? 0 : 1400);
      });
      document.addEventListener('langchange', () => label());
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
          if (count) setNum(count, +count.textContent + 1);
          if (!$('li', list)) {
            const p = document.createElement('p');
            p.className = 'waiting__empty';
            p.textContent = t('nobodyWaiting');
            list.after(p);
          }
        }, reduce ? 0 : 240);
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
    // Already showing: the words change in place and the toast eases to its new size.
    swapText($(':scope > span', toastEl), msg, { box: toastEl, instant: !toastEl.classList.contains('is-on') });
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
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
        ind.style.setProperty('--h', a.offsetHeight); // a scale (site.css), not a height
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

  /* Copy to the clipboard; where the browser won't allow it, through a hidden selection. */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* try the old way */ }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.remove();
    return ok;
  }

  /* Copy buttons hold both labels (Copy, Copied) and an icon that turns into a check (site.css
     .swap-pair, .ico-swap), so they keep one size in either language. */
  function initCopy() {
    $$('[data-copy], [data-copy-url]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.hasAttribute('data-copy-url') ? location.href.split('#')[0] : btn.dataset.copy;
        if (await copyText(text)) markDone(btn);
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
    // A field by name is an input, or a radio group (RadioNodeList) reached through its first radio.
    const lead = (el) => (el instanceof RadioNodeList ? el[0] : el);

    // In the order of the form: the subject cards come first.
    const rules = {
      subject: (el) => !!el.value || 'errSubject',
      name: (el) => el.value.trim().length >= 2 || 'errName',
      email: (el) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()) || 'errEmail',
      message: (el) => el.value.trim().length >= 10 || 'errMessage',
      consent: (el) => el.checked || 'errConsent',
    };

    // Each message opens and closes under its field (site.css .err): its words sit in an inner
    // span, and stay while it closes.
    $$('.err', form).forEach((err) => { err.innerHTML = '<span class="err__t"></span>'; });
    const words = (el) => (el.classList.contains('err') && $('.err__t', el)) || el;

    const check = (el) => {
      const one = lead(el);
      const rule = rules[one.name];
      if (!rule) return true;
      const field = one.closest('.field');
      const err = $('.err', field);
      const res = rule(el);
      const marks = el instanceof RadioNodeList ? [...el] : [el];
      clearTimeout(err._clear);
      if (res === true) {
        field.classList.remove('is-invalid');
        field.classList.toggle('is-valid', one.type === 'checkbox' || one.type === 'radio' ? false : !!el.value.trim());
        marks.forEach((m) => m.removeAttribute('aria-invalid'));
        delete err.dataset.key;
        err._clear = setTimeout(() => { if (!err.dataset.key) words(err).textContent = ''; }, 260);
        return true;
      }
      field.classList.add('is-invalid');
      field.classList.remove('is-valid');
      marks.forEach((m) => m.setAttribute('aria-invalid', 'true'));
      err.dataset.key = res;
      words(err).textContent = t(res);
      return false;
    };

    // On submit only (never while typing or leaving a field): the first field to fix shakes once.
    const shake = (el) => {
      const target = el instanceof RadioNodeList ? lead(el).closest('.subj__cards') || lead(el).closest('.field')
        : el.type === 'checkbox' ? el.closest('.check') || el : el;
      if (reduce || !target) return;
      target.classList.remove('is-shake');
      void target.offsetWidth;
      target.classList.add('is-shake');
      target.addEventListener('animationend', () => target.classList.remove('is-shake'), { once: true });
    };

    Object.keys(rules).forEach((name) => {
      const el = form.elements[name];
      if (!el) return;
      // A radio group is checked when a choice is made, never on leaving one radio for the next.
      if (el instanceof RadioNodeList) { [...el].forEach((r) => r.addEventListener('change', () => check(el))); return; }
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
      $$('.err[data-key], [data-form-alert][data-key]', form).forEach((err) => { words(err).textContent = t(err.dataset.key); });
    });

    /* The subject cards and, for a demo or a trial, the product (DTime, Dmeets or both). The
       product row opens under the cards; while closed its fieldset is disabled, so it is neither
       focusable nor sent. The choice is echoed in "What happens next" beside the form. */
    const subjects = form.elements.subject;
    const products = form.elements.product;
    const prodWrap = $('[data-product-wrap]', form);
    const prodSet = $('[data-product-set]', form);
    const pickV = $('[data-next-pick-v]');
    const FORM_STR = {
      en: {
        pickNone: 'Nothing chosen yet',
        msgBoth: "I'd like to request a demo of DTime and Dmeets for our organization.",
        msgBothTrial: "I'd like to request a trial of DTime and Dmeets for our organization.",
      },
      th: {
        pickNone: 'ยังไม่ได้เลือกหัวข้อ',
        msgBoth: 'ขอนัดสาธิต DTime และ Dmeets สำหรับองค์กรของเรา',
        msgBothTrial: 'ขอทดลองใช้งาน DTime และ Dmeets สำหรับองค์กรของเรา',
      },
    };
    const ft = (k) => (FORM_STR[lang] && FORM_STR[lang][k]) || t(k);
    const picked = (list) => (list ? [...list].find((r) => r.checked) || null : null);
    const nameOf = (r) => (r ? ($('.subj__name', r.closest('label')) || r).textContent.trim() : '');
    const wantsProduct = () => !!subjects && (subjects.value === 'demo' || subjects.value === 'trial');
    // A first line for the message once a demo or a trial and a product are chosen. It is written
    // only into an empty message, or over a line the page wrote itself: the visitor's words stay.
    let auto = '';
    // The demo planner and the PDPA self-check leave a note in this tab and link here with
    // &note=plan or &note=check: the note becomes the message, in the language of the page.
    let note = null;
    const wantN = new URLSearchParams(location.search).get('note');
    try {
      const kept = wantN && JSON.parse(sessionStorage.getItem('dcm-note'));
      if (kept && kept.from === wantN && typeof kept.en === 'string' && typeof kept.th === 'string') note = kept;
    } catch (e) { /* no storage or no note: the form starts as usual */ }
    const noteBox = $('[data-note]');
    const starter = () => {
      if (note && subjects && subjects.value === note.subject) return note[lang].slice(0, msg.maxLength);
      const p = products ? products.value : '';
      if (!wantsProduct() || !p) return '';
      return ft((p === 'dtime' ? 'msgDtime' : p === 'dmeets' ? 'msgDmeets' : 'msgBoth') + (subjects.value === 'trial' ? 'Trial' : ''));
    };
    const fillMessage = () => {
      const now = msg.value.trim();
      if (now && now !== auto) return;
      auto = starter();
      msg.value = auto;
      count();
      if (msg.closest('.field').classList.contains('is-invalid') && auto) check(msg);
    };
    const sync = (fill) => {
      if (!subjects) return;
      const open = wantsProduct();
      if (prodWrap) prodWrap.classList.toggle('is-open', open);
      if (prodSet) prodSet.disabled = !open;
      if (pickV) {
        const s = picked(subjects), p = open ? picked(products) : null;
        // A choice the visitor just made slides in (swapText); on load and on a language switch the
        // words are simply set.
        swapText(pickV, s ? [nameOf(s), nameOf(p)].filter(Boolean).join(' · ') : ft('pickNone'), { box: pickV.parentElement, instant: !fill });
        pickV.parentElement.classList.toggle('is-empty', !s);
      }
      if (fill) fillMessage();
      if (noteBox) {
        noteBox.hidden = !(note && subjects.value === note.subject && auto && msg.value.trim() === auto);
        if (note) $$('[data-note-from]', noteBox).forEach((el) => { el.hidden = el.dataset.noteFrom !== note.from; });
      }
    };
    if (subjects) [...subjects, ...(products ? [...products] : [])].forEach((r) => r.addEventListener('change', () => sync(true)));
    document.addEventListener('langchange', () => {
      // The words switch under the cards first; the echo and a line the page wrote follow.
      const mine = auto && msg.value.trim() === auto;
      sync(false);
      if (mine) { auto = starter(); msg.value = auto; count(); }
    });

    // Links in: ?subject=demo|trial|sales|custom|… picks that card, and &product=dtime|dmeets|both
    // (with a demo or a trial) picks the product and starts the message, in the page's language.
    const q = new URLSearchParams(location.search);
    const wantS = q.get('subject');
    const sPick = subjects && wantS ? [...subjects].find((r) => r.value === wantS) : null;
    if (sPick) sPick.checked = true;
    const wantP = note && note.product ? note.product : q.get('product');
    const pPick = sPick && products && wantP ? [...products].find((r) => r.value === wantP) : null;
    if (pPick && wantsProduct()) pPick.checked = true;
    sync(false);
    fillMessage();
    sync(false); // the line about the note, now that the message is in

    const fieldText = (name) => {
      const el = form.elements[name];
      if (!el) return '';
      if (el instanceof RadioNodeList) return nameOf(picked(el));
      return (el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value).trim();
    };
    const labelText = (name) => {
      const el = lead(form.elements[name]);
      const label = el.type === 'radio' ? $('legend', el.closest('fieldset')) : form.querySelector(`label[for="${el.id}"]`);
      return label ? label.textContent.replace('*', '').trim() : name;
    };
    const withProduct = () => !!(prodSet && !prodSet.disabled && picked(products));
    const compose = () => {
      const names = ['name', 'company', 'email', 'phone', 'subject'].concat(withProduct() ? ['product'] : []);
      const details = names.map((n) => `${labelText(n)}: ${fieldText(n) || '-'}`);
      const about = [fieldText('subject'), withProduct() ? fieldText('product') : ''].filter(Boolean).join(' · ');
      return {
        subject: `${t('mailSubject')}: ${about} (${fieldText('name')})`,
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
    // the mark gives DTime's check-in ping. The panel is far shorter than the form, so the card
    // closes up from its top edge: what is below the card stays where it was on screen, and the
    // column beside it moves down with the card's top (site.css, html.vt-form). The form's words
    // are gone before the panel's come in, so the two are never on top of each other.
    const show = (panel) => {
      const tick = $('.tick', panel);
      const swap = (still) => {
        form.hidden = true;
        $('[data-form-intro]').hidden = true;
        panel.hidden = false;
        if (!still) { $('h2', panel).focus(); return; }
        // Keep the card's bottom edge where it was, as long as the whole panel is on screen,
        // below the header. Instant: the view transition draws the move.
        const c = card.getBoundingClientRect(), p = panel.getBoundingClientRect();
        const head = ($('.site-header') || panel).offsetHeight;
        const dy = Math.min(Math.max(c.bottom - still.bottom, p.bottom + 16 - innerHeight), p.top - head - 24);
        if (Math.abs(dy) >= 1) scrollTo({ top: scrollY + dy, behavior: 'instant' });
        $('h2', panel).focus({ preventScroll: true });
      };
      const ping = () => {
        if (panel !== sent || reduce || !tick) return;
        tick.classList.remove('is-ping');
        void tick.offsetWidth;
        tick.classList.add('is-ping');
      };
      if (reduce || !document.startViewTransition || !tick) { swap(); ping(); return; }
      // The pieces that move as one: the card, the column beside it, and the sections around it.
      const sec = card.closest('section');
      const aside = card.nextElementSibling || card.previousElementSibling; // the form comes first in the page
      const moving = [[card, 'form-card'], [aside, 'form-aside'], [sec && sec.previousElementSibling, 'form-before'], [sec && sec.nextElementSibling, 'form-after']].filter(([el]) => el);
      const name = (on) => moving.forEach(([el, n]) => { if (on) el.style.viewTransitionName = n; else el.style.removeProperty('view-transition-name'); });
      const was = card.getBoundingClientRect();
      root.classList.add('vt-form');
      name(true);
      submit.style.viewTransitionName = 'form-mark';
      // The mark arrives by the morph, so its own pop-in stays off (until Start over).
      panel.classList.add('is-morph');
      const vt = document.startViewTransition(() => {
        submit.style.removeProperty('view-transition-name');
        swap(was);
        tick.style.viewTransitionName = 'form-mark';
      });
      vt.finished.finally(() => {
        root.classList.remove('vt-form');
        name(false);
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
      if (first) { lead(first).focus(); shake(first); return; }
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
        if (withProduct()) data.product = fieldText('product');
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
      if (await copyText(composed)) markDone(copyBtn);
    });

    $$('[data-again]').forEach((again) => again.addEventListener('click', () => {
      form.reset();
      $$('.field', form).forEach((f) => f.classList.remove('is-valid', 'is-invalid'));
      $$('[data-touched]', form).forEach((el) => delete el.dataset.touched);
      auto = '';
      sync(false);
      count();
      sent.hidden = true;
      if (handoff) handoff.hidden = true;
      $$('.sent', card).forEach((p) => p.classList.remove('is-morph'));
      $('[data-form-intro]').hidden = false;
      form.hidden = false;
      lead(subjects || form.elements.name).focus();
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
  /* A lazy picture still on its way when the page is drawn fades in as it arrives (200ms,
     opacity only). One that is already there is left alone, so nothing that is showing blinks. */
  function initLazyImages() {
    if (reduce || !Element.prototype.animate) return;
    $$('img[loading="lazy"]').forEach((img) => {
      if (img.complete) return;
      img.classList.add('is-pending');
      const show = () => {
        img.classList.remove('is-pending');
        img.animate({ opacity: [0, 1] }, { duration: 200, easing: EASE });
      };
      img.addEventListener('load', show, { once: true });
      img.addEventListener('error', () => img.classList.remove('is-pending'), { once: true });
    });
  }

  function initToTop() {
    $$('[data-to-top]').forEach((b) => b.addEventListener('click', () => {
      scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      const target = $('#main');
      if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
    }));
  }

  /* Wraps every word of a heading in a mask (.h-mask > span) and returns the inner spans, in order.
     A Thai phrase kept together (.nowrap) stays one line; <wbr> and <br> are left alone. */
  function maskWords(h) {
    const words = [];
    const split = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const mask = document.createElement('span');
            const word = document.createElement('span');
            mask.className = 'h-mask';
            word.textContent = part;
            mask.appendChild(word);
            frag.appendChild(mask);
            words.push(word);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'WBR' && n.tagName !== 'BR') split(n);
      });
    };
    split(h);
    return words;
  }

  /* The line each word sits on (0, 1, 2...), measured as the words now stand. */
  function wordLines(words) {
    const tops = words.map((w) => Math.round(w.parentNode.getBoundingClientRect().top));
    const lines = [];
    tops.slice().sort((a, b) => a - b).forEach((t) => { if (!lines.some((l) => Math.abs(l - t) < 4)) lines.push(t); });
    return { count: lines.length, of: tops.map((t) => lines.findIndex((l) => Math.abs(l - t) < 4)) };
  }

  /* ------------------------------------------------------------------
     Headline entrance: the page's h1 rises line by line out of word masks, once each time the page
     loads (700ms a word, the lines up to 80ms apart and 240ms from first to last at most). go()
     marks the page loaded, and the lead, buttons and facts follow by CSS (site.css, Page entrance).
     The words wait for their face (600ms at most) so the lines are measured as they will stand.
     A Thai phrase kept together (.nowrap) rises as one word. The English markup is stored first,
     so the language switch puts back plain text. Reduced motion: none of this; the h1 stands.
     ------------------------------------------------------------------ */
  function initHeadline(go) {
    const h = $('main h1[data-anim]');
    if (reduce || !h || !Element.prototype.animate) return false;
    root.classList.add('h-enter');
    h.classList.add('h-wait');
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      try {
        if (h.dataset.th !== undefined && h.dataset.en === undefined && lang === 'en') h.dataset.en = h.innerHTML;
        const words = maskWords(h);
        const lines = wordLines(words);
        const step = lines.count > 1 ? Math.min(80, 240 / (lines.count - 1)) : 0;
        let last = null;
        words.forEach((w, i) => {
          last = w.animate([{ transform: 'translateY(130%)' }, { transform: 'none' }],
            { duration: 700, delay: lines.of[i] * step, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
        });
        const done = () => h.classList.add('h-done');
        if (last) last.finished.then(done, done); else done();
      } finally {
        h.classList.remove('h-wait');
        go();
      }
    };
    const cs = getComputedStyle(h);
    const face = document.fonts && document.fonts.load
      ? document.fonts.load(`${cs.fontWeight} 1em ${cs.fontFamily}`, h.textContent).catch(() => null)
      : Promise.resolve();
    Promise.race([face, new Promise((r) => setTimeout(r, 600))]).then(() => requestAnimationFrame(start));
    return true;
  }

  /* ------------------------------------------------------------------
     Scroll motion, once per page view, for what lies below the first screen:
     - a section's heading rises line by line out of word masks as it comes into view (as the h1 does
       on landing), and the paragraph under it follows; the plain text is put back once it has risen;
     - cards and list items arrive in a short, uneven stagger: the ones that come into view together
       follow one another 70, 60, 50... ms apart, and the rest wait until they are scrolled to;
     - the bio timeline's line fills blue down to the reading line, and each year's dot as it is passed;
     - the closing blue band's light drifts slowly, only while the band is on screen.
     Nothing is hidden before this script runs, nothing hides again once shown, print shows it all,
     and forms, the privacy policy and dialogs never move. Reduced motion: none of this.
     ------------------------------------------------------------------ */
  const RISE_HEADS = 'main h2.h-2, main .sol__grid h2, main .product__id h2';
  const RISE_GROUPS = '.guard__list, .more__grid, .ceo__facts, .ceo__books, .leaders, .next-steps, .sol-facts, .books, .faq, .timeline';
  const RISE_GAPS = [0, 70, 130, 180, 220, 250, 270, 285];

  function initScrollMotion() {
    if (reduce || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    const OUT = 'cubic-bezier(.22, 1, .36, 1)';
    const still = (el) => el.closest('.hero, .page-hero, .person, .stmt, .legal, form, dialog, [hidden]') || el.hasAttribute('tabindex');
    // What is already on screen when the page opens stays as it is (a reload part way down, a big screen).
    const shown = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };

    const heads = new Set($$(RISE_HEADS).filter((h) => !still(h) && !shown(h)));
    const leads = new Map();
    heads.forEach((h) => {
      h.classList.add('rv');
      const p = h.nextElementSibling;
      if (p && (p.tagName === 'P' || p.tagName === 'SPAN')) { p.classList.add('rv'); leads.set(h, p); }
    });
    const rise = (h) => {
      if (h.dataset.th !== undefined && h.dataset.en === undefined && lang === 'en') h.dataset.en = h.innerHTML;
      const plain = h.innerHTML;
      const words = maskWords(h);
      const lines = wordLines(words);
      const step = lines.count > 1 ? Math.min(90, 270 / (lines.count - 1)) : 0;
      let last = null;
      words.forEach((w, i) => {
        last = w.animate([{ transform: 'translateY(130%)' }, { transform: 'none' }],
          { duration: 760, delay: lines.of[i] * step, easing: OUT, fill: 'backwards' });
      });
      h.classList.remove('rv');
      const p = leads.get(h);
      if (p) {
        p.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
          { duration: 640, delay: 140 + (lines.count - 1) * step, easing: OUT, fill: 'backwards' });
        p.classList.remove('rv');
      }
      // The language switch may have rewritten the heading meanwhile: then there is nothing to put back.
      const back = () => { if (h.querySelector('.h-mask')) h.innerHTML = plain; };
      if (last) last.finished.then(back, back);
    };

    const items = [];
    $$(RISE_GROUPS).forEach((g) => {
      if (still(g)) return;
      Array.from(g.children).forEach((c) => { if (c.getClientRects().length && !shown(c)) { c.classList.add('rv'); items.push(c); } });
    });
    const arrive = (batch) => {
      batch.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      batch.forEach((c, i) => {
        c.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }],
          { duration: 700, delay: RISE_GAPS[Math.min(i, RISE_GAPS.length - 1)], easing: OUT, fill: 'backwards' });
        c.classList.remove('rv');
      });
    };

    const io = new IntersectionObserver((entries) => {
      const batch = [];
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (heads.has(e.target)) rise(e.target); else batch.push(e.target);
      });
      if (batch.length) arrive(batch);
    }, { rootMargin: '0px 0px -8% 0px' });
    heads.forEach((h) => io.observe(h));
    items.forEach((c) => io.observe(c));

    const tl = $('.timeline');
    if (tl) {
      const years = Array.from(tl.children);
      let raf = 0;
      const paint = () => {
        raf = 0;
        const r = tl.getBoundingClientRect();
        const reach = innerHeight * 0.62 - r.top; // the reading line, measured from the timeline's top
        tl.style.setProperty('--tl-p', Math.max(0, Math.min(1, reach / r.height)).toFixed(4));
        years.forEach((li) => li.classList.toggle('is-past', li.offsetTop + 14 <= reach));
      };
      const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
      tl.classList.add('tl-live');
      new IntersectionObserver(([e]) => {
        const on = e.isIntersecting ? addEventListener : removeEventListener;
        on('scroll', ask, { passive: true });
        on('resize', ask);
        ask();
      }).observe(tl);
    }

    $$('.cta-band').forEach((band) => {
      band.classList.add('has-glow');
      new IntersectionObserver(([e]) => band.classList.toggle('is-live', e.isIntersecting)).observe(band);
    });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function boot() {
    initLang();
    initHeader();
    initClocks();
    initInView();
    initScrollMotion();
    initTabs();
    initTabThumbs();
    initHold();
    initVotes();
    initSwitches();
    initPicks();
    initLeave();
    initWaiting();
    initSpy();
    initProgress();
    initOpenState();
    initCopy();
    initForm();
    initPageMoves();
    initLazyImages();
    initToTop();
    const go = () => requestAnimationFrame(() => root.classList.add('is-loaded'));
    if (!initHeadline(go)) go();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
