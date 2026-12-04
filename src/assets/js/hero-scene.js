/* DCM home hero: replays a working day across the DTime dashboard, Dmeets on a phone
   and the "Today" panel. Sample data. Loaded after site.js; both are deferred. */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)');
  const CODE = 'DMT-4821-2569';

  function boot() {
    const today = document.querySelector('[data-today]');
    const app = document.querySelector('.hero-app');
    const phone = document.querySelector('.hero-phone');
    if (!app || !phone) return;

    /* Both recreations are drawn at a fixed design size and scaled to their frames here.
       (The stylesheet's tan(atan2()) value is only a no-script fallback: Safari gets it wrong.)
       On a phone the dashboard has its own narrow layout, 360px wide. */
    const appCanvas = app.firstElementChild;
    const phoneCanvas = phone.firstElementChild;
    const fit = () => {
      if (app.clientWidth) appCanvas.style.setProperty('--s', app.clientWidth / (small.matches ? 360 : 1240));
      if (phone.clientWidth) phoneCanvas.style.setProperty('--s', phone.clientWidth / 300);
      // Only the phone layout pans.
      if (!small.matches) appCanvas.style.setProperty('--y', 0);
    };
    fit();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(fit);
      ro.observe(app);
      ro.observe(phone);
    } else {
      addEventListener('resize', fit);
    }

    const att = app.querySelector('[data-scene-att]');
    const checkin = app.querySelector('[data-scene-checkin]');
    const req = app.querySelector('[data-scene-req]');
    const approve = app.querySelector('[data-scene-approve]');
    const dm = phoneCanvas;
    const code = dm.querySelector('[data-scene-code]');
    const paste = dm.querySelector('[data-scene-paste]');
    const cont = dm.querySelector('[data-scene-continue]');
    const vote = dm.querySelector('.hp-vote');
    // The Today panel lights each step when site.js lets this script drive it.
    const drivable = !!today && typeof today.todayPlay === 'function' && typeof today.todayStep === 'function';
    const light = drivable ? today.todayStep : () => {};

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

    const reset = () => {
      pan(false);
      setAtt('idle');
      req.classList.remove('is-approved', 'is-flash');
      dm.classList.remove('has-code', 'is-typing', 'is-meet', 'is-voted', 'is-minutes');
      vote.classList.remove('is-on');
      code.textContent = '';
      [checkin, approve, paste, cont].forEach((b) => b.classList.remove('is-press'));
    };

    const finish = () => {
      setAtt('in');
      req.classList.add('is-approved');
      code.textContent = CODE;
      dm.classList.add('has-code', 'is-meet', 'is-voted', 'is-minutes');
      vote.classList.add('is-on');
      [0, 1, 2, 3].forEach(light);
    };

    // Each replay gets a number; an older replay stops at its next pause.
    let run = 0;
    const play = async () => {
      const id = ++run;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const pause = async (ms) => { await wait(ms); return id === run; };
      const press = async (el) => {
        el.classList.add('is-press');
        const ok = await pause(170);
        el.classList.remove('is-press');
        return ok;
      };

      reset();
      if (reduce) { finish(); return; }

      // Let the hero finish arriving first.
      if (!await pause(1300)) return;

      // 08:57 Nattaya checks in, and GPS confirms she is inside the work zone.
      if (!await press(checkin)) return;
      setAtt('locating');
      if (!await pause(1200)) return;
      setAtt('in');
      light(0);

      // 10:30 As HR, she approves Pichai's two days of leave.
      if (!await pause(1700)) return;
      if (small.matches) {
        pan(true);
        if (!await pause(900)) return;
      }
      if (!await press(approve)) return;
      req.classList.add('is-approved', 'is-flash');
      light(1);

      // 14:00 The board meets on Dmeets: paste the meeting ID, continue, vote.
      if (!await pause(1700)) return;
      if (!await press(paste)) return;
      code.textContent = CODE;
      dm.classList.add('has-code', 'is-typing');
      if (!await pause(650)) return;
      dm.classList.remove('is-typing');
      if (!await pause(350)) return;
      if (!await press(cont)) return;
      dm.classList.add('is-meet');
      if (!await pause(650)) return;
      vote.classList.add('is-on');
      if (!await pause(1000)) return;
      dm.classList.add('is-voted');
      light(2);

      // 14:42 The signed minutes arrive.
      if (!await pause(1900)) return;
      dm.classList.add('is-minutes');
      light(3);
    };

    // Take over the Today panel's timing; its replay button now replays the whole scene.
    // Without that hook (an older site.js) the scene still plays and the panel keeps its own pace.
    if (drivable) {
      today.dataset.driven = '1';
      today.addEventListener('today:play', play);
      today.todayPlay();
    } else {
      play();
    }
  }

  // This file sits before site.js in the page, so wait until every deferred script has run.
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
