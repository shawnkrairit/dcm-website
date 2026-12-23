/* DCM home hero: replays a working day across the DTime dashboard and Dmeets on a phone, and
   marks each moment on the line of page text above them ([data-day]). Sample data.
   Also steps the header's demo button back to an outline while the hero's own buttons show.
   Loaded after site.js; both are deferred. */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)');
  const CODE = 'DMT-4821-2569';
  const APP_W = 1080;   // the dashboard's design width on a laptop
  const APP_W_MD = 760; // its least width beside the phone, on a tablet
  const APP_W_SM = 360; // its narrow layout, on phones
  const APP_S = 0.9;    // below a laptop the dashboard narrows to stay at this scale, so its text stays readable
  const PHONE_W = 260;  // the phone's design width
  const born = performance.now();

  function boot() {
    const stage = document.querySelector('.hero__stage');
    const app = document.querySelector('.hero-app');
    const phone = document.querySelector('.hero-phone');
    if (!stage || !app || !phone) return;

    /* While the hero's buttons are on screen, the header's "Request a demo" is an outline,
       so the first screen has one solid button. */
    const header = document.querySelector('[data-header]');
    const ctas = document.querySelector('.hero__ctas');
    if (header && ctas && 'IntersectionObserver' in window) {
      header.classList.add('is-hero');
      new IntersectionObserver(([e]) => header.classList.toggle('is-hero', e.isIntersecting), {
        rootMargin: `-${header.offsetHeight || 76}px 0px 0px 0px`,
      }).observe(ctas);
    }

    /* Both recreations are drawn at a design size and scaled to their frames here.
       (The stylesheet's tan(atan2()) value is only a no-script fallback: Safari gets it wrong.)
       Wider than a phone, the dashboard is drawn a little taller than its frame, so its cards
       run past the hero's bottom edge. */
    const appCanvas = app.firstElementChild;
    const phoneCanvas = phone.firstElementChild;
    const dash = appCanvas.querySelector('.dt-dash');
    const fit = () => {
      if (app.clientWidth) {
        const w = small.matches ? APP_W_SM
          : Math.min(APP_W, Math.max(APP_W_MD, Math.round(app.clientWidth / APP_S)));
        const s = app.clientWidth / w;
        appCanvas.style.width = w + 'px';
        appCanvas.style.setProperty('--s', s);
        if (small.matches) appCanvas.style.removeProperty('height');
        else {
          appCanvas.style.height = Math.ceil(app.clientHeight / s + 40) + 'px';
          appCanvas.style.setProperty('--y', 0);
          // The phone covers the dashboard's last column, which stays empty: it is as wide as the
          // part the phone covers, plus room for the phone's frame (7px) and a clear gap, so the
          // cards beside the phone end just short of it and the phone cuts none of them.
          if (dash && phone.clientWidth) {
            const gap = parseFloat(getComputedStyle(dash).columnGap) || 0;
            const cover = (dash.getBoundingClientRect().right - phone.getBoundingClientRect().left + 7 + 14) / s - gap;
            appCanvas.style.setProperty('--off-w', `${Math.max(0, Math.round(cover))}px`);
          }
        }
      }
      if (phone.clientWidth) phoneCanvas.style.setProperty('--s', phone.clientWidth / PHONE_W);
    };
    fit();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(fit);
      ro.observe(app);
      ro.observe(phone);
    }
    // The phone hangs past the stage by an amount that follows the window, not the stage.
    addEventListener('resize', fit);

    const att = app.querySelector('[data-scene-att]');
    const checkin = app.querySelector('[data-scene-checkin]');
    const req = app.querySelector('[data-scene-req]');
    const approve = app.querySelector('[data-scene-approve]');
    const dm = phoneCanvas;
    const code = dm.querySelector('[data-scene-code]');
    const paste = dm.querySelector('[data-scene-paste]');
    const cont = dm.querySelector('[data-scene-continue]');
    const vote = dm.querySelector('.hp-vote');

    // The day, as page text: a dot fills when its moment happens; the latest one is current.
    const day = document.querySelector('[data-day]');
    const beatList = day && day.querySelector('.day__beats');
    const beats = day ? [...day.querySelectorAll('.day__beat')] : [];
    // The phone's status-bar clock tells the picture's time, not the visitor's: the time of the
    // latest moment that has one.
    const clock = dm.querySelector('[data-scene-clock]');
    const times = beats.map((b) => (b.querySelector('time') || {}).textContent || '');
    const tell = (i) => {
      let k = Math.max(0, Math.min(i, times.length - 1));
      while (k > 0 && !times[k]) k -= 1;
      if (clock && times[k]) clock.textContent = times[k];
    };
    const light = (i) => {
      beats.forEach((b, j) => {
        b.classList.toggle('is-done', j <= i);
        b.classList.toggle('is-now', j === i);
        if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      tell(i);
    };

    // Each moment sends a ring through the dots behind the window (signal.js).
    const ring = (el, o) => { if (window.DCMSignal && el) window.DCMSignal.ping(el, { speed: 700, width: 60, ...o }); };

    const setAtt = (state) => {
      att.classList.remove('is-idle', 'is-locating', 'is-in');
      att.classList.add('is-' + state);
    };

    /* A phone's frame fits one card, so it pans down to the approvals for that step.
       Measured in layout pixels (offsetTop), which the scaling transforms don't touch. */
    const appr = req.closest('.dt-card');
    const pan = (on) => {
      let y = 0;
      if (on && small.matches) {
        for (let el = appr; el && el !== appCanvas; el = el.offsetParent) y += el.offsetTop;
        const s = parseFloat(appCanvas.style.getPropertyValue('--s')) || 1;
        const room = appCanvas.offsetHeight - app.clientHeight / s;
        y = Math.max(0, Math.min(y - 14, room));
      }
      appCanvas.classList.toggle('is-pan', y > 0);
      appCanvas.style.setProperty('--y', y);
    };

    // A replay puts everything back at once, without running the transitions backwards.
    const still = [appCanvas, phoneCanvas, beatList].filter(Boolean);
    const reset = () => {
      still.forEach((el) => el.classList.add('no-anim'));
      pan(false);
      setAtt('idle');
      req.classList.remove('is-approved', 'is-flash');
      dm.classList.remove('has-code', 'is-typing', 'is-meet', 'is-voted', 'is-minutes');
      vote.classList.remove('is-on');
      code.textContent = '';
      [checkin, approve, paste, cont].forEach((b) => b.classList.remove('is-press'));
      light(-1);
      void appCanvas.offsetWidth;
      still.forEach((el) => el.classList.remove('no-anim'));
    };

    // Reduced motion, or a replay asked for: the finished day.
    const finish = () => {
      setAtt('in');
      req.classList.add('is-approved');
      code.textContent = CODE;
      dm.classList.add('has-code', 'is-meet', 'is-voted', 'is-minutes');
      vote.classList.add('is-on');
      light(beats.length - 1);
    };

    // Each replay gets a number; an older replay stops at its next pause.
    let run = 0;
    const play = async () => {
      const id = ++run;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const pause = async (ms) => { await wait(ms); return id === run; };
      const press = async (el) => {
        el.classList.add('is-press');
        const ok = await pause(150);
        el.classList.remove('is-press');
        return ok;
      };

      reset();
      if (reduce) { finish(); return; }

      // On load, let the stage finish arriving; scrolled to, the first moment comes within ~0.6s.
      if (!await pause(Math.max(80, 450 - (performance.now() - born)))) return;

      // 08:57 Nattaya checks in, and GPS confirms she is inside the work zone.
      if (!await press(checkin)) return;
      setAtt('locating');
      if (!await pause(380)) return;
      setAtt('in');
      light(0);
      ring(att);

      // 10:30 As HR, she approves Pichai's two days of leave.
      if (!await pause(1400)) return;
      if (small.matches) {
        pan(true);
        if (!await pause(560)) return;
      }
      if (!await press(approve)) return;
      req.classList.add('is-approved', 'is-flash');
      light(1);
      ring(req);

      // 14:00 The board meets on Dmeets: paste the meeting ID, continue, vote.
      if (!await pause(1400)) return;
      tell(2);
      if (!await press(paste)) return;
      code.textContent = CODE;
      dm.classList.add('has-code', 'is-typing');
      if (!await pause(450)) return;
      dm.classList.remove('is-typing');
      if (!await pause(250)) return;
      if (!await press(cont)) return;
      dm.classList.add('is-meet');
      if (!await pause(520)) return;
      vote.classList.add('is-on');
      if (!await pause(700)) return;
      dm.classList.add('is-voted');
      light(2);
      ring(phone, { power: 1 });

      // 14:01 Dmeets has made the vote report by itself.
      if (!await pause(1500)) return;
      dm.classList.add('is-minutes');
      light(3);
      ring(phone, { power: 0.8 });
      ring(phone, { power: 0.6, delay: 220 });
    };

    // The day starts as soon as the visitor can watch it: the top of the stage is on screen with
    // the line of the day above it (on a laptop or a phone the first screen shows only the stage's
    // top), or at least half the stage is. A visitor who lands scrolled past the hero starts it
    // on the way back up.
    let started = false;
    const start = () => { if (!started) { started = true; play(); } };
    const replay = day && day.querySelector('[data-day-replay]');
    if (replay) replay.addEventListener('click', () => { started = true; play(); });

    if (reduce) { started = true; finish(); return; }
    reset();
    if (!('IntersectionObserver' in window)) { start(); return; }
    const TOP_IN_VIEW = 120; // px of the stage's top that show the dashboard's first card
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const topShows = e.boundingClientRect.top >= 0 && e.intersectionRect.height >= TOP_IN_VIEW;
        if (topShows || e.intersectionRatio >= 0.5 || e.intersectionRect.height >= innerHeight * 0.5) {
          io.disconnect();
          start();
        }
      });
    }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1] });
    io.observe(stage);
  }

  // This file sits before site.js in the page, so wait until every deferred script has run.
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
