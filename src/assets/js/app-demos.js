/* ==========================================================================
   DCM: working demos of DTime and Dmeets on the products page.
   Sample data only; nothing leaves the page. Runs after site.js has set up
   tabs, switches, clocks and the language toggle, and re-renders on langchange.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 700px)');
  const TZ = 'Asia/Bangkok';
  const lang = () => (document.documentElement.lang === 'th' ? 'th' : 'en');
  const loc = () => (lang() === 'th' ? 'th-TH' : 'en-GB');
  const L = (o) => (o && typeof o === 'object' ? o[lang()] : o);
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // In-place changes (site.js): words that swap, numbers that come up, a copy icon that turns
  // into a check. Without site.js they simply change.
  const M = () => window.DCMMotion || {
    swapText: (el, text) => { if (el) el.textContent = text; },
    num: (el, v) => { if (el) el.textContent = v; },
    done: () => {},
    copyIcon: (id = 'i-clipboard') => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`,
  };

  /* ---------- Words ---------- */
  const STR = {
    en: {
      notIn: 'Not checked in', locating: 'Checking your location…', checkedIn: 'Checked in', checkedOut: (t) => `Checked out at ${t}`,
      checkIn: 'Check in', checkOut: 'Check out', locatingBtn: 'Locating', doneToday: 'Done for today',
      toastIn: (t) => `Checked in at ${t}. You're inside the work zone.`, toastOut: (t) => `Checked out at ${t}.`,
      approve: 'Approve', reject: 'Reject', approveFor: (n) => `Approve leave for ${n}`, rejectFor: (n) => `Reject leave for ${n}`,
      toastApproved: (n) => `Approved ${n}'s leave.`, toastRejected: (n) => `Rejected ${n}'s leave.`,
      pendingOne: 'Pending request', pendingMany: 'Pending requests',
      vacation: 'Vacation', sick: 'Sick leave', personal: 'Personal leave',
      pending: 'Pending', approved: 'Approved', rejected: 'Rejected', cancelled: 'Cancelled',
      fullDay: 'Full day', halfDay: 'Half day', days: (n) => `${n} days`, hours: (n) => `${n} hours`,
      thType: 'Leave type', thDates: 'Dates', thDur: 'Duration', thSub: 'Submitted', thStatus: 'Status', thAct: 'Actions',
      cancel: 'Cancel', cancelFor: (r) => `Cancel the request for ${r}`, noRows: 'No requests match these filters.',
      toastSent: 'Request sent to your approver.', toastCancelled: 'Request cancelled.',
      noEvents: 'No events match these filters.', toastFilters: 'Filters applied.', companyWide: 'Company-wide',
      depts: { hr: 'Human Resources', it: 'IT', legal: 'Legal', finance: 'Finance' },
      code: 'Code', copyCode: 'Copy code', start: 'Start', copyFor: (n) => `Copy the code for ${n}`, startFor: (n) => `Start ${n}`,
      tagPass: 'Passcode', tagAuth: 'Sign-in required', tagRec: 'Recording', tagWait: 'Waiting room',
      toastCreated: (c) => `Meeting created. Its code is ${c}.`, toastCopied: (c) => `Meeting code ${c} copied.`,
      toastStart: 'In Dmeets, the meeting room opens now. This demo stops here.',
      toastAdmitted: 'The host let you in. In Dmeets, the meeting opens now.',
      tourPlay: 'Watch the tour', tourStop: 'Stop the tour',
      barStep: (p, k, n) => `${p} tour · ${k} of ${n}`, barPause: 'Pause', barResume: 'Resume', barStop: 'Stop',
    },
    th: {
      notIn: 'ยังไม่เช็คอิน', locating: 'กำลังตรวจสอบตำแหน่ง…', checkedIn: 'เช็คอินแล้ว', checkedOut: (t) => `เช็คเอาต์แล้ว เวลา ${t}`,
      checkIn: 'เช็คอิน', checkOut: 'เช็คเอาต์', locatingBtn: 'กำลังระบุตำแหน่ง', doneToday: 'ลงเวลาครบแล้ว',
      toastIn: (t) => `เช็คอินแล้ว เวลา ${t} คุณอยู่ในพื้นที่ทำงาน`, toastOut: (t) => `เช็คเอาต์แล้ว เวลา ${t}`,
      approve: 'อนุมัติ', reject: 'ไม่อนุมัติ', approveFor: (n) => `อนุมัติการลาของ ${n}`, rejectFor: (n) => `ไม่อนุมัติการลาของ ${n}`,
      toastApproved: (n) => `อนุมัติการลาของ ${n} แล้ว`, toastRejected: (n) => `ไม่อนุมัติการลาของ ${n}`,
      pendingOne: 'คำขอรออนุมัติ', pendingMany: 'คำขอรออนุมัติ',
      vacation: 'ลาพักร้อน', sick: 'ลาป่วย', personal: 'ลากิจ',
      pending: 'รออนุมัติ', approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ', cancelled: 'ยกเลิกแล้ว',
      fullDay: 'เต็มวัน', halfDay: 'ครึ่งวัน', days: (n) => `${n} วัน`, hours: (n) => `${n} ชั่วโมง`,
      thType: 'ประเภทการลา', thDates: 'วันที่', thDur: 'ระยะเวลา', thSub: 'วันที่ส่ง', thStatus: 'สถานะ', thAct: 'การดำเนินการ',
      cancel: 'ยกเลิก', cancelFor: (r) => `ยกเลิกคำขอวันที่ ${r}`, noRows: 'ไม่พบคำขอที่ตรงกับตัวกรอง',
      toastSent: 'ส่งคำขอถึงผู้อนุมัติแล้ว', toastCancelled: 'ยกเลิกคำขอแล้ว',
      noEvents: 'ไม่พบกิจกรรมที่ตรงกับตัวกรอง', toastFilters: 'ใช้ตัวกรองแล้ว', companyWide: 'ทั้งบริษัท',
      depts: { hr: 'ฝ่ายบุคคล', it: 'ฝ่ายไอที', legal: 'ฝ่ายกฎหมาย', finance: 'ฝ่ายการเงิน' },
      code: 'รหัส', copyCode: 'คัดลอกรหัส', start: 'เริ่ม', copyFor: (n) => `คัดลอกรหัสของ ${n}`, startFor: (n) => `เริ่ม ${n}`,
      tagPass: 'รหัสผ่าน', tagAuth: 'ต้องเข้าสู่ระบบ', tagRec: 'บันทึกการประชุม', tagWait: 'ห้องรอ',
      toastCreated: (c) => `สร้างการประชุมแล้ว รหัส ${c}`, toastCopied: (c) => `คัดลอกรหัสการประชุม ${c} แล้ว`,
      toastStart: 'ใน Dmeets ห้องประชุมจะเปิดขึ้นตอนนี้ เดโมนี้จบที่ขั้นตอนนี้',
      toastAdmitted: 'เจ้าภาพอนุญาตให้เข้าร่วมแล้ว ใน Dmeets การประชุมจะเริ่มตอนนี้',
      tourPlay: 'ดูการสาธิต', tourStop: 'หยุดการสาธิต',
      barStep: (p, k, n) => `สาธิต ${p} · ${k} จาก ${n}`, barPause: 'หยุดชั่วคราว', barResume: 'เล่นต่อ', barStop: 'หยุด',
    },
  };
  const s = (k, ...a) => { const v = STR[lang()][k]; return typeof v === 'function' ? v(...a) : v; };

  /* ---------- Dates (calendar days are UTC midnights; clock times are Bangkok) ---------- */
  const DAY = 864e5;
  const todayUTC = () => {
    const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  };
  const T = todayUTC();
  const add = (d, n) => new Date(d.getTime() + n * DAY);
  const isWeekend = (d) => d.getUTCDay() === 0 || d.getUTCDay() === 6;
  const weekday = (d) => (d.getUTCDay() === 6 ? add(d, 2) : d.getUTCDay() === 0 ? add(d, 1) : d);
  const midweek = (d) => { let x = d; while (x.getUTCDay() === 0 || x.getUTCDay() >= 5) x = add(x, 1); return x; };
  const iso = (d) => d.toISOString().slice(0, 10);
  const fromISO = (v) => { const [y, m, d] = v.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const fmt = (d, o) => new Intl.DateTimeFormat(loc(), { timeZone: 'UTC', ...o }).format(d);
  const range = (a, b, o = { day: 'numeric', month: 'short' }) => {
    if (!b || a.getTime() === b.getTime()) return fmt(a, o);
    const f = new Intl.DateTimeFormat(loc(), { timeZone: 'UTC', ...o });
    return f.formatRange ? f.formatRange(a, b) : `${f.format(a)} – ${f.format(b)}`;
  };
  const clock = (d) => new Intl.DateTimeFormat(loc(), { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
  const workdays = (a, b) => { let n = 0; for (let d = a; d <= b; d = add(d, 1)) if (!isWeekend(d)) n += 1; return Math.max(1, n); };

  /* ---------- A toast inside each demo window ----------
     A message that arrives while the toast is showing replaces the words in place, and the toast
     eases to its new size. */
  // A demo whose tour is speaking: its result goes into the tour's note instead of a second bubble.
  const voices = new WeakMap();
  function toaster(view) {
    const el = $('.app-toast', view);
    let timer;
    let words = null;
    return (msg) => {
      if (!el) return;
      const voice = voices.get(el.closest('[data-tour-frame]'));
      if (voice && voice(msg)) return;
      if (!words || !el.contains(words)) {
        el.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-check-circle"/></svg><span></span>';
        words = el.lastChild;
      }
      M().swapText(words, msg, { box: el, instant: !el.classList.contains('is-on') });
      el.classList.add('is-on');
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove('is-on'), 2800);
    };
  }

  /* ---------- A small modal helper: Escape, backdrop click, focus back ----------
     The dialog moves up to the window itself, so it covers the app's sticky bars. */
  function modal(wrap, box, onClose) {
    let opener = null;
    $('.shots__view--app', box).append(wrap);
    const close = () => {
      if (wrap.hidden) return;
      wrap.hidden = true;
      if (onClose) onClose();
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
    const open = (focusEl) => {
      opener = document.activeElement;
      wrap.hidden = false;
      if (focusEl) requestAnimationFrame(() => focusEl.focus({ preventScroll: true }));
    };
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      const f = $$('button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])', wrap).filter((x) => x.getClientRects().length);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    box.addEventListener('tabchange', close);
    return { open, close };
  }

  /* ======================================================================
     DTime
     ====================================================================== */
  function initDTime(box) {
    const view = $('.shots__view--app', box);
    const main = $('.dt__main', box);
    const toast = toaster(view);
    const tabs = $$('[role="tab"]', box);
    const reset = {};

    /* Sidebar and in-app links move between the tabs */
    const navs = $$('.dt__nav[data-goto]', box);
    const syncNav = () => {
      const on = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
      navs.forEach((n) => { if (on && n.dataset.goto === on.id) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
    };
    $$('[data-goto]', box).forEach((b) => b.addEventListener('click', () => {
      const t = document.getElementById(b.dataset.goto);
      if (t && t.getAttribute('aria-selected') !== 'true') t.click();
    }));
    box.addEventListener('tabchange', () => { syncNav(); main.scrollTop = 0; });
    syncNav();

    /* My requests (shared by the dashboard and My time off) */
    const ROWS = () => {
      const r1 = midweek(add(T, 18));
      return [
        { id: 'r1', type: 'vacation', from: r1, to: weekday(add(r1, 1)), status: 'pending', sub: add(T, -3) },
        { id: 'r2', type: 'sick', from: weekday(add(T, -18)), hours: 2, status: 'approved', sub: weekday(add(T, -18)) },
        { id: 'r3', type: 'personal', from: weekday(add(T, -61)), status: 'approved', sub: add(T, -70) },
        { id: 'r4', type: 'vacation', from: weekday(add(T, -150)), status: 'rejected', sub: add(T, -158) },
      ];
    };
    let rows = ROWS();
    let fresh = null;
    const pendingCount = () => rows.filter((r) => r.status === 'pending').length;
    const renderPending = () => {
      const n = pendingCount();
      $$('[data-dt-pending], [data-toff-pending]', box).forEach((el) => M().num(el, n));
      const lab = $('[data-dt-pending-label]', box);
      if (lab) lab.textContent = s(n === 1 ? 'pendingOne' : 'pendingMany');
    };

    /* --- Time attendance --- */
    const att = $('[data-att]', box);
    const attBtn = $('[data-att-btn]', att);
    let A = { state: 'idle', inAt: null, outAt: null };
    let attTimer;
    const renderAtt = () => {
      ['locating', 'in', 'out'].forEach((k) => att.classList.toggle(`is-${k}`, A.state === k));
      $('[data-att-state]', att).textContent =
        A.state === 'idle' ? s('notIn') : A.state === 'locating' ? s('locating') : A.state === 'in' ? s('checkedIn') : s('checkedOut', clock(A.outAt));
      $('[data-att-in]', att).textContent = A.inAt ? clock(A.inAt) : '–';
      $('[data-att-out]', att).textContent = clock(new Date((A.inAt || new Date()).getTime() + 9 * 36e5));
      attBtn.disabled = A.state === 'locating' || A.state === 'out';
      attBtn.classList.toggle('is-out', A.state === 'in');
      attBtn.classList.toggle('dt-btn--primary', A.state !== 'in');
      attBtn.innerHTML = A.state === 'locating'
        ? `<i class="dt-spin" aria-hidden="true"></i><span>${s('locatingBtn')}</span>`
        : `<span>${s(A.state === 'in' ? 'checkOut' : A.state === 'out' ? 'doneToday' : 'checkIn')}</span>`;
      $('[data-att-tag]', att).hidden = !(A.state === 'in' || A.state === 'out');
    };
    attBtn.addEventListener('click', () => {
      if (A.state === 'idle') {
        A.state = 'locating';
        renderAtt();
        attTimer = setTimeout(() => {
          A = { state: 'in', inAt: new Date(), outAt: null };
          renderAtt();
          toast(s('toastIn', clock(A.inAt)));
        }, reduce ? 300 : 1100);
      } else if (A.state === 'in') {
        A.state = 'out';
        A.outAt = new Date();
        renderAtt();
        toast(s('toastOut', clock(A.outAt)));
      }
    });

    /* --- Time-off approvals --- */
    const APPR = () => {
      const a = midweek(add(T, 7));
      return [
        { id: 'a1', who: { en: 'Somchai P.', th: 'สมชาย พ.' }, ini: 'SP', av: 'b', type: 'vacation', from: a, to: weekday(add(a, 1)), status: null },
        { id: 'a2', who: { en: 'Pimchanok K.', th: 'พิมพ์ชนก ก.' }, ini: 'PK', av: 'c', type: 'sick', from: T, half: true, status: null },
      ];
    };
    let appr = APPR();
    let justDecided = null;
    const apprList = $('[data-appr-list]', box);
    const renderAppr = () => {
      $('[data-appr-range]', box).textContent = range(T, add(T, 30), { day: 'numeric', month: 'short', year: 'numeric' });
      apprList.innerHTML = appr.map((r) => {
        const name = esc(L(r.who));
        const dur = r.half ? s('halfDay') : s('days', workdays(r.from, r.to || r.from));
        const right = r.status
          ? `<span class="dt-status dt-status--${r.status}">${s(r.status)}</span>`
          : `<div class="dt-req__act"><button class="dt-btn dt-btn--sm dt-btn--quiet" type="button" data-appr="no" aria-label="${esc(s('rejectFor', L(r.who)))}">${s('reject')}</button><button class="dt-btn dt-btn--sm dt-btn--primary" type="button" data-appr="ok" aria-label="${esc(s('approveFor', L(r.who)))}"><svg class="i" aria-hidden="true"><use href="#i-check"/></svg>${s('approve')}</button></div>`;
        return `<li class="dt-req${r.id === justDecided ? ' is-done' : ''}" data-id="${r.id}"><i class="avatar avatar--${r.av}" aria-hidden="true">${r.ini}</i><div class="dt-req__who"><b>${name}</b><span>${s(r.type)}, ${range(r.from, r.to)} (${dur})</span></div>${right}</li>`;
      }).join('');
    };
    apprList.addEventListener('click', (e) => {
      const b = e.target.closest('[data-appr]');
      if (!b) return;
      const r = appr.find((x) => x.id === b.closest('[data-id]').dataset.id);
      r.status = b.dataset.appr === 'ok' ? 'approved' : 'rejected';
      justDecided = r.id;
      renderAppr();
      justDecided = null;
      toast(s(r.status === 'approved' ? 'toastApproved' : 'toastRejected', L(r.who)));
      const next = $('[data-appr]', apprList);
      if (next && b === document.activeElement) next.focus();
    });

    reset['dts-p1'] = () => {
      clearTimeout(attTimer);
      A = { state: 'idle', inAt: null, outAt: null };
      appr = APPR();
      renderAtt();
      renderAppr();
    };

    /* --- Calendar --- */
    const HOLIDAYS = [
      [1, 1, 'New Year\'s Day', 'วันขึ้นปีใหม่'], [4, 6, 'Chakri Memorial Day', 'วันจักรี'],
      [4, 13, 'Songkran', 'วันสงกรานต์'], [4, 14, 'Songkran', 'วันสงกรานต์'], [4, 15, 'Songkran', 'วันสงกรานต์'],
      [5, 1, 'National Labour Day', 'วันแรงงานแห่งชาติ'], [5, 4, 'Coronation Day', 'วันฉัตรมงคล'],
      [6, 3, 'H.M. the Queen\'s Birthday', 'วันเฉลิมพระชนมพรรษาสมเด็จพระราชินี'], [7, 28, 'H.M. the King\'s Birthday', 'วันเฉลิมพระชนมพรรษา'],
      [8, 12, 'Mother\'s Day', 'วันแม่แห่งชาติ'], [10, 13, 'King Bhumibol Memorial Day', 'วันนวมินทรมหาราช'],
      [10, 23, 'Chulalongkorn Day', 'วันปิยมหาราช'], [12, 5, 'Father\'s Day', 'วันพ่อแห่งชาติ'],
      [12, 10, 'Constitution Day', 'วันรัฐธรรมนูญ'], [12, 31, 'New Year\'s Eve', 'วันสิ้นปี'],
    ];
    const WORK = [
      { d: 5, type: 'company', dept: '', t: { en: 'Town hall', th: 'ประชุมพนักงานประจำเดือน' } },
      { d: 19, type: 'company', dept: 'it', t: { en: 'DTime training', th: 'อบรมการใช้ DTime' } },
      { d: 8, len: 2, type: 'ooo', dept: 'hr', emp: 'nattaya', t: { en: 'Nattaya S.', th: 'ณัฐยา ส.' } },
      { d: 14, type: 'ooo', dept: 'finance', emp: 'pimchanok', t: { en: 'Pimchanok K.', th: 'พิมพ์ชนก ก.' } },
      { d: 22, len: 2, type: 'ooo', dept: 'it', emp: 'somchai', t: { en: 'Somchai P.', th: 'สมชาย พ.' } },
      { d: 12, type: 'case', dept: 'legal', t: { en: 'Hearing, 10:00', th: 'นัดพิจารณาคดี 10:00' } },
      { d: 27, type: 'case', dept: 'legal', t: { en: 'Client meeting, 14:00', th: 'นัดประชุมลูกความ 14:00' } },
      { d: 15, type: 'deadline', dept: 'legal', t: { en: 'Board minutes due', th: 'กำหนดส่งรายงานการประชุม' } },
      { d: 25, type: 'deadline', dept: 'finance', t: { en: 'Payroll cut-off', th: 'ปิดรอบเงินเดือน' } },
    ];
    const KEYS = ['company', 'ooo', 'holiday', 'case', 'deadline'];
    const dim = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const eventsFor = (y, m) => {
      const last = dim(y, m);
      const out = HOLIDAYS.filter(([hm]) => hm === m + 1).map(([, d, en, th]) => ({ from: new Date(Date.UTC(y, m, d)), len: 1, type: 'holiday', dept: '', t: { en, th } }));
      WORK.forEach((e) => {
        let from = (e.len > 1 ? midweek : weekday)(new Date(Date.UTC(y, m, Math.min(e.d, last))));
        if (from.getUTCMonth() !== m) from = new Date(Date.UTC(y, m, last - 2));
        out.push({ ...e, from, len: e.len || 1 });
      });
      return out.map((e) => ({ ...e, to: add(e.from, e.len - 1) }));
    };
    const cal = { y: T.getUTCFullYear(), m: T.getUTCMonth(), view: 'month', f: { dept: '', emp: '', type: '' }, keys: new Set(KEYS) };
    const calBody = $('[data-cal-body]', box);
    const shows = (e) => cal.keys.has(e.type)
      && (!cal.f.type || e.type === cal.f.type)
      && (!cal.f.dept || !e.dept || e.dept === cal.f.dept)
      && (!cal.f.emp || e.type !== 'ooo' || e.emp === cal.f.emp);
    const renderCal = (dir) => {
      const { y, m } = cal;
      $('[data-cal-label]', box).textContent = fmt(new Date(Date.UTC(y, m, 1)), { month: 'long', year: 'numeric' });
      $$('[data-cal-view]', box).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.calView === cal.view)));
      $$('[data-key]', box).forEach((b) => b.setAttribute('aria-pressed', String(cal.keys.has(b.dataset.key))));
      const evs = eventsFor(y, m).filter(shows);
      if (cal.view === 'month') {
        const first = new Date(Date.UTC(y, m, 1));
        const lead = (first.getUTCDay() + 6) % 7;
        const cells = Math.ceil((lead + dim(y, m)) / 7) * 7;
        const MON = new Date(Date.UTC(2024, 0, 1));
        let html = '<div class="dt-month">';
        for (let i = 0; i < 7; i += 1) html += `<div class="dt-month__dow">${fmt(add(MON, i), { weekday: 'short' })}</div>`;
        for (let i = 0; i < cells; i += 1) {
          const d = add(first, i - lead);
          const inMonth = d.getUTCMonth() === m;
          const cls = ['dt-day', inMonth ? '' : 'is-other', isWeekend(d) ? 'is-weekend' : '', d.getTime() === T.getTime() ? 'is-today' : '', i >= cells - 7 ? 'is-last' : ''].filter(Boolean).join(' ');
          const today = evs.filter((e) => inMonth && d >= e.from && d <= e.to);
          const list = today.map((e) => `<span class="dt-ev" data-type="${e.type}" title="${esc(L(e.t))}">${esc(L(e.t))}</span>`).join('');
          html += `<div class="${cls}"><span class="dt-day__n"${d.getTime() === T.getTime() ? ' aria-current="date"' : ''}>${d.getUTCDate()}</span>${list ? `<div class="dt-day__evs">${list}</div>` : ''}</div>`;
        }
        calBody.innerHTML = `${html}</div>`;
      } else {
        const list = evs.slice().sort((a, b) => a.from - b.from || KEYS.indexOf(a.type) - KEYS.indexOf(b.type));
        calBody.innerHTML = list.length
          ? `<ul class="dt-agenda">${list.map((e) => `<li><span class="dt-agenda__date"><b>${e.len > 1 ? `${e.from.getUTCDate()}–${e.to.getUTCDate()}` : e.from.getUTCDate()}</b>${fmt(e.from, { weekday: 'short' })}</span><span class="dt-agenda__ev" data-type="${e.type}">${esc(L(e.t))}</span><span class="dt-agenda__dept">${e.dept ? STR[lang()].depts[e.dept] : s('companyWide')}</span></li>`).join('')}</ul>`
          : `<p class="dt-empty">${s('noEvents')}</p>`;
      }
      calBody.classList.remove('is-next', 'is-prev', 'is-swap');
      if (dir) { void calBody.offsetWidth; calBody.classList.add(`is-${dir}`); }
    };
    const shift = (n) => {
      const d = new Date(Date.UTC(cal.y, cal.m + n, 1));
      cal.y = d.getUTCFullYear();
      cal.m = d.getUTCMonth();
      renderCal(n > 0 ? 'next' : 'prev');
    };
    $('[data-cal-prev]', box).addEventListener('click', () => shift(-1));
    $('[data-cal-next]', box).addEventListener('click', () => shift(1));
    $('[data-cal-today]', box).addEventListener('click', () => {
      const dir = cal.y * 12 + cal.m < T.getUTCFullYear() * 12 + T.getUTCMonth() ? 'next' : 'prev';
      const moved = cal.y !== T.getUTCFullYear() || cal.m !== T.getUTCMonth();
      cal.y = T.getUTCFullYear();
      cal.m = T.getUTCMonth();
      renderCal(moved ? dir : 'swap');
    });
    $$('[data-cal-view]', box).forEach((b) => b.addEventListener('click', () => {
      if (cal.view === b.dataset.calView) return;
      cal.view = b.dataset.calView;
      renderCal('swap');
    }));
    $$('[data-key]', box).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.key;
      if (cal.keys.has(k)) cal.keys.delete(k); else cal.keys.add(k);
      renderCal();
    }));
    const sel = { dept: $('[data-cal-dept]', box), emp: $('[data-cal-emp]', box), type: $('[data-cal-type]', box) };
    $('[data-cal-apply]', box).addEventListener('click', () => {
      cal.f = { dept: sel.dept.value, emp: sel.emp.value, type: sel.type.value };
      renderCal('swap');
      toast(s('toastFilters'));
    });
    const resetFilters = () => {
      Object.values(sel).forEach((x) => { x.value = ''; });
      cal.f = { dept: '', emp: '', type: '' };
      cal.keys = new Set(KEYS);
    };
    $('[data-cal-reset]', box).addEventListener('click', () => { resetFilters(); renderCal('swap'); });
    reset['dts-p2'] = () => {
      resetFilters();
      cal.view = 'month';
      cal.y = T.getUTCFullYear();
      cal.m = T.getUTCMonth();
      renderCal();
    };

    /* --- My time off --- */
    const ICON = { vacation: 'palm', sick: 'thermo', personal: 'briefcase' };
    const table = $('[data-toff-table]', box);
    const q = $('[data-toff-q]', box), fType = $('[data-toff-type]', box), fStatus = $('[data-toff-status]', box);
    const dur = (r) => (r.hours ? s('hours', r.hours) : r.half ? s('halfDay') : (r.to && r.to > r.from ? s('days', workdays(r.from, r.to)) : s('fullDay')));
    const renderRows = () => {
      const needle = q.value.trim().toLowerCase();
      const list = rows.filter((r) => (!fType.value || r.type === fType.value)
        && (!fStatus.value || r.status === fStatus.value)
        && (!needle || `${s(r.type)} ${range(r.from, r.to)} ${s(r.status)}`.toLowerCase().includes(needle)));
      if (!list.length) { table.innerHTML = `<p class="dt-empty">${s('noRows')}</p>`; return; }
      table.innerHTML = `<table class="dt-tbl"><thead><tr><th scope="col">${s('thType')}</th><th scope="col">${s('thDates')}</th><th scope="col">${s('thDur')}</th><th scope="col">${s('thSub')}</th><th scope="col">${s('thStatus')}</th><th scope="col"><span class="visually-hidden">${s('thAct')}</span></th></tr></thead><tbody>${
        list.map((r) => `<tr data-id="${r.id}"${r.id === fresh ? ' class="is-new"' : ''}><td><span class="dt-type"><svg class="i" aria-hidden="true"><use href="#i-${ICON[r.type]}"/></svg>${s(r.type)}</span></td><td>${range(r.from, r.to, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td>${dur(r)}</td><td>${fmt(r.sub, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td><span class="dt-status dt-status--${r.status}">${s(r.status)}</span></td><td>${r.status === 'pending' ? `<button class="dt-link" type="button" data-row-cancel aria-label="${esc(s('cancelFor', range(r.from, r.to)))}">${s('cancel')}</button>` : ''}</td></tr>`).join('')
      }</tbody></table>`;
    };
    [q, fType, fStatus].forEach((x) => x.addEventListener(x === q ? 'input' : 'change', renderRows));
    table.addEventListener('click', (e) => {
      const b = e.target.closest('[data-row-cancel]');
      if (!b) return;
      const r = rows.find((x) => x.id === b.closest('[data-id]').dataset.id);
      r.status = 'cancelled';
      fresh = null;
      renderRows();
      renderPending();
      toast(s('toastCancelled'));
    });

    const mWrap = $('[data-toff-modal]', box);
    const form = $('[data-toff-form]', box);
    const picks = $$('[data-pick]', form);
    const dFrom = $('[data-toff-from]', form), dTo = $('[data-toff-to]', form), dErr = $('[data-toff-err]', form);
    const dlg = modal(mWrap, box);
    const pick = (b) => picks.forEach((p) => { const on = p === b; p.setAttribute('aria-checked', String(on)); p.tabIndex = on ? 0 : -1; });
    picks.forEach((b, i) => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('keydown', (e) => {
        const n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!n) return;
        e.preventDefault();
        const nb = picks[(i + n + picks.length) % picks.length];
        pick(nb);
        nb.focus();
      });
    });
    $('[data-toff-new]', box).addEventListener('click', () => {
      const a = midweek(add(T, 21));
      pick(picks[0]);
      dFrom.value = iso(a);
      dTo.value = iso(weekday(add(a, 1)));
      dFrom.min = dTo.min = iso(T);
      dErr.hidden = true;
      dTo.removeAttribute('aria-invalid');
      dlg.open(picks[0]);
    });
    $('[data-toff-cancel]', form).addEventListener('click', () => dlg.close());
    [dFrom, dTo].forEach((x) => x.addEventListener('change', () => { dErr.hidden = true; dTo.removeAttribute('aria-invalid'); }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!dFrom.value || !dTo.value || dTo.value < dFrom.value) {
        dErr.hidden = false;
        dTo.setAttribute('aria-invalid', 'true');
        dTo.focus();
        return;
      }
      const type = (picks.find((p) => p.getAttribute('aria-checked') === 'true') || picks[0]).dataset.pick;
      const from = fromISO(dFrom.value), to = fromISO(dTo.value);
      fresh = `n${Date.now()}`;
      setTimeout(() => { fresh = null; }, 2000);
      rows.unshift({ id: fresh, type, from, to: to > from ? to : null, status: 'pending', sub: T });
      q.value = '';
      fType.value = '';
      fStatus.value = '';
      dlg.close();
      renderRows();
      renderPending();
      toast(s('toastSent'));
    });
    reset['dts-p3'] = () => {
      dlg.close();
      rows = ROWS();
      fresh = null;
      q.value = '';
      fType.value = '';
      fStatus.value = '';
      renderRows();
      renderPending();
    };

    const renderAll = () => { renderAtt(); renderAppr(); renderCal(); renderRows(); renderPending(); };
    renderAll();
    document.addEventListener('langchange', renderAll);
    return reset;
  }

  /* ======================================================================
     Dmeets
     ====================================================================== */
  function initDmeets(box) {
    const view = $('.shots__view--app', box);
    const toast = toaster(view);
    const reset = {};
    const newCode = () => { const n = String(100000 + Math.floor(Math.random() * 900000)); return `${n.slice(0, 3)} ${n.slice(3)}`; };

    /* --- My meetings --- */
    const MEETS = () => {
      const y = T.getUTCFullYear();
      return [
        { id: 'm1', name: { en: `Board meeting 4/${y + 543}`, th: `ประชุมคณะกรรมการ ครั้งที่ 4/${y + 543}` }, day: weekday(add(T, 2)), time: '10:00', code: '318 204', pass: true, rec: true },
        { id: 'm2', name: { en: 'Weekly HR sync', th: 'ประชุมฝ่ายบุคคลประจำสัปดาห์' }, day: weekday(add(T, 5)), time: '09:30', code: '745 090', wait: true },
        { id: 'm3', name: { en: 'Quarterly sales review', th: 'ประชุมทบทวนยอดขายรายไตรมาส' }, day: weekday(add(T, 8)), time: '14:00', code: '206 381', pass: true, auth: true },
        { id: 'm4', name: { en: 'New staff onboarding', th: 'ปฐมนิเทศพนักงานใหม่' }, day: weekday(add(T, 12)), time: '09:00', code: '559 712', rec: true, wait: true },
      ];
    };
    let meets = MEETS();
    let fresh = null;
    const list = $('[data-dm-list]', box);
    const renderList = () => {
      list.innerHTML = meets.map((m) => {
        const name = L(m.name);
        const tags = [
          m.pass && `<span class="dm-tag"><svg class="i" aria-hidden="true"><use href="#i-lock"/></svg>${s('tagPass')}</span>`,
          m.auth && `<span class="dm-tag"><svg class="i" aria-hidden="true"><use href="#i-key"/></svg>${s('tagAuth')}</span>`,
          m.rec && `<span class="dm-tag"><svg class="i" aria-hidden="true"><use href="#i-video"/></svg>${s('tagRec')}</span>`,
          m.wait && `<span class="dm-tag"><svg class="i" aria-hidden="true"><use href="#i-door"/></svg>${s('tagWait')}</span>`,
        ].filter(Boolean).join('');
        return `<li class="dm-meet${m.id === fresh ? ' is-new' : ''}" data-id="${m.id}">
          <span class="dm-date" aria-hidden="true"><small>${fmt(m.day, { month: 'short' })}</small><b>${m.day.getUTCDate()}</b></span>
          <div class="dm-meet__body"><b>${esc(name)}</b><span class="dm-meet__meta">${fmt(m.day, { weekday: 'long', day: 'numeric', month: 'long' })}, ${m.time}</span><span class="dm-meet__meta dm-meet__code">${s('code')} ${m.code}</span>${tags ? `<div class="dm-tags">${tags}</div>` : ''}</div>
          <div class="dm-meet__act"><button class="dm-btn dm-btn--line dm-btn--sm" type="button" data-meet="copy" aria-label="${esc(s('copyFor', name))}">${M().copyIcon()}${s('copyCode')}</button><button class="dm-btn dm-btn--primary dm-btn--sm" type="button" data-meet="start" aria-label="${esc(s('startFor', name))}">${s('start')}</button></div>
        </li>`;
      }).join('');
    };
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-meet]');
      if (!b) return;
      const m = meets.find((x) => x.id === b.closest('[data-id]').dataset.id);
      if (b.dataset.meet === 'copy') {
        if (navigator.clipboard) navigator.clipboard.writeText(m.code.replace(' ', '')).catch(() => {});
        M().done(b);
        toast(s('toastCopied', m.code));
      } else {
        toast(s('toastStart'));
      }
    });

    /* --- New meeting dialog --- */
    const mWrap = $('[data-dm-modal]', box);
    const form = $('[data-dm-form]', box);
    const name = $('[data-dm-name]', form), err = $('[data-dm-err]', form), when = $('[data-dm-when]', form);
    const pass = $('[data-dm-pass]', form), passCode = $('[data-dm-pass-code]', form);
    const sw = (k) => $(`[data-dm-sw="${k}"]`, form);
    const on = (k) => sw(k).getAttribute('aria-checked') === 'true';
    const dlg = modal(mWrap, box);
    const syncPass = () => {
      if (on('pass')) { if (!passCode.textContent) passCode.textContent = String(Math.floor(100000 + Math.random() * 900000)); pass.hidden = false; }
      else { pass.hidden = true; passCode.textContent = ''; }
    };
    sw('pass').addEventListener('click', () => queueMicrotask(syncPass));
    const clearErr = () => { err.hidden = true; name.removeAttribute('aria-invalid'); };
    name.addEventListener('input', clearErr);
    $('[data-dm-open]', box).addEventListener('click', () => {
      form.reset();
      clearErr();
      ['pass', 'auth', 'rec'].forEach((k) => sw(k).setAttribute('aria-checked', 'false'));
      sw('wait').setAttribute('aria-checked', 'true');
      syncPass();
      when.value = `${iso(weekday(add(T, 1)))}T10:00`;
      dlg.open(name);
    });
    $$('[data-dm-close]', form).forEach((b) => b.addEventListener('click', () => dlg.close()));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = name.value.trim();
      if (!v) {
        err.hidden = false;
        name.setAttribute('aria-invalid', 'true');
        name.focus();
        return;
      }
      const at = when.value && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(when.value) ? when.value : `${iso(weekday(add(T, 1)))}T10:00`;
      fresh = `m${Date.now()}`;
      setTimeout(() => { fresh = null; }, 2000);
      const code = newCode();
      meets.unshift({ id: fresh, name: v, day: fromISO(at.slice(0, 10)), time: at.slice(11, 16), code, pass: on('pass'), auth: on('auth'), rec: on('rec'), wait: on('wait') });
      dlg.close();
      renderList();
      list.closest('.dm__page').scrollTop = 0;
      toast(s('toastCreated', code));
    });
    reset['dms-p1'] = () => {
      dlg.close();
      meets = MEETS();
      fresh = null;
      renderList();
    };

    /* --- Join in the browser --- */
    const side = $('.dm-join__side', box);
    const steps = $$('[data-join-step]', side);
    const jForm = $('[data-join-form]', box);
    const codeIn = $('[data-join-code]', box), jErr = $('[data-join-err]', box), field = codeIn.closest('.dm-codein');
    const video = $('[data-join-video]', box), mic = $('[data-join-mic]', box), cam = $('[data-join-cam]', box);
    let admitTimer;
    const go = (name) => {
      clearTimeout(admitTimer);
      const hadFocus = side.contains(document.activeElement);
      steps.forEach((st) => {
        const show = st.dataset.joinStep === name;
        st.hidden = !show;
        st.classList.remove('is-entering');
        if (show) { void st.offsetWidth; st.classList.add('is-entering'); }
      });
      if (hadFocus) {
        const target = name === 'code' ? codeIn : name === 'pre' ? $('[data-join-now]', box) : $('[data-join-leave]', box);
        target.focus({ preventScroll: true });
      }
      if (name === 'wait') {
        admitTimer = setTimeout(() => { toast(s('toastAdmitted')); go('code'); codeIn.value = ''; }, 4200);
      }
    };
    const setAv = () => {
      video.classList.toggle('is-mic-on', mic.getAttribute('aria-pressed') === 'true');
      video.classList.toggle('is-cam-off', cam.getAttribute('aria-pressed') !== 'true');
    };
    const clearJErr = () => { jErr.hidden = true; field.classList.remove('is-error'); codeIn.removeAttribute('aria-invalid'); };
    codeIn.addEventListener('input', () => {
      const digits = codeIn.value.replace(/\D/g, '').slice(-6);
      const v = digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits;
      if (codeIn.value !== v) codeIn.value = v;
      clearJErr();
    });
    $('[data-join-paste]', box).addEventListener('click', () => {
      codeIn.value = '922 517';
      clearJErr();
    });
    jForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (codeIn.value.replace(/\D/g, '').length !== 6) {
        jErr.hidden = false;
        codeIn.setAttribute('aria-invalid', 'true');
        field.classList.remove('is-error');
        void field.offsetWidth;
        field.classList.add('is-error');
        codeIn.focus();
        return;
      }
      $('[data-join-show]', box).textContent = codeIn.value;
      go('pre');
    });
    [mic, cam].forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      setAv();
    }));
    $('[data-join-back]', box).addEventListener('click', () => go('code'));
    $('[data-join-now]', box).addEventListener('click', () => {
      const n = $('[data-join-name]', box);
      if (!n.value.trim()) { n.setAttribute('aria-invalid', 'true'); n.focus(); return; }
      n.removeAttribute('aria-invalid');
      go('wait');
    });
    $('[data-join-leave]', box).addEventListener('click', () => go('code'));
    reset['dms-p2'] = () => {
      codeIn.value = '';
      clearJErr();
      mic.setAttribute('aria-pressed', 'true');
      cam.setAttribute('aria-pressed', 'true');
      setAv();
      go('code');
    };
    setAv();

    renderList();
    document.addEventListener('langchange', renderList);
    return reset;
  }

  /* ======================================================================
     The guided pointer: glides to a control, rings it, says what it does,
     and clicks it. Any click, key or scroll inside the window hands control back.
     ====================================================================== */
  const TOURS = {
    'dts-p1': [
      { sel: '[data-att-btn]', act: 'click', say: { en: 'Check in with one click. DTime records the time and checks you\'re inside the work zone.', th: 'เช็คอินได้ในคลิกเดียว DTime บันทึกเวลาและตรวจว่าคุณอยู่ในพื้นที่ทำงาน' }, after: 1400 },
      { sel: '[data-appr="ok"]', act: 'click', say: { en: 'Approve leave right from the dashboard.', th: 'อนุมัติการลาได้จากแดชบอร์ดทันที' } },
      { sel: '.dt-off', act: 'point', say: { en: 'Your balance and pending requests at a glance.', th: 'ดูวันลาคงเหลือและคำขอที่รออนุมัติได้ในที่เดียว' } },
    ],
    'dts-p2': [
      { sel: '[data-cal-view="agenda"]', act: 'click', say: { en: 'Or see the month as a list.', th: 'หรือดูทั้งเดือนเป็นรายการ' } },
      { sel: '[data-cal-private]', act: 'point', say: { en: 'Leave types and notes stay private.', th: 'ประเภทการลาและบันทึกเป็นข้อมูลส่วนตัว' } },
      { sel: '[data-cal-view="month"]', act: 'click', say: { en: 'Back to the month grid.', th: 'กลับสู่มุมมองรายเดือน' } },
      { sel: '[data-cal-next]', act: 'click', say: { en: 'Move between months.', th: 'เลื่อนดูเดือนถัดไปได้' } },
    ],
    'dts-p3': [
      { sel: '[data-toff-new]', act: 'click', say: { en: 'Request leave in a few clicks.', th: 'ขอลาได้ในไม่กี่คลิก' } },
      { sel: '[data-toff-submit]', act: 'click', say: { en: 'It goes straight to your approver.', th: 'คำขอส่งถึงผู้อนุมัติทันที' } },
      { sel: '.dt-tbl tbody tr:first-child .dt-status', act: 'point', say: { en: 'Every request shows where it stands.', th: 'ทุกคำขอแสดงสถานะล่าสุด' } },
    ],
    'dms-p1': [
      { sel: '[data-dm-open]', act: 'click', say: { en: 'Schedule a meeting.', th: 'นัดประชุมใหม่' } },
      { sel: '[data-dm-name]', act: 'type', text: { en: 'Budget review', th: 'ประชุมทบทวนงบประมาณ' }, say: { en: 'Give it a name.', th: 'ตั้งชื่อการประชุม' } },
      { sel: '[data-dm-sw="pass"]', act: 'click', say: { en: 'Add a passcode. Dmeets makes one for you.', th: 'เพิ่มรหัสผ่าน Dmeets สร้างให้อัตโนมัติ' } },
      { sel: '[data-dm-create]', act: 'click', say: { en: 'Create it.', th: 'สร้างการประชุม' } },
      { sel: '[data-dm-list] > li:first-child', act: 'point', say: { en: 'Ready to share, with its own meeting code.', th: 'พร้อมแชร์ได้ทันที พร้อมรหัสการประชุมของตัวเอง' } },
    ],
    'dms-p2': [
      { sel: '[data-join-paste]', act: 'click', say: { en: 'Paste the code or link from your invitation.', th: 'วางรหัสหรือลิงก์จากคำเชิญ' } },
      { sel: '[data-join-go]', act: 'click', say: { en: 'Check your camera and microphone first, in the browser.', th: 'ตรวจกล้องและไมโครโฟนก่อนเข้าร่วม ผ่านเบราว์เซอร์' } },
      { sel: '[data-join-mic]', act: 'click', say: { en: 'Join muted if you prefer.', th: 'เลือกปิดไมค์ก่อนเข้าร่วมได้' } },
      { sel: '[data-join-now]', act: 'click', say: { en: 'Join when you\'re ready.', th: 'พร้อมแล้วก็เข้าร่วมได้เลย' } },
      { sel: '.dm-wait', act: 'point', say: { en: 'The host lets you in from the waiting room.', th: 'เจ้าภาพอนุญาตให้คุณเข้าจากห้องรอ' } },
    ],
  };
  const POINTER = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M3 2v18.6l4.9-4.7 3.3 7.5 3.5-1.5-3.3-7.3h6.8z" fill="#fff" stroke="#0e1a30" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  // Areas that scroll inside a demo window; the tour scrolls them to bring a control into view.
  const SCROLLERS = ['.dt__main', '.dm__page', '.dm-join', '.dm-dialog__body'];
  // While a page-wide tour is driving the demos, no demo starts its own tour.
  // While a demo is presented full screen, it is fixed in place: the page does not scroll.
  const hold = { on: false, present: false };

  /* opts.bar (the Products page): while a tour runs and the window's own bar has scrolled away, a
     bar fixed under the top of the page carries the step, Pause and Stop; and the demo's result
     speaks through the tour's note rather than a toast beside it. */
  function initTour(box, reset, opts0 = {}) {
    const frame = $('[data-tour-frame]', box);
    const btn = $('[data-tour-play]', frame);
    if (!frame || !btn) return null;
    const label = $('[data-tour-label]', btn);
    const tabs = $$('[role="tab"]', box);
    const layer = document.createElement('div');
    layer.className = 'tour';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `<div class="tour__ring"></div><div class="tour__note"></div><div class="tour__cursor">${POINTER}</div>`;
    frame.append(layer);
    const live = document.createElement('p');
    live.className = 'visually-hidden';
    live.setAttribute('aria-live', 'polite');
    frame.append(live);
    const ring = $('.tour__ring', layer), note = $('.tour__note', layer), cursor = $('.tour__cursor', layer);

    let run = null;
    let handsOn = false;
    let pos = null;
    const STOP = Symbol('stop');
    const current = () => {
      const t = tabs.find((x) => x.getAttribute('aria-selected') === 'true');
      return t ? t.getAttribute('aria-controls') : null;
    };
    const paused = { on: false };
    let bar = null;
    let barShown = false;
    let chromeSeen = true;
    let lastBox = null;
    const updateBar = () => {
      if (!bar) return;
      const want = !!run && !chromeSeen;
      if (want) {
        const steps = TOURS[current()] || [];
        const k = Math.max(0, Math.min(run.k, steps.length - 1));
        const step = steps[k];
        $('[data-pt-step]', bar).textContent = s('barStep', opts0.name || '', k + 1, steps.length);
        const now = $('[data-pt-now]', bar);
        const words = step ? L(step.say) : '';
        if (now.textContent !== words) M().swapText(now, words, { instant: !barShown });
        bar.style.setProperty('--p', steps.length ? ((Math.min(run.k, steps.length - 1) + 1) / steps.length).toFixed(3) : 0);
        $('[data-pt-pause] span', bar).textContent = s(paused.on ? 'barResume' : 'barPause');
        $('[data-pt-pause]', bar).setAttribute('aria-pressed', String(paused.on));
        $('[data-pt-pause] svg', bar).innerHTML = paused.on ? '<path d="M8 5.5v13l10.5-6.5z"/>' : '<path d="M9 6v12M15 6v12"/>';
        $('[data-pt-stop] span', bar).textContent = s('barStop');
      }
      if (want === barShown) return;
      barShown = want;
      clearTimeout(bar._t);
      if (want) { bar.classList.remove('is-leaving'); bar.hidden = false; }
      else {
        bar.classList.add('is-leaving');
        bar._t = setTimeout(() => { bar.hidden = true; bar.classList.remove('is-leaving'); }, reduce ? 0 : 180);
      }
    };
    const setBtn = () => {
      const going = !!run;
      btn.setAttribute('aria-pressed', String(going));
      label.textContent = s(going ? 'tourStop' : 'tourPlay');
      btn.hidden = !TOURS[current()];
      if (!going) paused.on = false;
      updateBar();
    };
    if (opts0.bar) {
      bar = document.createElement('div');
      bar.className = 'uc-tourbar pt-bar';
      bar.hidden = true;
      bar.innerHTML = '<i class="uc-tourbar__progress" aria-hidden="true"></i><span class="uc-tourbar__step" data-pt-step></span>' +
        '<div class="uc-tourbar__text"><b class="uc-tourbar__now" data-pt-now></b></div>' +
        '<div class="uc-tourbar__btns"><button class="uc-tourbar__b" type="button" data-pt-pause aria-pressed="false"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"></svg><span></span></button>' +
        '<button class="uc-tourbar__stop" type="button" data-pt-stop><svg class="i" aria-hidden="true"><use href="#i-x"/></svg><span></span></button></div>';
      document.body.append(bar);
      $('[data-pt-pause]', bar).addEventListener('click', () => {
        paused.on = !paused.on;
        if (!paused.on) resume();
        updateBar();
      });
      $('[data-pt-stop]', bar).addEventListener('click', () => stop(true));
      // The window's own bar (with its Stop button) is on screen: no second set of controls.
      const chrome = $('.shots__bar', frame);
      if (chrome && 'IntersectionObserver' in window) {
        new IntersectionObserver(([en]) => { chromeSeen = en.isIntersecting; updateBar(); },
          { rootMargin: '-76px 0px 0px 0px', threshold: 1 }).observe(chrome);
      }
      // One voice: while the note is showing, a result replaces its words instead of opening a toast.
      voices.set(frame, (msg) => {
        if (!run || !note.classList.contains('is-on')) return false;
        let words = $('.tour__note-w', note);
        if (!words) {
          note.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-check-circle"/></svg><span class="tour__note-w"></span>';
          words = $('.tour__note-w', note);
          words.textContent = note.dataset.said || '';
        }
        M().swapText(words, msg, { box: note });
        if (run.manual) live.textContent = msg;
        if (lastBox) setTimeout(() => { if (run) place(lastBox); }, reduce ? 0 : 340);
        return true;
      });
    }

    const wait = async (ms, r) => { await sleep(ms); if (r.stop) throw STOP; };
    // How much the window is scaled on screen (a presented demo is scaled to fit), so the ring,
    // note and pointer, which live inside the window, are placed in its own unscaled pixels.
    const scale = () => (frame.offsetWidth ? frame.getBoundingClientRect().width / frame.offsetWidth : 1) || 1;
    const rel = (el) => {
      const k = scale(), f = frame.getBoundingClientRect(), b = el.getBoundingClientRect();
      return { x: (b.left - f.left) / k - frame.clientLeft, y: (b.top - f.top) / k - frame.clientTop, w: b.width / k, h: b.height / k };
    };
    const seen = (el) => el && el.getClientRects().length > 0 && !el.closest('[hidden]');
    const jump = (el, fn) => { el.style.transition = 'none'; fn(); void el.offsetWidth; el.style.transition = ''; };

    // Wait for a smooth scroll to arrive. Waiting for it to look still is not enough on a slow
    // machine, where it can sit between frames before it starts. Gives up after about 1.6 s.
    async function settle(sc, r, to) {
      for (let i = 0; i < 40 && Math.abs(sc.scrollTop - to) >= 2; i += 1) await wait(40, r);
    }

    // A dialog or panel that has just opened may still be sliding in; let it land so the ring does too.
    // On a slow machine its animation can lag, so wait 600 ms at most.
    async function still(el, r) {
      if (!document.getAnimations) return;
      const moving = document.getAnimations().filter((a) => {
        const t = a.effect && a.effect.target;
        return a.playState === 'running' && t instanceof Element && t.contains(el) && a.effect.getTiming().iterations !== Infinity;
      });
      if (moving.length) await Promise.race([Promise.all(moving.map((a) => a.finished.catch(() => {}))), sleep(600)]);
      if (r.stop) throw STOP;
    }

    async function reveal(el, r) {
      const sc = el.closest(SCROLLERS.join(', '));
      if (sc && sc.scrollHeight > sc.clientHeight + 2 && getComputedStyle(sc).overflowY !== 'visible') {
        const top = sc.classList.contains('dt__main') ? 66 : 12;
        // In the scroller's own pixels, measured from the top of its visible area.
        const k = scale(), sb = sc.getBoundingClientRect(), b = el.getBoundingClientRect();
        const bt = (b.top - sb.top) / k, bb = (b.bottom - sb.top) / k, h = sb.height / k;
        let dy = 0;
        if (bt < top) dy = bt - top;
        else if (bb > h - 16) dy = Math.min(bb - h + 16 + 60, bt - top);
        if (Math.abs(dy) > 1) {
          const to = Math.max(0, Math.min(sc.scrollTop + dy, sc.scrollHeight - sc.clientHeight));
          sc.scrollTo({ top: to, behavior: reduce ? 'auto' : 'smooth' });
          await settle(sc, r, to);
        }
      }
      if (r.manual && !hold.present) {
        const b = el.getBoundingClientRect();
        if (b.top < 80 || b.bottom > innerHeight - 40) {
          // Centre it in the page (only the page scrolls here), then wait for the scroll to arrive.
          const max = document.documentElement.scrollHeight - innerHeight;
          const to = Math.max(0, Math.min(max, scrollY + b.top + b.height / 2 - innerHeight / 2));
          scrollTo({ top: to, behavior: reduce ? 'auto' : 'smooth' });
          for (let i = 0; i < 40 && Math.abs(scrollY - to) >= 2; i += 1) await wait(40, r);
        }
      }
    }

    function frameRing(box2) {
      const pad = 6;
      const apply = () => {
        ring.style.transform = `translate(${box2.x - pad}px, ${box2.y - pad}px)`;
        ring.style.width = `${box2.w + pad * 2}px`;
        ring.style.height = `${box2.h + pad * 2}px`;
      };
      if (!ring.classList.contains('is-on')) jump(ring, apply); else apply();
      ring.classList.add('is-on');
    }

    function say(text, box2) {
      note.textContent = text;
      note.dataset.said = text;
      place(box2);
      if (run && run.manual) live.textContent = text;
      updateBar();
    }

    function place(box2) {
      lastBox = box2;
      const fw = frame.clientWidth, fh = frame.clientHeight;
      const nw = note.offsetWidth, nh = note.offsetHeight, gap = 14;
      let ny = box2.y + box2.h + gap;
      if (ny + nh > fh - 8) ny = box2.y - gap - nh;
      if (ny < 52) ny = Math.min(fh - nh - 8, box2.y + box2.h + gap);
      const nx = Math.max(10, Math.min(fw - nw - 10, box2.x + box2.w / 2 - nw / 2));
      const apply = () => { note.style.transform = `translate(${Math.round(nx)}px, ${Math.round(ny)}px)`; };
      if (!note.classList.contains('is-on')) jump(note, apply); else apply();
      note.classList.add('is-on');
    }

    /* The pointer travels to (x, y); the ring travels with it, over the same time and curve, to
       frame b. A ring not yet showing appears where the pointer lands, never ahead of it. */
    async function glide(x, y, b, r) {
      if (!pos) {
        pos = { x: frame.clientWidth * 0.72, y: frame.clientHeight * 0.9 };
        jump(cursor, () => { cursor.style.transform = `translate(${pos.x - 3}px, ${pos.y - 2}px)`; });
      }
      cursor.classList.add('is-on');
      const dist = Math.hypot(x - pos.x, y - pos.y);
      const ms = reduce ? 0 : Math.round(Math.max(360, Math.min(900, 280 + dist * 0.85)));
      const ringOn = ring.classList.contains('is-on');
      if (ringOn) {
        ring.style.transitionDuration = `${ms}ms, ${ms}ms, ${ms}ms, .25s`;
        frameRing(b);
      }
      cursor.style.transitionDuration = `${ms}ms, .3s`;
      cursor.style.transform = `translate(${x - 3}px, ${y - 2}px)`;
      pos = { x, y };
      await wait(r.hurry ? 0 : ms + 60, r);
      if (!ringOn) frameRing(b);
    }

    async function press(el, r) {
      cursor.classList.add('is-down');
      await wait(110, r);
      if (!reduce) {
        const c = document.createElement('i');
        c.className = 'tour__click';
        c.style.left = `${pos.x}px`;
        c.style.top = `${pos.y}px`;
        layer.append(c);
        setTimeout(() => c.remove(), 600);
      }
      el.click();
      await wait(110, r);
      cursor.classList.remove('is-down');
    }

    async function type(el, text, r) {
      el.focus({ preventScroll: true });
      el.value = '';
      for (const ch of reduce ? [text] : Array.from(text)) {
        // Asked to move on: finish the line at once.
        if (r.hurry) { el.value = text; el.dispatchEvent(new Event('input', { bubbles: true })); break; }
        el.value += ch;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await wait(reduce ? 0 : 55, r);
      }
    }

    const hide = () => {
      [ring, note, cursor].forEach((x) => x.classList.remove('is-on', 'is-down'));
      live.textContent = '';
    };

    function stop(byUser) {
      if (byUser) handsOn = true;
      if (!run) return;
      const r = run;
      r.stop = true;
      r.by = byUser ? 'user' : 'system';
      run = null;
      hide();
      setBtn();
      if (r.gate) r.gate();
    }

    /* A pause the presenter can cut short with next(). A paced tour (step by step) waits here
       until next() is called; otherwise it moves on after ms. A next() that comes while the
       pointer is still moving hurries it to the next pause instead. */
    function gate(ms, r, paced) {
      r.hurry = false;
      r.held = paced;
      return new Promise((resolve, reject) => {
        const t = paced ? 0 : setTimeout(done, ms);
        function done() {
          clearTimeout(t);
          if (r.gate === done) { r.gate = null; r.held = false; }
          if (r.stop) reject(STOP); else resolve();
        }
        r.gate = done;
        if (r.stop) done();
      });
    }
    function next() {
      if (!run) return;
      if (run.gate) run.gate(); else run.hurry = true;
    }
    // Switched from step by step to playing by itself: leave a pause that is waiting for next().
    function resume() {
      if (run && run.gate && run.held) run.gate();
    }

    async function play(manual, opts = {}) {
      const id = current();
      const steps = TOURS[id];
      if (!steps) return 'none';
      stop(false);
      if (reset[id]) reset[id]();
      // k: the step on screen now (steps.length once the last one is done).
      // paced may be a function, so the presenter can switch between step by step and playing by itself.
      // With no presenter, the page bar's Pause holds the tour at the next step's note.
      const paced = typeof opts.paced === 'function' ? opts.paced : opts.paced ? () => true : () => paused.on;
      const r = { stop: false, manual, paced, k: -1, gate: null, held: false, hurry: false };
      run = r;
      setBtn();
      try {
        await wait(reduce ? 50 : 350, r);
        for (const [k, step] of steps.entries()) {
          r.k = k;
          const q = () => $$(step.sel, frame).find(seen);
          let el = q();
          for (let i = 0; !el && i < 20; i += 1) { await sleep(60); if (r.stop) throw STOP; el = q(); }
          if (!el) continue;
          await still(el, r);
          await reveal(el, r);
          const b = rel(el);
          note.classList.remove('is-on');
          // Aim low and to the right of the control, so the arrow never covers the words it clicks.
          await glide(b.x + Math.min(b.w * 0.85, b.w - 10), b.y + b.h * 0.7, b, r);
          say(L(step.say), b);
          // Time to read the note; a paced tour waits for the presenter.
          await gate(Math.max(900, L(step.say).length * (lang() === 'th' ? 38 : 30)), r, r.paced());
          if (step.act === 'click') await press(el, r);
          else if (step.act === 'type') await type(el, L(step.text), r);
          // Time to see what the action did.
          await gate(step.after || 700, r, false);
        }
        r.k = steps.length;
        await gate(1400, r, r.paced());
        if (run === r) { run = null; hide(); setBtn(); }
        return 'done';
      } catch (e) {
        if (e !== STOP) throw e;
        // 'user' when the visitor took over; 'system' when a tab change or language switch ended it.
        return r.by || 'system';
      }
    }

    btn.addEventListener('click', () => { if (run) stop(true); else play(true); });
    const takeOver = (e) => { if (!btn.contains(e.target)) stop(true); };
    frame.addEventListener('pointerdown', takeOver, true);
    frame.addEventListener('keydown', takeOver, true);
    frame.addEventListener('wheel', () => stop(true), { passive: true, capture: true });
    frame.addEventListener('touchstart', () => stop(true), { passive: true, capture: true });
    document.addEventListener('langchange', () => { stop(false); setBtn(); });

    /* Autoplay: once when the window first comes into full view, then on the first visit to each screen,
       unless the visitor has already taken over. Never with reduced motion or on narrow screens. */
    const played = new Set();
    const canAuto = () => !reduce && !narrow.matches && !handsOn && !hold.on;
    let inView = false;
    const auto = () => {
      const id = current();
      if (!canAuto() || !inView || run || played.has(id) || !TOURS[id]) return;
      played.add(id);
      play(false);
    };
    box.addEventListener('tabchange', () => {
      stop(false);
      pos = null;
      setBtn();
      setTimeout(auto, 650);
    });
    if ('IntersectionObserver' in window) {
      let t;
      new IntersectionObserver(([en]) => {
        inView = en.isIntersecting;
        clearTimeout(t);
        if (inView) t = setTimeout(auto, 700);
      }, { threshold: 0.85 }).observe(frame);
    }
    setBtn();
    /* For a page-wide tour: play({ paced }) resolves to 'done', 'user' (the visitor took over) or
       'system'. stop() is the visitor stopping it, halt() the page; next() moves on, resume()
       leaves a step-by-step pause; at() is the step. */
    return {
      play: (opts) => play(true, opts),
      stop: () => stop(true),
      halt: () => stop(false),
      next,
      resume,
      at: () => (run ? run.k : -1),
      frame,
    };
  }

  // The Use cases page builds its own demos on the same tour, toast and dialog helpers.
  window.DCMDemos = {
    initTour, tours: TOURS, scrollers: SCROLLERS, toaster, modal,
    hold: (on) => { hold.on = !!on; },
    presenting: (on) => { hold.present = !!on; },
  };

  /* ======================================================================
     Products › Dmeets: the vote window and the record it produces.
     The visitor's vote fills their seat and the count, and the vote report
     below carries their vote; the report's chip in the window leads to it.
     ====================================================================== */
  function initRecord() {
    const rec = $('[data-rec]');
    const vote = $('#dmeets [data-vote]');
    if (!rec) return;
    const SAMPLE = [6, 1, 1];
    const cells = $$('[data-rec-n]', rec);
    const setCounts = (c) => cells.forEach((el) => { el.textContent = String(c[+el.dataset.recN]); });
    let pending = true;
    let inView = false;
    const fill = () => { rec.classList.add('is-in', 'is-filled'); pending = false; };
    // The counts refill row by row when the report is next on screen.
    const refill = () => {
      rec.classList.add('is-reset');
      rec.classList.remove('is-filled');
      void rec.offsetWidth;
      rec.classList.remove('is-reset');
      pending = true;
      if (inView) requestAnimationFrame(() => requestAnimationFrame(fill));
    };
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(([en]) => {
        inView = en.isIntersecting;
        if (inView && pending) fill();
      }, { threshold: 0.35 }).observe($('.vrec__stage', rec));
    } else fill();

    if (!vote) return;
    const base = (vote.dataset.base || '5,1,1').split(',').map(Number);
    const you = $('.voters__you', vote);
    const n = $('[data-voters-n]', vote);
    vote.addEventListener('click', (e) => {
      const choice = e.target.closest('[data-choice]');
      // site.js has counted the vote by now (its listener is on the button itself).
      if (choice && choice.getAttribute('aria-pressed') === 'true') {
        const c = base.slice();
        c[+choice.dataset.choice] += 1;
        if (you) you.classList.add('is-in');
        if (n) M().num(n, 8);
        setCounts(c);
        refill();
        return;
      }
      if (e.target.closest('[data-revote]')) {
        if (you) you.classList.remove('is-in');
        if (n) M().num(n, 7);
        setCounts(SAMPLE);
        return;
      }
      // The report's file chip: go to the report itself.
      const chip = e.target.closest('.doc-chip');
      if (chip && chip.tagName === 'A') {
        e.preventDefault();
        $('.vrec__stage', rec).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        try { history.replaceState(history.state, '', '#dm-record'); } catch (err) { /* a file:// page */ }
      }
    });
    // site.js draws the vote result (and redraws it on a language switch); its file chip becomes a link.
    const result = $('[data-vote-result]', vote);
    const linkChip = () => {
      const chip = $('span.doc-chip', result);
      if (!chip) return;
      const a = document.createElement('a');
      a.className = 'doc-chip';
      a.href = '#dm-record';
      a.innerHTML = chip.innerHTML;
      chip.replaceWith(a);
    };
    if (result) { new MutationObserver(linkChip).observe(result, { childList: true }); linkChip(); }
  }

  function boot() {
    const dt = $('#dts-p1') && $('#dts-p1').closest('[data-tabs]');
    const dm = $('#dms-p1') && $('#dms-p1').closest('[data-tabs]');
    // The bar and the single voice belong to the Products page's own tours.
    const own = !!$('#dm-record');
    if (dt) initTour(dt, initDTime(dt), { bar: own, name: 'DTime' });
    if (dm) initTour(dm, initDmeets(dm), { bar: own, name: 'Dmeets' });
    initRecord();
  }
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
