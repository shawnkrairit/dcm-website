/* DCM: the signal layer. One idea, used across the site: a field of dots, the same dots the map of
   Thailand is drawn with, that light up when something happens.
   1. Fields behind page heroes, navy sections, closing bands and [data-signal] panels. A wave opens
      each field the first time it is seen; the pointer lights the dots round it; a tap or a click
      sends a ring out; short packets run along the grid while the page scrolls. The product demos
      call DCMSignal.ping(el) when something happens in them (a check-in, a vote).
   2. The map: packets travel between dots inside Thailand and never cross the border.
   3. Cards that take a soft light under the pointer.
   Dots keep clear of words and buttons. Anything that starts by itself stops within five seconds;
   nothing is drawn while a field is off screen or still. Reduced motion: the dots stand still. */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const TAU = Math.PI * 2;
  const AMBIENT = 4600;   // ms of packets that start by themselves
  const BUCKETS = 7;      // dots are drawn in this many steps of brightness, one path each
  const TONES = {
    light: { base: '32, 98, 164', rest: 0.2, lit: '32, 98, 164' },
    dark: { base: '156, 192, 236', rest: 0.17, lit: '156, 206, 255' },
    blue: { base: '255, 255, 255', rest: 0.17, lit: '255, 255, 255' },
  };
  const fields = new Map(); // host element -> field

  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const canvas = (cls) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; };

  /* The drawing both the fields and the map share: a set of dots, each with its own brightness.
     set.xs, set.ys: where the dots are; set.clear: how much of the light each may take (0 to 1). */
  function painter(cv, set, look) {
    const g = cv.getContext('2d');
    let box = null; // what the last frame drew, so only that is wiped
    return (energy) => {
      if (box) g.clearRect(box[0] - 8, box[1] - 8, box[2] - box[0] + 16, box[3] - box[1] + 16);
      box = null;
      const paths = Array(BUCKETS).fill(null);
      let any = false;
      for (let i = 0; i < set.n; i += 1) {
        const e = Math.min(1, energy[i]) * set.clear[i];
        if (e < 0.04) continue;
        const k = Math.min(BUCKETS - 1, Math.floor(e * BUCKETS));
        const p = paths[k] || (paths[k] = new Path2D());
        const x = set.xs[i], y = set.ys[i], r = look.r0 + look.r1 * e;
        p.moveTo(x + r, y);
        p.arc(x, y, r, 0, TAU);
        if (!box) box = [x, y, x, y];
        else { if (x < box[0]) box[0] = x; if (x > box[2]) box[2] = x; if (y < box[1]) box[1] = y; if (y > box[3]) box[3] = y; }
        any = true;
      }
      paths.forEach((p, k) => {
        if (!p) return;
        g.fillStyle = `rgba(${look.lit}, ${(0.16 + 0.84 * ((k + 0.5) / BUCKETS)).toFixed(3)})`;
        g.fill(p);
      });
      return any;
    };
  }

  /* What moves: rings, packets and the light round the pointer. Runs only while there is something
     to draw, on screen, in a visible tab. */
  function engine(set, paint, opt) {
    let energy = new Float32Array(set.n);
    const rings = [], packets = [];
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };
    let raf = 0, last = 0, seen = false;

    const frame = (now) => {
      raf = 0;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (energy.length !== set.n) energy = new Float32Array(set.n); else energy.fill(0);

      const near = 1 - Math.exp(-dt * 14), fade = 1 - Math.exp(-dt * 8);
      ptr.x += (ptr.tx - ptr.x) * near;
      ptr.y += (ptr.ty - ptr.y) * near;
      ptr.on += (ptr.want - ptr.on) * fade;
      const settled = Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) < 0.4 && Math.abs(ptr.want - ptr.on) < 0.01;
      if (ptr.on > 0.01) {
        const R = opt.reach, R2 = R * R;
        for (let i = 0; i < set.n; i += 1) {
          const dx = set.xs[i] - ptr.x, dy = set.ys[i] - ptr.y, d2 = dx * dx + dy * dy;
          if (d2 < R2) { const f = 1 - d2 / R2; energy[i] += f * f * 0.85 * ptr.on; }
        }
      }

      for (let k = rings.length - 1; k >= 0; k -= 1) {
        const o = rings[k];
        const t = (now - o.t0) / 1000;
        if (t < 0) continue;
        const far = o.speed * t, left = o.power * (1 - far / o.far);
        if (left <= 0.03) { rings.splice(k, 1); continue; }
        for (let i = 0; i < set.n; i += 1) {
          const dx = set.xs[i] - o.x, dy = set.ys[i] - o.y;
          const off = far - Math.sqrt(dx * dx + dy * dy);
          // A crisp front with a softer tail behind it
          if (off > -o.width * 0.4 && off < o.width * 1.8) energy[i] += left * (off < 0 ? 1 + off / (o.width * 0.4) : 1 - off / (o.width * 1.8));
        }
      }

      for (let k = packets.length - 1; k >= 0; k -= 1) {
        const o = packets[k];
        const head = ((now - o.t0) / 1000) * opt.pace;
        if (head - opt.tail > o.path.length) { packets.splice(k, 1); continue; }
        if (!o.landed && head >= o.path.length - 1) { o.landed = true; if (o.land) o.land(o.path[o.path.length - 1]); }
        for (let i = Math.max(0, Math.ceil(head - opt.tail)); i <= head && i < o.path.length; i += 1) energy[o.path[i]] += 1 - (head - i) / opt.tail;
      }

      paint(energy);
      if (rings.length || packets.length || !settled) wake();
    };
    const wake = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); };
    document.addEventListener('visibilitychange', () => { last = 0; wake(); });

    return {
      wake,
      busy: () => packets.length,
      see(on) { seen = on; last = 0; if (on) wake(); },
      forget() { packets.length = 0; },
      ring(x, y, o = {}) {
        if (rings.length > 5) rings.shift();
        rings.push({ x, y, t0: performance.now() + (o.delay || 0), power: o.power || 0.9, width: o.width || 46, speed: o.speed || 560, far: o.far || 620 });
        last = 0;
        wake();
      },
      packet(path, land) {
        if (!path || path.length < 3) return;
        packets.push({ path, land, t0: performance.now() });
        last = 0;
        wake();
      },
      point(x, y) {
        if (ptr.want === 0 && ptr.on < 0.05) { ptr.x = x; ptr.y = y; }
        ptr.tx = x; ptr.ty = y; ptr.want = 1;
        wake();
      },
      leave() { ptr.want = 0; last = 0; wake(); },
    };
  }

  /* Packets that start by themselves for a few seconds each time the part comes into view, then
     only while the page scrolls. */
  function ambient(el, eng, send, gap) {
    let seen = false, until = 0, timer = 0, lastSent = 0;
    const tick = () => {
      timer = 0;
      if (!seen || document.hidden || performance.now() > until) return;
      send();
      timer = setTimeout(tick, gap);
    };
    addEventListener('scroll', () => {
      if (!seen || eng.busy() > 3) return;
      const now = performance.now();
      if (now - lastSent < gap) return;
      lastSent = now;
      send();
    }, { passive: true });
    return (on) => {
      if (on === seen) return;
      seen = on;
      if (on) { until = performance.now() + AMBIENT; if (!timer) timer = setTimeout(tick, 500); }
    };
  }

  /* ---------- 1. Fields ---------- */
  const toneOf = (host) => host.dataset.signal || (host.matches('.cta-band') ? 'blue' : host.matches('.section--navy') ? 'dark' : 'light');

  function field(host) {
    const tone = TONES[toneOf(host)] || TONES.light;
    const wrap = document.createElement('div');
    wrap.className = 'signal';
    wrap.setAttribute('aria-hidden', 'true');
    const back = canvas('signal__c'), live = canvas('signal__c');
    wrap.append(back, live);
    host.classList.add('has-sig');
    host.prepend(wrap);

    const set = { n: 0, xs: [], ys: [], clear: [], cols: 0, rows: 0, pitch: 24 };
    const look = { r0: 1.1, r1: 1.7, lit: tone.lit };
    const eng = engine(set, painter(live, set, look), { reach: 170, pace: 30, tail: 11 });
    let W = 0, H = 0;

    // The words, buttons and pictures the dots keep clear of, as boxes inside the host.
    const words = () => {
      const at = host.getBoundingClientRect(), out = [];
      const range = document.createRange();
      host.querySelectorAll('h1, h2, h3, p, li, li b, li span, dt, dd, small, label, .btn, .link, figure, input, textarea, [data-quiet]').forEach((el) => {
        if (wrap.contains(el) || !el.getClientRects().length) return;
        let boxes;
        if (el.matches('.btn, figure, input, textarea, [data-quiet]')) boxes = [el.getBoundingClientRect()];
        else {
          // Only the element's own lines of text and its icon: a block inside it is measured for itself
          boxes = [];
          el.childNodes.forEach((k) => {
            if (k.nodeType === 1 && /^(block|flex|grid|table|none)/.test(getComputedStyle(k).display) && !k.matches('svg, img')) return;
            range.selectNode(k);
            boxes.push(...range.getClientRects());
          });
        }
        boxes.forEach((r) => { if (r.width > 2 && r.height > 2) out.push([r.left - at.left, r.top - at.top, r.right - at.left, r.bottom - at.top]); });
      });
      // The header lies over the top of the first field, and stays put while the page scrolls.
      if (at.top + scrollY < 120) {
        document.querySelectorAll('.site-header a, .site-header button').forEach((el) => {
          const r = el.getBoundingClientRect(), up = at.top + scrollY;
          if (r.width && r.height) out.push([r.left - at.left, r.top - up, r.right - at.left, r.bottom - up]);
        });
      }
      return out;
    };

    const layout = () => {
      W = host.clientWidth;
      H = host.clientHeight;
      if (!W || !H) return;
      const P = set.pitch = W < 700 ? 20 : 24;
      const cols = Math.ceil(W / P) + 1, rows = Math.ceil(H / P) + 1;
      const ox = (W - (cols - 1) * P) / 2, oy = P / 2;
      const boxes = words();
      const n = cols * rows;
      const xs = new Float32Array(n), ys = new Float32Array(n), clear = new Float32Array(n);
      for (let r = 0, i = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1, i += 1) {
          const x = xs[i] = ox + c * P, y = ys[i] = oy + r * P;
          let d2 = 1e9;
          for (const b of boxes) {
            const dx = x < b[0] ? b[0] - x : x > b[2] ? x - b[2] : 0;
            const dy = y < b[1] ? b[1] - y : y > b[3] ? y - b[3] : 0;
            const d = dx * dx + dy * dy;
            if (d < d2) d2 = d;
          }
          clear[i] = smooth(6, 64, Math.sqrt(d2));
        }
      }
      Object.assign(set, { n, xs, ys, clear, cols, rows });
      eng.forget();

      const dpr = Math.min(2, devicePixelRatio || 1);
      [back, live].forEach((cv) => {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      });
      // The dots at rest: slow swells of light and dark, so the field has depth while it is still.
      const g = back.getContext('2d');
      const steps = Array.from({ length: 5 }, () => new Path2D());
      for (let i = 0; i < n; i += 1) {
        const swell = 0.62 + 0.38 * Math.sin(xs[i] * 0.0062 + 1.1) * Math.cos(ys[i] * 0.0078 + xs[i] * 0.0021);
        const a = clear[i] * swell;
        if (a < 0.06) continue;
        const p = steps[Math.min(4, Math.floor(a * 5))];
        p.moveTo(xs[i] + 1.1, ys[i]);
        p.arc(xs[i], ys[i], 1.1, 0, TAU);
      }
      steps.forEach((p, k) => { g.fillStyle = `rgba(${tone.base}, ${(tone.rest * (k + 1) / 5 * 1.6).toFixed(3)})`; g.fill(p); });
      eng.wake();
    };

    let due = 0;
    const later = (ms) => { clearTimeout(due); due = setTimeout(layout, ms); };
    layout();
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (host.clientWidth !== W || host.clientHeight !== H) later(120); }).observe(host);
    document.addEventListener('langchange', () => later(420));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => later(60));
    setTimeout(layout, 1500); // once the headline has risen into place

    const me = { host, layout, ping: () => {}, reach: () => {} };
    fields.set(host, me);
    if (reduce) return me;

    // Straight runs with one or two right-angle turns, from an edge inwards.
    const send = () => {
      if (!set.n) return;
      const { cols, rows } = set, path = [];
      const pick = (n) => Math.floor(Math.random() * n);
      const fromLeft = Math.random() < 0.5;
      let c = fromLeft ? 0 : cols - 1, r = pick(rows);
      const dir = fromLeft ? 1 : -1;
      const go = (dc, dr, k) => { for (let i = 0; i < k && c >= 0 && c < cols && r >= 0 && r < rows; i += 1) { path.push(r * cols + c); c += dc; r += dr; } c = Math.min(cols - 1, Math.max(0, c)); r = Math.min(rows - 1, Math.max(0, r)); };
      go(dir, 0, 5 + pick(cols * 0.22));
      go(0, r > rows / 2 ? -1 : 1, 3 + pick(6));
      go(dir, 0, 6 + pick(cols * 0.3));
      eng.packet(path);
    };
    const drive = ambient(host, eng, send, 520);

    me.ping = (el, o = {}) => {
      const at = host.getBoundingClientRect(), b = el.getBoundingClientRect();
      eng.ring(b.left + b.width / 2 - at.left, b.top + b.height / 2 - at.top, { far: Math.max(520, W * 0.62), ...o });
    };

    let opened = false;
    new IntersectionObserver(([e]) => {
      eng.see(e.isIntersecting);
      drive(e.isIntersecting);
      if (e.isIntersecting && !opened && e.intersectionRect.height > Math.min(180, H * 0.4)) {
        opened = true;
        const from = host.querySelector('h1, h2') || host;
        me.ping(from, { delay: 260, power: 0.8, width: 70, speed: 640, far: Math.max(700, W * 0.8) });
      }
    }, { threshold: [0, 0.15, 0.3, 0.5] }).observe(host);

    if (fine) {
      host.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const at = host.getBoundingClientRect();
        eng.point(e.clientX - at.left, e.clientY - at.top);
      }, { passive: true });
      host.addEventListener('pointerleave', () => eng.leave());
    }
    host.addEventListener('pointerdown', (e) => {
      const at = host.getBoundingClientRect();
      eng.ring(e.clientX - at.left, e.clientY - at.top, { power: 0.75, far: 460 });
    }, { passive: true });
    return me;
  }

  /* ---------- 2. The map ---------- */
  function land(box) {
    const svg = box.querySelector('svg');
    const d = svg && svg.querySelector('path') && svg.querySelector('path').getAttribute('d');
    if (!d || reduce) return;
    const vb = svg.viewBox.baseVal;
    const pts = [];
    let x = 0, y = 0;
    d.replace(/([Mmh])(-?[\d.]+)(?:[ ,]?(-?[\d.]+))?/g, (m, c, a, b) => {
      if (c === 'M') { x = +a; y = +b; } else if (c === 'm') { x += +a; y += +b; } else pts.push([x, y]);
      return m;
    });
    const key = (a, b) => `${Math.round(a)},${Math.round(b)}`;
    const index = new Map(pts.map((p, i) => [key(p[0], p[1]), i]));
    const next = pts.map(([a, b]) => [[10, 0], [-10, 0], [0, 10], [0, -10]].map(([i, j]) => index.get(key(a + i, b + j))).filter((i) => i !== undefined));

    const cv = canvas('stmt__sig');
    box.append(cv);
    const set = { n: pts.length, xs: new Float32Array(pts.length), ys: new Float32Array(pts.length), clear: new Float32Array(pts.length).fill(1) };
    const look = { r0: 1, r1: 2, lit: '32, 98, 164' };
    const eng = engine(set, painter(cv, set, look), { reach: 80, pace: 26, tail: 9 });
    let scale = 1;
    const layout = () => {
      const w = svg.clientWidth || svg.getBoundingClientRect().width, h = svg.clientHeight || svg.getBoundingClientRect().height;
      if (!w || !h) return;
      scale = Math.min(w / vb.width, h / vb.height);
      const ox = (w - vb.width * scale) / 2, oy = (h - vb.height * scale) / 2;
      pts.forEach((p, i) => { set.xs[i] = ox + p[0] * scale; set.ys[i] = oy + p[1] * scale; });
      look.r0 = 3.4 * scale;
      look.r1 = 2.2 * scale;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      eng.wake();
    };
    layout();
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(svg);

    // The shortest way between two dots, over land only, turning where the search happens to turn.
    const route = (a, b) => {
      const from = new Int32Array(pts.length).fill(-1), queue = [a];
      from[a] = a;
      for (let q = 0; q < queue.length && from[b] < 0; q += 1) {
        const at = queue[q], ways = Math.random() < 0.5 ? next[at] : [...next[at]].reverse();
        for (const w of ways) if (from[w] < 0) { from[w] = at; queue.push(w); }
      }
      if (from[b] < 0) return null;
      const out = [];
      for (let i = b; i !== a; i = from[i]) out.push(i);
      return out.concat(a).reverse();
    };
    const send = () => {
      for (let tries = 0; tries < 6; tries += 1) {
        const a = Math.floor(Math.random() * pts.length), b = Math.floor(Math.random() * pts.length);
        const path = route(a, b);
        if (!path || path.length < 12 || path.length > 46) continue;
        eng.packet(path, (i) => eng.ring(set.xs[i], set.ys[i], { power: 0.8, width: 16 * scale, speed: 150 * scale, far: 95 * scale }));
        return;
      }
    };
    const drive = ambient(box, eng, send, 420);
    new IntersectionObserver(([e]) => {
      eng.see(e.isIntersecting);
      drive(e.isIntersecting && e.intersectionRatio > 0.25);
      if (e.isIntersecting && e.intersectionRatio > 0.25) box.classList.add('is-live');
    }, { threshold: [0, 0.26, 0.5] }).observe(box);
    if (fine) {
      box.addEventListener('pointermove', (e) => { const at = cv.getBoundingClientRect(); eng.point(e.clientX - at.left, e.clientY - at.top); }, { passive: true });
      box.addEventListener('pointerleave', () => eng.leave());
    }
    box.addEventListener('pointerdown', (e) => {
      const at = cv.getBoundingClientRect();
      eng.ring(e.clientX - at.left, e.clientY - at.top, { width: 20 * scale, speed: 240 * scale, far: 260 * scale });
    }, { passive: true });
  }

  /* ---------- 3. Cards that take the light ---------- */
  const LIT = '.more__item, .leader, .channels--hero .channel, .prod-jump, .uc-scene, .subj-card, .sol-facts li, .dp-topic, [data-lit]';
  function lights() {
    if (!fine || reduce) return;
    document.addEventListener('pointerover', (e) => {
      const card = e.target.closest && e.target.closest(LIT);
      if (!card || card._lit || card.dataset.th !== undefined) return; // a card that is one piece of text is rewritten on a language switch
      card._lit = true;
      const lit = document.createElement('span');
      lit.className = 'lit';
      lit.setAttribute('aria-hidden', 'true');
      const glow = document.createElement('span');
      lit.append(glow);
      card.classList.add('has-lit');
      card.append(lit);
      let raf = 0, x = 0, y = 0;
      const put = () => { raf = 0; glow.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
      const move = (ev) => { const r = card.getBoundingClientRect(); x = ev.clientX - r.left; y = ev.clientY - r.top; if (!raf) raf = requestAnimationFrame(put); };
      move(e);
      put();
      card.addEventListener('pointermove', move, { passive: true });
    }, { passive: true });
  }

  window.DCMSignal = {
    /* A ring out from an element, in the field it stands in (or in the one given). */
    ping(el, opts) {
      const host = el && el.closest('.has-sig');
      const f = host && fields.get(host);
      if (f) f.ping(el, opts);
    },
    refresh(host) { const f = fields.get(host); if (f) f.layout(); },
  };

  function boot() {
    if (!('IntersectionObserver' in window)) return;
    document.querySelectorAll('main .hero, main .page-hero, main .person, main .section--navy, main .cta-band, main [data-signal]').forEach(field);
    document.querySelectorAll('[data-land]').forEach(land);
    lights();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
