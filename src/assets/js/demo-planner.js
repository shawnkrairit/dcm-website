/* DCM: the demo planner (demo-planner.html). Vanilla JS, no dependencies.
   The visitor chooses topics, a length, a team size and times; the plan beside them fills in as a
   run sheet. "Send this plan" keeps it in this tab (sessionStorage) and opens the contact form with
   the plan as the message. Nothing leaves the page here. */
(() => {
  'use strict';

  const box = document.querySelector('[data-dp]');
  if (!box) return;
  const $ = (s, c = box) => c.querySelector(s);
  const $$ = (s, c = box) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
  const OUT = 'cubic-bezier(.23, 1, .32, 1)';
  const KEEP = 'dcm-plan', NOTE = 'dcm-note';
  const num = (el, v) => (window.DCMMotion ? window.DCMMotion.num(el, v) : (el.textContent = String(v)));

  const STR = {
    en: {
      min: (n) => `${n} min`, ask: 'Your questions',
      tip: (n) => `That leaves about ${n} minutes a topic. Choose fewer topics or a longer demo to see each one properly.`,
      bar: (n) => (n === 1 ? '1 topic in your plan' : `${n} topics in your plan`),
      added: (t, n) => `${t} added. ${n} in the plan.`, gone: (t, n) => `${t} removed. ${n} in the plan.`,
      want: (p, m) => `I'd like to request a ${m}-minute demo of ${p} for our organization.`,
      see: 'What we would like to see:', people: 'People who would use it', slots: 'Times that suit us', both: 'DTime and Dmeets', join: ', ',
    },
    th: {
      min: (n) => `${n} นาที`, ask: 'คำถามของคุณ',
      tip: (n) => `จะเหลือเวลาหัวข้อละประมาณ ${n} นาที ลองลดหัวข้อหรือเพิ่มเวลา เพื่อให้เห็นแต่ละเรื่องได้ครบ`,
      bar: (n) => `${n} หัวข้อในแผนของคุณ`,
      added: (t, n) => `เพิ่ม ${t} แล้ว รวม ${n} หัวข้อ`, gone: (t, n) => `นำ ${t} ออกแล้ว เหลือ ${n} หัวข้อ`,
      want: (p, m) => `ขอนัดสาธิต ${p} เวลา ${m} นาที สำหรับองค์กรของเรา`,
      see: 'หัวข้อที่อยากเห็น:', people: 'จำนวนผู้ใช้งาน', slots: 'ช่วงเวลาที่สะดวก', both: 'DTime และ Dmeets', join: ', ',
    },
  };
  const code = () => (root.lang === 'th' ? 'th' : 'en');
  const s = () => STR[code()];

  const form = $('form'), run = $('[data-run]'), plan = $('.dp-plan'), pulse = $('[data-pulse]');
  const topics = new Map($$('[name="topic"]').map((el) => [el.value, el]));
  let order = []; // the topics chosen, in the order they were chosen

  /* A label's words in either language: site.js keeps the English in data-en once it has switched. */
  const plain = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.trim(); };
  const words = (el, lang) => (lang === 'th' ? plain(el.dataset.th) : el.dataset.en !== undefined ? plain(el.dataset.en) : root.lang === 'th' ? el.textContent.trim() : plain(el.innerHTML));
  const nameOf = (input, lang = code()) => words($('[data-name]', input.closest('label')), lang);
  const pick = (name) => form.elements[name].value;
  const slotText = (lang) => $$('[name="slot"]:checked').map((el) => (lang === 'th' ? el.dataset.thAl : el.dataset.enAl || el.getAttribute('aria-label')));

  /* The minutes: ten for questions (five in half an hour), the rest shared by the topics. */
  function share() {
    const total = +pick('minutes'), ask = total === 30 ? 5 : 10, n = order.length;
    if (!n) return { total, ask, each: [] };
    const each = Math.floor((total - ask) / n), over = (total - ask) - each * n;
    return { total, ask, each: order.map((_, i) => each + (i < over ? 1 : 0)) };
  }

  function row(id) {
    const li = document.createElement('li');
    li.className = 'dp-item';
    li.dataset.id = id;
    li.innerHTML = '<span class="dp-item__at"></span><span class="dp-item__dot" aria-hidden="true"></span><span class="dp-item__n"></span><span class="dp-item__m"></span>';
    return li;
  }

  function draw(moved) {
    const { total, ask, each } = share();
    const was = new Map([...run.children].map((li) => [li.dataset.id, li.offsetTop]));
    const ids = order.length ? [...order, 'ask'] : [];
    [...run.children].forEach((li) => { if (!ids.includes(li.dataset.id)) li.remove(); });
    let at = 0;
    ids.forEach((id, i) => {
      let li = [...run.children].find((x) => x.dataset.id === id);
      if (!li) li = row(id);
      if (run.children[i] !== li) run.insertBefore(li, run.children[i] || null);
      const mins = id === 'ask' ? ask : each[i];
      li.children[0].textContent = `0:${String(at).padStart(2, '0')}`;
      li.children[2].textContent = id === 'ask' ? s().ask : nameOf(topics.get(id));
      const m = s().min(mins);
      if (li.children[3].textContent !== m) li.children[3].textContent = m;
      at += mins;
    });
    box.classList.toggle('has-plan', ids.length > 0);
    $('[data-empty]').hidden = ids.length > 0;
    num($('[data-len]'), total);
    const least = each.length ? each[each.length - 1] : 99;
    const tip = $('[data-tip]');
    tip.hidden = least >= 5;
    tip.textContent = least < 5 ? s().tip(least) : '';
    const facts = { people: pick('people') ? nameOf($('[name="people"]:checked')) : '', slots: slotText(code()) };
    Object.entries(facts).forEach(([k, v]) => { const r = $(`[data-row="${k}"]`); r.hidden = !v.length;
      // Each day and time stays on one line
      r.lastElementChild.replaceChildren(...[].concat(v).flatMap((w, i, all) => { const b = document.createElement('span'); b.className = 'nowrap'; b.textContent = w + (i < all.length - 1 ? ',' : ''); return [b, ' ']; }));
    });
    $('[data-bar-t]').textContent = s().bar(order.length);
    $('[data-send]').href = order.length ? 'contact.html?subject=demo&note=plan' : 'contact.html?subject=demo';

    if (moved && window.DCMSignal) window.DCMSignal.refresh(plan); // the dots keep clear of the new words
    if (!moved || reduce) return;
    // The rows that stay slide to their new places, a new one comes in from the topic list's side,
    // and a light runs down the line past them.
    [...run.children].forEach((li) => {
      if (was.has(li.dataset.id)) {
        const by = was.get(li.dataset.id) - li.offsetTop;
        if (by) li.animate([{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration: 320, easing: OUT });
      } else li.animate([{ opacity: 0, transform: 'translateX(-20px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: OUT });
    });
    if (!run.children.length) return;
    const h = run.offsetHeight;
    pulse.getAnimations().forEach((a) => a.cancel());
    pulse.animate([{ transform: 'translateY(-40px)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { transform: `translateY(${h}px)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.65, 0, .35, 1)' });
    const li = [...run.children].find((x) => x.dataset.id === moved);
    if (li && window.DCMSignal) window.DCMSignal.ping(li.children[1], { power: 0.8, far: 420, width: 38 });
  }

  /* What the contact form gets: the message in both languages, so it follows a language switch. */
  function message(lang) {
    const t = STR[lang], prods = new Set(order.map((id) => topics.get(id).dataset.product));
    const what = prods.size === 2 ? t.both : prods.has('dmeets') ? 'Dmeets' : 'DTime';
    const lines = [t.want(what, pick('minutes')), '', t.see, ...order.map((id, i) => `${i + 1}. ${nameOf(topics.get(id), lang)}`)];
    if (pick('people')) lines.push('', `${t.people}: ${nameOf($('[name="people"]:checked'), lang)}`);
    const times = slotText(lang);
    if (times.length) lines.push(`${t.slots}: ${times.join(t.join)}`);
    return lines.join('\n').slice(0, 1000);
  }
  function keep() {
    const state = { order, minutes: pick('minutes'), people: pick('people'), slots: $$('[name="slot"]:checked').map((e) => e.value) };
    const prods = new Set(order.map((id) => topics.get(id).dataset.product));
    try {
      sessionStorage.setItem(KEEP, JSON.stringify(state));
      if (order.length) sessionStorage.setItem(NOTE, JSON.stringify({ from: 'plan', subject: 'demo', product: prods.size === 2 ? 'both' : [...prods][0], en: message('en'), th: message('th') }));
    } catch (e) { /* storage is off: the contact form still opens, with its usual first line */ }
  }
  function restore() {
    let old = null;
    try { old = JSON.parse(sessionStorage.getItem(KEEP)); } catch (e) { /* nothing kept */ }
    if (old && Array.isArray(old.order)) {
      order = old.order.filter((id, i, all) => topics.has(id) && all.indexOf(id) === i);
      const set = (name, values) => $$(`[name="${name}"]`).forEach((el) => { el.checked = values.includes(el.value); });
      set('people', [old.people]);
      set('slot', Array.isArray(old.slots) ? old.slots : []);
      if (['30', '45', '60'].includes(old.minutes)) set('minutes', [old.minutes]);
    }
    // From a product's own page: its four topics are already chosen.
    const want = new URLSearchParams(location.search).get('product');
    if (!order.length && (want === 'dtime' || want === 'dmeets')) order = [...topics.values()].filter((el) => el.dataset.product === want).map((el) => el.value);
    topics.forEach((el, id) => { el.checked = order.includes(id); });
  }

  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', (e) => {
    const el = e.target;
    if (el.name === 'topic') {
      order = el.checked ? [...order, el.value] : order.filter((id) => id !== el.value);
      $('[data-say]').textContent = s()[el.checked ? 'added' : 'gone'](nameOf(el), order.length);
    }
    draw(el.name === 'topic' ? el.value : el.name);
    keep();
  });
  $('[data-send]').addEventListener('click', keep);
  document.addEventListener('langchange', () => draw());

  // Phones: a bar at the foot of the screen leads to the plan while the plan itself is out of sight.
  const bar = $('[data-bar]');
  if ('IntersectionObserver' in window) {
    let planSeen = false, choosing = false;
    const set = () => bar.classList.toggle('is-on', choosing && !planSeen && order.length > 0);
    new IntersectionObserver(([e]) => { planSeen = e.isIntersecting || e.boundingClientRect.top < 0; set(); }, { rootMargin: '0px 0px -90px 0px' }).observe(plan);
    new IntersectionObserver(([e]) => { choosing = e.isIntersecting; set(); }).observe(form);
    form.addEventListener('change', set);
  }

  restore();
  draw();
})();
