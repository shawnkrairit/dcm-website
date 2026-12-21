/* ==========================================================================
   DCM Use cases: three working demos on sample data.
   A university class and a university council meeting on Dmeets, and a café on DTime.
   Built on the tour, toast and dialog helpers that app-demos.js exposes as window.DCMDemos.
   Nothing leaves the page. Every list re-renders on langchange.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TZ = 'Asia/Bangkok';
  const lang = () => (document.documentElement.lang === 'th' ? 'th' : 'en');
  const loc = () => (lang() === 'th' ? 'th-TH' : 'en-GB');
  const L = (o) => (o && typeof o === 'object' ? o[lang()] : o);
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Dates (calendar days are UTC midnights in Bangkok) and money ---------- */
  const DAY = 864e5;
  const T = (() => {
    const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  })();
  const BE = T.getUTCFullYear() + 543;
  const add = (d, n) => new Date(d.getTime() + n * DAY);
  const iso = (d) => d.toISOString().slice(0, 10);
  const fromISO = (v) => { const [y, m, d] = v.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const fmt = (d, o) => new Intl.DateTimeFormat(loc(), { timeZone: 'UTC', ...o }).format(d);
  const dmy = (d) => fmt(d, { day: '2-digit', month: '2-digit', year: 'numeric' });
  const money = (n) => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const hm = (min) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
  const round2 = (n) => Math.round(n * 100) / 100;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Words ---------- */
  const STR = {
    en: {
      ready: 'Ready', tagAuth: 'Sign-in required', tagRec: 'Recording', tagWait: 'Waiting room',
      copyLink: 'Copy meeting link', copyFor: (n) => `Copy the meeting link for ${n}`, start: 'Start', startFor: (n) => `Start ${n}`,
      toastLink: 'In Dmeets this copies the meeting link, ready for the course page or the class chat.',
      toastStarted: 'Class started. Recording is on.', toastNotYet: (d) => `This one is on ${d}. Start it from here on the day.`,
      polls: 'Polls', chat: 'Chat', people: 'Participants',
      micOn: 'Your microphone is on.', micOff: 'Your microphone is off.', camOn: 'Your camera is on.', camOff: 'Your camera is off.',
      shareOn: "You're sharing your screen.", shareOff: 'You stopped sharing your screen.',
      toastLeave: 'In Dmeets, this is where you leave the meeting. The demo stays open.',
      pollDraft: 'Draft, not sent yet', pollLive: (n, t) => `Live: ${n} of ${t} answered`, pollEnded: (n, t) => `Ended: ${n} of ${t} answered`,
      pollSend: 'Send poll', pollEnd: 'End poll', again: 'Run it again', voteAgain: 'Vote again',
      toastPollSent: (n) => `Poll sent to ${n} students.`, toastPollEnded: (p, a) => `Poll ended. ${p}% chose ${a}.`,
      you: 'You', hostYou: 'Host (you)', handAt: (t) => `Hand up at ${t}`, andMore: (n) => `and ${n} more`,
      admit: 'Admit', admitFor: (n) => `Admit ${n}`, waitingFor: (m) => `Waiting ${m} min`, noneWaiting: 'No one is waiting.',
      toastAdmitted: (n) => `${n} joined the meeting.`, toastAdmittedAll: (n, t) => `Admitted ${n}. ${t} members are in the meeting.`,
      voteDraft: 'Not open yet', voteLive: (n, t) => `Voting: ${n} of ${t} have voted`, voteEnded: 'Vote closed', voteCast: (n, t) => `${n} of ${t} voted`, // the count shows on the closed chip's hover, and in the report below
      voteOpen: 'Open the vote', voteClose: 'Close the vote', vFor: 'For', vAgainst: 'Against', vAbstain: 'Abstain',
      toastVoteOpen: 'Vote open. Members vote from their own screens.',
      toastVoteDone: (a, b, c) => `Item 4.2 approved: ${a} for, ${b} against, ${c} abstaining.`,
      rItem: 'Item', rItemV: '4.2 Revised Bachelor of Engineering curriculum', rCast: 'Votes cast', rResult: 'Result', rApproved: 'Approved', rClosed: 'Closed at',
      barista: 'Barista', baker: 'Baker', cashier: 'Cashier',
      onTime: 'On time', late: (m) => `Late ${m} min`, notIn: 'Not in yet', locating: 'Checking location…', startsAt: (t) => `Starts ${t}`, dayOff: 'Day off',
      inAt: (t) => `In ${t}`, gps: 'GPS: at the café',
      toastCheckin: (n, t) => `${n} checked in at ${t}. GPS confirms the location: Lom Café.`,
      stIn: 'Checked in', stInSub: (n) => `of ${n} on today's shifts`, stLate: 'Late today', stLateSub: (m) => `${m} min in total`,
      stOt: 'Overtime', hours: 'hours', stOtSub: 'This week, 3 staff', stReq: 'Time-off requests', stReqSub: 'Awaiting you', stReqNone: 'All answered',
      personal: 'Personal leave', vacation: 'Vacation', fullDay: 'Full day', days: (n) => `${n} days`,
      approve: 'Approve', reject: 'Reject', approveFor: (n) => `Approve leave for ${n}`, rejectFor: (n) => `Reject leave for ${n}`,
      approved: 'Approved', rejected: 'Rejected', toastApproved: (n) => `Approved ${n}'s leave.`, toastRejected: (n) => `Rejected ${n}'s leave.`,
      fAll: 'All', fDue: 'Balance due', fOver: 'Overdue', fPaid: 'Paid', fDraft: 'Draft', fSub: 'Submitted', fVoid: 'Voided',
      thInv: 'Invoice no.', thCust: 'Customer', thDates: 'Issue / due date', thAmt: 'Invoice amount', paidAmt: (a) => `Paid ${a}`, thBal: 'Balance due', thAct: 'Actions',
      issued: (d) => `Issued ${d}`, due: (d) => `Due ${d}`, clientId: (id) => `Client ID: ${id}`, noQuote: 'No quotation',
      recordPay: 'Record payment', payFor: (i) => `Record a payment for ${i}`, openRc: (r) => `Open receipt ${r}`,
      noInv: 'No invoices in this list.', payLine: (i, c, b) => `${i}, ${c}. Balance due: ${b} THB.`,
      errAmount: 'Enter an amount above zero.', errTooMuch: (b) => `That's more than the balance due of ${b} THB.`, errDate: 'Choose the receipt date.',
      toastPaidFull: (r, i) => `Receipt ${r} created. ${i} is paid in full.`, toastPaidPart: (r, i, b) => `Receipt ${r} created. ${i} still has ${b} THB due.`,
      subtotal: 'Subtotal', vat: 'VAT 7%', total: 'Total',
      toastInvNew: (i, c, d) => `Invoice ${i} created for ${c}, due ${d}.`,
      thRc: 'Receipt no.', thRcInv: 'Invoice no.', thRcDate: 'Receipt date', thRcAmt: 'Amount received', thStatus: 'Document status',
      transfer: 'Bank transfer', promptpay: 'PromptPay', cash: 'Cash', cheque: 'Cheque', draft: 'Draft', submitted: 'Submitted', voided: 'Voided',
      view: 'View', print: 'Print', viewFor: (r) => `View ${r}`, printFor: (r) => `Print ${r}`,
      toastView: (r) => `In DTime, receipt ${r} opens here.`, toastPrint: (r) => `In DTime, this prints receipt ${r}.`,
      noRc: 'No receipts in this list.',
      stepOf: (i, n) => `${i} of ${n}`,
      back: 'Back', next: 'Next', auto: 'Auto-play', stop: 'Stop', exit: 'Exit',
      hintAuto: 'Plays by itself. → skips ahead, ← goes back, Esc stops.',
      hintPaced: 'Press → or click Next for each step. ← goes back, Esc ends.',
      hintHands: 'Your turn: try the demo. → goes to the next screen, ← replays this one.',
      resetDone: 'Back to the start. The sample data is as it was.',
      shareWhat: (t) => `The link opens ${t} in English.`, qrFor: (t) => `QR code that opens ${t}`,
      shareCopy: 'Copy link', shareCopied: 'Copied', shareCopyKey: 'Press Ctrl+C or ⌘C to copy',
      printLocal: 'Preview link: opens on this computer only.',
    },
    th: {
      ready: 'พร้อม', tagAuth: 'ต้องเข้าสู่ระบบ', tagRec: 'บันทึกวิดีโอ', tagWait: 'ห้องรอ',
      copyLink: 'คัดลอกลิงก์', copyFor: (n) => `คัดลอกลิงก์การประชุม ${n}`, start: 'เริ่ม', startFor: (n) => `เริ่ม ${n}`,
      toastLink: 'ใน Dmeets ปุ่มนี้คัดลอกลิงก์การประชุม พร้อมวางในหน้ารายวิชาหรือกลุ่มแชตของคลาส',
      toastStarted: 'เริ่มคลาสแล้ว ระบบกำลังบันทึกวิดีโอ', toastNotYet: (d) => `คลาสนี้เรียน${d} กดเริ่มได้จากตรงนี้ในวันนั้น`,
      polls: 'โพล', chat: 'แชต', people: 'ผู้เข้าร่วม',
      micOn: 'เปิดไมโครโฟนแล้ว', micOff: 'ปิดไมโครโฟนแล้ว', camOn: 'เปิดกล้องแล้ว', camOff: 'ปิดกล้องแล้ว',
      shareOn: 'กำลังแชร์หน้าจอ', shareOff: 'หยุดแชร์หน้าจอแล้ว',
      toastLeave: 'ใน Dmeets ปุ่มนี้ใช้ออกจากการประชุม เดโมนี้จะยังเปิดไว้',
      pollDraft: 'ฉบับร่าง ยังไม่ได้ส่ง', pollLive: (n, t) => `เปิดอยู่ ตอบแล้ว ${n} จาก ${t} คน`, pollEnded: (n, t) => `ปิดแล้ว ตอบ ${n} จาก ${t} คน`,
      pollSend: 'ส่งโพล', pollEnd: 'ปิดโพล', again: 'เริ่มใหม่', voteAgain: 'ลงคะแนนใหม่',
      toastPollSent: (n) => `ส่งโพลถึงนักศึกษา ${n} คนแล้ว`, toastPollEnded: (p, a) => `ปิดโพลแล้ว ${p}% เลือก${a}`,
      you: 'คุณ', hostYou: 'เจ้าภาพ (คุณ)', handAt: (t) => `ยกมือเมื่อ ${t}`, andMore: (n) => `และอีก ${n} คน`,
      admit: 'อนุญาต', admitFor: (n) => `อนุญาตให้ ${n} เข้าร่วม`, waitingFor: (m) => `รอ ${m} นาที`, noneWaiting: 'ไม่มีผู้รอเข้าร่วม',
      toastAdmitted: (n) => `${n} เข้าร่วมการประชุมแล้ว`, toastAdmittedAll: (n, t) => `อนุญาตแล้ว ${n} คน มีกรรมการในห้องประชุม ${t} คน`,
      voteDraft: 'ยังไม่เปิดลงคะแนน', voteLive: (n, t) => `กำลังลงคะแนน ลง\u2060แล้ว\u00a0${n}\u00a0จาก\u00a0${t}\u00a0คน`, voteEnded: 'ปิดการลงคะแนนแล้ว', voteCast: (n, t) => `ลง\u2060คะแนน\u00a0${n}\u00a0จาก\u00a0${t}\u00a0คน`,
      voteOpen: 'เปิดลงคะแนน', voteClose: 'ปิดการลงคะแนน', vFor: 'เห็นชอบ', vAgainst: 'ไม่เห็นชอบ', vAbstain: 'งดออกเสียง',
      toastVoteOpen: 'เปิดลงคะแนนแล้ว กรรมการลงคะแนนจากหน้าจอของตนเอง',
      toastVoteDone: (a, b, c) => `วาระ 4.2 ที่ประชุมมีมติอนุมัติ เห็นชอบ ${a} ไม่เห็นชอบ ${b} งดออกเสียง ${c}`,
      rItem: 'วาระ', rItemV: '4.2 หลักสูตรวิศวกรรมศาสตรบัณฑิต (ปรับปรุง)', rCast: 'ผู้ลงคะแนน', rResult: 'มติที่ประชุม', rApproved: 'อนุมัติ', rClosed: 'ปิดลงคะแนนเวลา',
      barista: 'บาริสต้า', baker: 'เบเกอร์', cashier: 'แคชเชียร์',
      onTime: 'ตรงเวลา', late: (m) => `สาย ${m} นาที`, notIn: 'ยังไม่เช็คอิน', locating: 'กำลังตรวจตำแหน่ง…', startsAt: (t) => `เข้างาน ${t}`, dayOff: 'วันหยุด',
      inAt: (t) => `เข้า ${t}`, gps: 'GPS: อยู่ที่ร้าน',
      toastCheckin: (n, t) => `${n} เช็คอินเวลา ${t} GPS ยืนยันว่าอยู่ที่ร้านลม คาเฟ่`,
      stIn: 'เช็คอินแล้ว', stInSub: (n) => `จาก ${n} คนที่มีกะวันนี้`, stLate: 'มาสายวันนี้', stLateSub: (m) => `รวม ${m} นาที`,
      stOt: 'ทำงานล่วงเวลา', hours: 'ชั่วโมง', stOtSub: 'สัปดาห์นี้ 3 คน', stReq: 'คำขอลา', stReqSub: 'รอคุณอนุมัติ', stReqNone: 'ตอบครบแล้ว',
      personal: 'ลากิจ', vacation: 'ลาพักร้อน', fullDay: 'เต็มวัน', days: (n) => `${n} วัน`,
      approve: 'อนุมัติ', reject: 'ไม่อนุมัติ', approveFor: (n) => `อนุมัติการลาของ ${n}`, rejectFor: (n) => `ไม่อนุมัติการลาของ ${n}`,
      approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ', toastApproved: (n) => `อนุมัติการลาของ ${n} แล้ว`, toastRejected: (n) => `ไม่อนุมัติการลาของ ${n}`,
      fAll: 'ทั้งหมด', fDue: 'ค้างชำระ', fOver: 'เกินกำหนด', fPaid: 'ชำระแล้ว', fDraft: 'ฉบับร่าง', fSub: 'ส่งแล้ว', fVoid: 'ยกเลิกแล้ว',
      thInv: 'เลขที่ใบแจ้งหนี้', thCust: 'ลูกค้า', thDates: 'วันที่ออก / ครบกำหนด', thAmt: 'ยอดใบแจ้งหนี้', paidAmt: (a) => `ชำระแล้ว ${a}`, thBal: 'ยอดค้างชำระ', thAct: 'การดำเนินการ',
      issued: (d) => `ออก ${d}`, due: (d) => `ครบกำหนด ${d}`, clientId: (id) => `รหัสลูกค้า: ${id}`, noQuote: 'ไม่มีใบเสนอราคา',
      recordPay: 'รับชำระ', payFor: (i) => `บันทึกการรับชำระ ${i}`, openRc: (r) => `เปิดใบเสร็จ ${r}`,
      noInv: 'ไม่มีใบแจ้งหนี้ในรายการนี้', payLine: (i, c, b) => `${i} ${c} ยอดค้างชำระ ${b} บาท`,
      errAmount: 'กรอกจำนวนเงินมากกว่าศูนย์', errTooMuch: (b) => `จำนวนเงินมากกว่ายอดค้างชำระ ${b} บาท`, errDate: 'เลือกวันที่รับเงิน',
      toastPaidFull: (r, i) => `ออกใบเสร็จ ${r} แล้ว ${i} ชำระครบแล้ว`, toastPaidPart: (r, i, b) => `ออกใบเสร็จ ${r} แล้ว ${i} ยังค้างชำระ ${b} บาท`,
      subtotal: 'รวมเป็นเงิน', vat: 'ภาษีมูลค่าเพิ่ม 7%', total: 'ยอดรวมทั้งสิ้น',
      toastInvNew: (i, c, d) => `สร้างใบแจ้งหนี้ ${i} ให้ ${c} แล้ว ครบกำหนด ${d}`,
      thRc: 'เลขที่ใบเสร็จ', thRcInv: 'เลขที่ใบแจ้งหนี้', thRcDate: 'วันที่รับเงิน', thRcAmt: 'จำนวนเงินที่ได้รับ', thStatus: 'สถานะเอกสาร',
      transfer: 'โอนเงินผ่านธนาคาร', promptpay: 'พร้อมเพย์', cash: 'เงินสด', cheque: 'เช็ค', draft: 'ฉบับร่าง', submitted: 'ส่งแล้ว', voided: 'ยกเลิกแล้ว',
      view: 'ดู', print: 'พิมพ์', viewFor: (r) => `ดู ${r}`, printFor: (r) => `พิมพ์ ${r}`,
      toastView: (r) => `ใน DTime ใบเสร็จ ${r} จะเปิดขึ้นตรงนี้`, toastPrint: (r) => `ใน DTime ปุ่มนี้พิมพ์ใบเสร็จ ${r}`,
      noRc: 'ไม่มีใบเสร็จในรายการนี้',
      stepOf: (i, n) => `${i} จาก ${n}`,
      back: 'ย้อนกลับ', next: 'ถัดไป', auto: 'เล่นอัตโนมัติ', stop: 'หยุด', exit: 'ออก',
      hintAuto: 'เล่นอัตโนมัติ กด → เพื่อข้าม ← เพื่อย้อนกลับ Esc เพื่อหยุด',
      hintPaced: 'กด → หรือคลิก “ถัดไป” เพื่อไปทีละขั้น ← เพื่อย้อนกลับ Esc เพื่อจบ',
      hintHands: 'ลองใช้เดโมได้เลย กด → ไปหน้าจอถัดไป ← เพื่อดูหน้าจอนี้ใหม่',
      resetDone: 'กลับไปจุดเริ่มต้นแล้ว ข้อมูลตัวอย่างกลับเป็นเหมือนเดิม',
      shareWhat: (t) => `ลิงก์นี้เปิด ${t} เป็นภาษาไทย`, qrFor: (t) => `คิวอาร์โค้ดสำหรับเปิด ${t}`,
      shareCopy: 'คัดลอกลิงก์', shareCopied: 'คัดลอกแล้ว', shareCopyKey: 'กด Ctrl+C หรือ ⌘C เพื่อคัดลอก',
      printLocal: 'ลิงก์ตัวอย่าง: เปิดได้เฉพาะเครื่องนี้',
    },
  };
  const s = (k, ...a) => { const v = STR[lang()][k]; return typeof v === 'function' ? v(...a) : v; };
  const icon = (id) => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  // In-place changes (site.js): words that swap, numbers that come up, a copy icon that turns
  // into a check. Without site.js they simply change.
  /* A demo reports each "Try it" thing as it happens, whoever does it: a visitor or a tour. */
  const tried = (key) => document.dispatchEvent(new CustomEvent('uc:tried', { detail: key }));
  const M = () => window.DCMMotion || {
    swapText: (el, text) => { if (el) el.textContent = text; },
    num: (el, v) => { if (el) el.textContent = v; },
    done: () => {},
    copyIcon: () => icon('clipboard'),
  };

  /* Counts that climb to their final values, then call done. Reduced motion jumps straight there. */
  function climb(final, ms, onStep, done) {
    if (reduce) { onStep(final.slice()); done(); return () => {}; }
    const t0 = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - k, 2);
      onStep(final.map((n) => Math.round(n * e)));
      if (k < 1) raf = requestAnimationFrame(tick); else done();
    });
    return () => cancelAnimationFrame(raf);
  }

  /* ======================================================================
     A Dmeets meeting room: side panels, mic, camera, screen share, leave, timer
     ====================================================================== */
  function room(panel, toast, onOpen) {
    const side = $('[data-room-side]', panel);
    const title = $('[data-side-title]', panel);
    const openers = $$('[data-side-open]', panel);
    const bodies = $$('[data-side-panel]', panel);
    const stage = $('[data-room-stage]', panel);
    const share = $('[data-room-share]', panel);
    const mic = $('[data-room-mic]', panel);
    const cam = $('[data-room-cam]', panel);
    const timer = $('[data-room-timer]', panel);
    const first = openers.find((b) => b.getAttribute('aria-pressed') === 'true');
    const initial = first ? first.dataset.sideOpen : null;
    let open = null;

    const show = (name) => {
      open = name;
      side.hidden = !name;
      bodies.forEach((b) => { b.hidden = b.dataset.sidePanel !== name; });
      openers.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sideOpen === name)));
      if (name) title.textContent = s(name);
      if (name && onOpen) onOpen(name);
    };
    openers.forEach((b) => b.addEventListener('click', () => show(open === b.dataset.sideOpen ? null : b.dataset.sideOpen)));
    $('[data-side-close]', panel).addEventListener('click', () => {
      const was = openers.find((b) => b.dataset.sideOpen === open);
      show(null);
      if (was) was.focus({ preventScroll: true });
    });

    const flip = (btn, on, off) => {
      const now = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(now));
      toast(s(now ? on : off));
      return now;
    };
    mic.addEventListener('click', () => flip(mic, 'micOn', 'micOff'));
    cam.addEventListener('click', () => {
      const on = flip(cam, 'camOn', 'camOff');
      panel.classList.toggle('is-cam-off', !on);
    });
    if (share) share.addEventListener('click', () => stage.classList.toggle('is-sharing', flip(share, 'shareOn', 'shareOff')));
    $('[data-room-leave]', panel).addEventListener('click', () => toast(s('toastLeave')));

    // The meeting clock runs while its screen is showing.
    const [m0, s0] = timer.textContent.split(':').map(Number);
    let secs = m0 * 60 + s0;
    setInterval(() => {
      if (panel.hidden || document.hidden) return;
      secs += 1;
      timer.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
    }, 1000);

    const reset = () => {
      show(initial);
      [mic, cam].forEach((b) => b.setAttribute('aria-pressed', 'true'));
      panel.classList.remove('is-cam-off');
      if (share) { share.setAttribute('aria-pressed', 'true'); stage.classList.add('is-sharing'); }
    };
    show(initial);
    document.addEventListener('langchange', () => { if (open) title.textContent = s(open); });
    return { show, reset, minutes: () => Math.floor(secs / 60), current: () => open };
  }

  /* ======================================================================
     1. Teaching a class
     ====================================================================== */
  function initClass(box) {
    const api = window.DCMDemos;
    const view = $('.shots__view--app', box);
    const toast = api.toaster(view);
    const list = $('[data-class-list]', box);
    const panel = $('#ucc-p2', box);
    const slide = $('[data-slide]', panel);
    const COURSE = { en: 'BUS101 Principles of Management', th: 'BUS101 หลักการจัดการ' };
    const STUDENTS = 118;

    /* My classes */
    const MEETS = [
      { id: 'w6', n: { en: 'Week 6: Motivation', th: 'สัปดาห์ที่ 6: แรงจูงใจ' }, day: T, time: '09:00 – 12:00', auth: true, rec: true, live: true },
      { id: 'oh', n: { en: 'Office hours', th: 'ชั่วโมงให้คำปรึกษา' }, day: add(T, 1), time: '13:00 – 14:00', auth: true, wait: true },
      { id: 'w7', n: { en: 'Week 7: Leadership', th: 'สัปดาห์ที่ 7: ภาวะผู้นำ' }, day: add(T, 7), time: '09:00 – 12:00', auth: true, rec: true },
    ];
    const renderList = () => {
      list.innerHTML = MEETS.map((m) => {
        const name = `${L(COURSE).split(' ')[0]} ${L(m.n)}`;
        const tags = [
          m.auth && `<span class="dm-tag">${icon('key')}${s('tagAuth')}</span>`,
          m.rec && `<span class="dm-tag">${icon('video')}${s('tagRec')}</span>`,
          m.wait && `<span class="dm-tag">${icon('door')}${s('tagWait')}</span>`,
        ].filter(Boolean).join('');
        return `<li class="dm-meet" data-id="${m.id}">
          <span class="dm-date" aria-hidden="true"><small>${fmt(m.day, { month: 'short' })}</small><b>${m.day.getUTCDate()}</b></span>
          <div class="dm-meet__body"><b>${esc(name)}</b><span class="dm-meet__meta">${fmt(m.day, { weekday: 'long', day: 'numeric', month: 'long' })}, ${m.time}</span><span class="dm-ready">${s('ready')}</span><div class="dm-tags">${tags}</div></div>
          <div class="dm-meet__act"><button class="dm-btn dm-btn--line dm-btn--sm" type="button" data-meet="copy" aria-label="${esc(s('copyFor', name))}">${M().copyIcon()}${s('copyLink')}</button><button class="dm-btn dm-btn--primary dm-btn--sm" type="button" data-meet="start" aria-label="${esc(s('startFor', name))}">${s('start')}</button></div>
        </li>`;
      }).join('');
    };
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-meet]');
      if (!b) return;
      const m = MEETS.find((x) => x.id === b.closest('li').dataset.id);
      if (b.dataset.meet === 'copy') { M().done(b); toast(s('toastLink')); return; }
      if (!m.live) { toast(s('toastNotYet', fmt(m.day, { weekday: 'long', day: 'numeric', month: 'long' }))); return; }
      $('#ucc-t2').click();
      toast(s('toastStarted'));
      tried('class-start');
    });

    /* In class: chat, poll, participants */
    const chatBadge = $('[data-chat-badge]', panel);
    const chatList = $('[data-chat-list]', panel);
    const rm = room(panel, toast, (name) => {
      if (name === 'chat') { chatBadge.hidden = true; requestAnimationFrame(() => { chatList.scrollTop = chatList.scrollHeight; }); }
    });
    const chatForm = $('[data-chat-form]', panel);
    const chatInput = $('[data-chat-input]', panel);
    const CHAT0 = [
      { who: { en: 'Ploy W.', th: 'พลอย ว.' }, ini: 'PW', av: 'c', t: '09:05', m: { en: "Will this week's slides be on the course page?", th: 'สไลด์สัปดาห์นี้จะขึ้นในหน้ารายวิชาไหมคะ' } },
      { who: { en: 'Natee R.', th: 'นที ร.' }, ini: 'NR', av: 'b', t: '09:08', m: { en: 'Is this the same model as in chapter 4?', th: 'โมเดลนี้เหมือนในบทที่ 4 ไหมครับ' } },
      { who: { en: 'Fah S.', th: 'ฟ้า ส.' }, ini: 'FS', av: 'd', t: '09:11', m: { en: 'My internet dropped for a few minutes. Can I watch the recording later?', th: 'เน็ตหลุดไปไม่กี่นาที ขอดูวิดีโอบันทึกย้อนหลังได้ไหมคะ' } },
    ];
    let chat = CHAT0.slice();
    const renderChat = () => {
      chatList.innerHTML = chat.map((c) => `<li class="mr-msg${c.mine ? ' is-mine' : ''}">${c.mine ? '' : `<i class="avatar avatar--${c.av}" aria-hidden="true">${c.ini}</i>`}<div><p class="mr-msg__who"><b>${esc(c.mine ? s('you') : L(c.who))}</b><span>${c.t}</span></p><p class="mr-msg__text">${esc(L(c.m))}</p></div></li>`).join('');
      chatList.scrollTop = chatList.scrollHeight;
    };
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) { chatInput.focus(); return; }
      chat.push({ mine: true, t: hm(9 * 60 + rm.minutes()), m: text });
      chatInput.value = '';
      renderChat();
    });

    const OPTS = [
      { en: 'Physiological needs', th: 'ความต้องการทางกายภาพ' },
      { en: 'Safety', th: 'ความปลอดภัย' },
      { en: 'Esteem', th: 'การได้รับการยกย่อง' },
      { en: 'Love and belonging', th: 'ความรักและการเป็นส่วนหนึ่ง' },
    ];
    const FINAL = [74, 20, 6, 4];
    const poll = { state: 'draft', n: [0, 0, 0, 0], stop: () => {} };
    const pollState = $('[data-poll-state]', panel);
    const pollOpts = $('[data-poll-opts]', panel);
    const pollGo = $('[data-poll-go]', panel);
    const renderPoll = () => {
      const total = poll.n.reduce((a, b) => a + b, 0);
      pollState.dataset.state = poll.state;
      pollState.textContent = poll.state === 'draft' ? s('pollDraft') : s(poll.state === 'live' ? 'pollLive' : 'pollEnded', total, STUDENTS);
      pollOpts.innerHTML = OPTS.map((o, i) => {
        const pct = total ? Math.round((poll.n[i] / total) * 100) : 0;
        const right = poll.state === 'ended' && i === 0;
        return `<li class="mr-opt${right ? ' is-right' : ''}"><span class="mr-opt__t">${right ? icon('check') : ''}${esc(L(o))}</span>${poll.state === 'draft' ? '' : `<span class="mr-opt__n">${pct}%</span><i class="mr-opt__bar" style="--p:${pct}%"></i>`}</li>`;
      }).join('');
      pollGo.textContent = s(poll.state === 'draft' ? 'pollSend' : poll.state === 'live' ? 'pollEnd' : 'again');
      slide.classList.toggle('is-revealed', poll.state === 'ended');
    };
    const endPoll = () => {
      poll.stop();
      poll.n = FINAL.slice();
      poll.state = 'ended';
      renderPoll();
      const total = FINAL.reduce((a, b) => a + b, 0);
      toast(s('toastPollEnded', Math.round((FINAL[0] / total) * 100), L(OPTS[0]).toLowerCase()));
      tried('class-answer');
    };
    pollGo.addEventListener('click', () => {
      if (poll.state === 'draft') {
        poll.state = 'live';
        renderPoll();
        toast(s('toastPollSent', STUDENTS));
        tried('class-poll');
        poll.stop = climb(FINAL, 2600, (n) => { poll.n = n; renderPoll(); }, () => {});
      } else if (poll.state === 'live') {
        endPoll();
      } else {
        poll.stop();
        poll.state = 'draft';
        poll.n = [0, 0, 0, 0];
        renderPoll();
      }
    });

    const HANDS = [
      { n: { en: 'Krit T.', th: 'กฤต ท.' }, ini: 'KT', av: 'b', t: '09:09' },
      { n: { en: 'Mint J.', th: 'มิ้นต์ จ.' }, ini: 'MJ', av: '', t: '09:11' },
    ];
    const CLASS = [
      { n: { en: 'Dr. Kanya P.', th: 'ผศ.ดร.กัญญา พ.' }, ini: 'KP', av: '', you: true },
      { n: { en: 'Krit T.', th: 'กฤต ท.' }, ini: 'KT', av: 'b' },
      { n: { en: 'Ploy W.', th: 'พลอย ว.' }, ini: 'PW', av: 'c' },
      { n: { en: 'Fah S.', th: 'ฟ้า ส.' }, ini: 'FS', av: 'd' },
      { n: { en: 'Mint J.', th: 'มิ้นต์ จ.' }, ini: 'MJ', av: '' },
      { n: { en: 'Natee R.', th: 'นที ร.' }, ini: 'NR', av: 'b' },
    ];
    const person = (p, extra) => `<li><i class="avatar${p.av ? ` avatar--${p.av}` : ''}" aria-hidden="true">${p.ini}</i><span class="mr-people__n"><b>${esc(L(p.n))}</b>${extra || ''}</span></li>`;
    const renderPeople = () => {
      $('[data-people-hands]', panel).innerHTML = HANDS.map((h) => person(h, `<small>${icon('hand')}${s('handAt', h.t)}</small>`)).join('');
      $('[data-people-list]', panel).innerHTML = CLASS.map((p) => person(p, p.you ? `<small>${s('hostYou')}</small>` : '')).join('')
        + `<li class="mr-people__more">${s('andMore', STUDENTS - CLASS.length)}</li>`;
    };

    const renderAll = () => { renderList(); renderChat(); renderPoll(); renderPeople(); };
    renderAll();
    document.addEventListener('langchange', renderAll);

    return {
      'ucc-p1': renderList,
      'ucc-p2': () => {
        rm.reset();
        chat = CHAT0.slice();
        chatBadge.hidden = false;
        chatInput.value = '';
        poll.stop();
        poll.state = 'draft';
        poll.n = [0, 0, 0, 0];
        renderAll();
      },
    };
  }

  /* ======================================================================
     2. University council: waiting room and vote
     ====================================================================== */
  const MEMBER = { en: 'Council member', th: 'กรรมการสภามหาวิทยาลัย' };
  const COUNCIL = [
    { ini: 'AS', av: '', n: { en: 'Dr. Arunee S.', th: 'ดร.อรุณี ส.' }, role: { en: 'Council secretary (you)', th: 'เลขานุการสภามหาวิทยาลัย (คุณ)' }, you: true },
    { ini: 'SW', av: 'b', n: { en: 'Prof. Dr. Somsak W.', th: 'ศ.ดร.สมศักดิ์ ว.' }, role: { en: 'Council chair', th: 'นายกสภามหาวิทยาลัย' }, talk: true },
    { ini: 'PK', av: 'c', n: { en: 'Assoc. Prof. Dr. Pranee K.', th: 'รศ.ดร.ปราณี ก.' }, role: { en: 'University president', th: 'อธิการบดี' } },
    { ini: 'WT', av: 'd', n: { en: 'Prof. Dr. Wichai T.', th: 'ศ.ดร.วิชัย ต.' } },
    { ini: 'NS', av: '', n: { en: 'Dr. Nattapong S.', th: 'ดร.ณัฐพงศ์ ส.' } },
    { ini: 'MC', av: 'b', n: { en: 'Assoc. Prof. Malee C.', th: 'รศ.มาลี จ.' } },
    { ini: 'PS', av: 'c', n: { en: 'Mr. Prasert S.', th: 'นายประเสริฐ ส.' } },
    { ini: 'SL', av: 'd', n: { en: 'Ms. Siriporn L.', th: 'นางสาวศิริพร ล.' } },
    { ini: 'KM', av: '', n: { en: 'Asst. Prof. Dr. Kittipong M.', th: 'ผศ.ดร.กิตติพงษ์ ม.' } },
    { ini: 'CP', av: 'b', n: { en: 'Dr. Chalida P.', th: 'ดร.ชลิดา พ.' } },
    { ini: 'AB', av: 'c', n: { en: 'Mr. Anan B.', th: 'นายอนันต์ บ.' } },
    { ini: 'RJ', av: 'd', n: { en: 'Prof. Dr. Rattana J.', th: 'ศ.ดร.รัตนา จ.' } },
    { ini: 'SR', av: '', n: { en: 'Dr. Sompong R.', th: 'ดร.สมพงษ์ ร.' } },
    { ini: 'PW', av: 'b', n: { en: 'Ms. Pimchanok W.', th: 'นางสาวพิมพ์ชนก ว.' } },
    { ini: 'TN', av: 'c', n: { en: 'Assoc. Prof. Dr. Thanakorn N.', th: 'รศ.ดร.ธนากร น.' } },
    { ini: 'SD', av: 'd', n: { en: 'Mr. Surachai D.', th: 'นายสุรชัย ด.' } },
  ];
  const WAITING = [
    { av: 'd', ini: 'TR', n: { en: 'Mr. Thawatchai R.', th: 'นายธวัชชัย ร.' }, m: 4 },
    { av: 'd', ini: 'WP', n: { en: 'Dr. Wilai P.', th: 'ดร.วิไล ป.' }, m: 3 },
    { av: 'd', ini: 'CN', n: { en: 'Prof. Dr. Chaiwat N.', th: 'ศ.ดร.ชัยวัฒน์ น.' }, m: 2 },
    { av: 'd', ini: 'KT', n: { en: 'Ms. Kanokwan T.', th: 'นางสาวกนกวรรณ ท.' }, m: 1 },
  ];
  /* Each person keeps one avatar tone (p.av) wherever they appear: waiting, in the list, on a tile */
  const av = (p) => `avatar${p.av ? ` avatar--${p.av}` : ''}`;
  const tile = (p) => `<li class="${p.you ? 'is-you' : p.talk ? 'is-talk' : ''}"><i class="${av(p)}" aria-hidden="true">${p.ini}</i><span>${esc(L(p.n))}${p.you ? ` (${s('you').toLowerCase()})` : ''}</span></li>`;

  function initLobby(box, toast) {
    const panel = $('#ucu-p1', box);
    const phone = matchMedia('(max-width: 700px)');
    const rm = room(panel, toast);
    const waitList = $('[data-lobby-wait]', panel);
    const inList = $('[data-lobby-in]', panel);
    const allBtn = $('[data-lobby-all]', panel);
    let inRoom, waiting, fresh;

    const render = () => {
      M().num($('[data-lobby-wait-n]', panel), waiting.length);
      M().num($('[data-lobby-in-n]', panel), inRoom.length);
      M().num($('[data-room-count]', panel), inRoom.length);
      const badge = $('[data-wait-badge]', panel);
      M().num(badge, waiting.length);
      badge.hidden = !waiting.length;
      allBtn.hidden = !waiting.length;
      waitList.innerHTML = waiting.length
        ? waiting.map((p) => `<li data-id="${esc(p.n.en)}"><i class="${av(p)}" aria-hidden="true">${p.ini}</i><span class="mr-people__n"><b>${esc(L(p.n))}</b><small>${s('waitingFor', p.m)}</small></span><button class="dm-btn dm-btn--primary dm-btn--sm" type="button" data-admit aria-label="${esc(s('admitFor', L(p.n)))}">${s('admit')}</button></li>`).join('')
        : `<li class="mr-people__more">${s('noneWaiting')}</li>`;
      inList.innerHTML = inRoom.map((p) => `<li${fresh.has(p) ? ' class="is-new"' : ''}><i class="${av(p)}" aria-hidden="true">${p.ini}</i><span class="mr-people__n"><b>${esc(L(p.n))}</b><small>${esc(L(p.role || MEMBER))}</small></span></li>`).join('');
      const shown = inRoom.slice(0, phone.matches ? 5 : 11);
      $('[data-lobby-tiles]', panel).innerHTML = shown.map(tile).join('') + (inRoom.length > shown.length ? `<li class="mr-tiles__more"><b>+${inRoom.length - shown.length}</b></li>` : '');
      fresh = new Set();
    };
    const admit = (people) => {
      people.forEach((p) => { waiting.splice(waiting.indexOf(p), 1); inRoom.push(p); fresh.add(p); });
      render();
      if (people.length === 1) toast(s('toastAdmitted', L(people[0].n)));
      else toast(s('toastAdmittedAll', people.length, inRoom.length));
      if (!waiting.length) tried('council-admit');
      if (people.length === 1) {
        const next = $('[data-admit]', waitList) || allBtn;
        if (!next.hidden) next.focus({ preventScroll: true });
      }
    };
    waitList.addEventListener('click', (e) => {
      const b = e.target.closest('[data-admit]');
      if (!b) return;
      const p = waiting.find((x) => x.n.en === b.closest('li').dataset.id);
      if (p) admit([p]);
    });
    allBtn.addEventListener('click', () => { if (waiting.length) admit(waiting.slice()); });

    const reset = () => { rm.reset(); inRoom = COUNCIL.slice(); waiting = WAITING.slice(); fresh = new Set(); render(); };
    reset();
    document.addEventListener('langchange', render);
    phone.addEventListener('change', render);
    return reset;
  }

  function initVote(box, toast) {
    const panel = $('#ucu-p2', box);
    const rm = room(panel, toast);
    const OPTS = ['vFor', 'vAgainst', 'vAbstain'];
    const FINAL = [17, 1, 2];
    const MEMBERS = 20;
    const v = { state: 'draft', n: [0, 0, 0], stop: () => {}, closed: '' };
    const st = $('[data-vote-state]', panel);
    const opts = $('[data-vote-opts]', panel);
    const go = $('[data-vote-go]', panel);
    const report = $('[data-vote-report]', panel);
    const stamp = $('[data-vote-stamp]', panel);
    // Once the vote is closed the report is the payoff, so it gets the panel: the three result
    // rows fold into one line with a split bar, and "Vote again" moves up into the panel's header
    // as a small text button. The report then sits whole above the panel's bottom fade.
    const again = $('[data-vote-again]', panel);
    const againT = $('[data-vote-again-t]', panel);

    let drawn = ''; // the state and language the option rows were drawn for
    const render = () => {
      const total = v.n.reduce((a, b) => a + b, 0);
      st.dataset.state = v.state;
      st.parentElement.dataset.state = v.state; // site.css: a narrow panel drops the question once closed
      st.textContent = v.state === 'draft' ? s('voteDraft') : s(v.state === 'live' ? 'voteLive' : 'voteEnded', total, MEMBERS);
      if (v.state === 'ended') st.title = s('voteCast', total, MEMBERS); else st.removeAttribute('title');
      const pctOf = (i) => (total ? Math.round((v.n[i] / total) * 100) : 0);
      if (drawn !== `${v.state}|${lang()}`) {
        drawn = `${v.state}|${lang()}`;
        opts.innerHTML = v.state === 'ended'
          ? `<li class="mr-sum"><span class="mr-sum__bar" aria-hidden="true">${OPTS.map((k, i) => `<i class="mr-sum__${k}" style="--p:${pctOf(i)}%"></i>`).join('')}</span><span class="mr-sum__t">${OPTS.map((k, i) => `<span class="mr-sum__${k}"><span class="nowrap">${s(k)} <b class="num">${v.n[i]}</b></span></span>`).join(' ')}</span></li>`
          : OPTS.map((k, i) => `<li class="mr-opt mr-opt--${k}"><span class="mr-opt__t">${s(k)}</span>${v.state === 'draft' ? '' : `<span class="mr-opt__n num">${v.n[i]}</span><i class="mr-opt__bar" style="--p:${pctOf(i)}%"></i>`}</li>`).join('');
      } else if (v.state === 'live') {
        // While the votes come in, the rows stay and each count comes up as it changes.
        $$('.mr-opt', opts).forEach((li, i) => {
          M().num($('.mr-opt__n', li), v.n[i]);
          $('.mr-opt__bar', li).style.setProperty('--p', `${pctOf(i)}%`);
        });
      }
      // Focus stays with the control that replaces the one just pressed.
      const had = document.activeElement === go ? go : document.activeElement === again ? again : null;
      go.hidden = v.state === 'ended';
      go.textContent = s(v.state === 'draft' ? 'voteOpen' : 'voteClose');
      if (again) { again.hidden = v.state !== 'ended'; againT.textContent = s('voteAgain'); }
      if (had && had.hidden) (had === go ? again : go)?.focus({ preventScroll: true });
      report.hidden = v.state !== 'ended';
      stamp.hidden = v.state !== 'ended';
      if (v.state === 'ended') {
        const row = (k, val) => `<div><dt>${k}</dt><dd>${val}</dd></div>`;
        const pct = (n) => Math.round((n / MEMBERS) * 100);
        $('[data-vote-report-body]', panel).innerHTML = [
          row(s('rItem'), esc(s('rItemV'))),
          row(s('rCast'), `${total} / ${MEMBERS}`),
          ...OPTS.map((k, i) => row(s(k), `${v.n[i]} (${pct(v.n[i])}%)`)),
          row(s('rResult'), `<b>${s('rApproved')}</b>`),
          row(s('rClosed'), v.closed),
        ].join('');
      }
    };
    go.addEventListener('click', () => {
      if (v.state === 'draft') {
        v.state = 'live';
        render();
        toast(s('toastVoteOpen'));
        tried('council-open');
        v.stop = climb(FINAL, 2800, (n) => { v.n = n; render(); }, () => {});
      } else if (v.state === 'live') {
        v.stop();
        v.n = FINAL.slice();
        v.state = 'ended';
        v.closed = hm(13 * 60 + 30 + rm.minutes());
        render();
        toast(s('toastVoteDone', ...FINAL));
        tried('council-close');
      } else {
        v.stop();
        v.state = 'draft';
        v.n = [0, 0, 0];
        render();
      }
    });
    if (again) again.addEventListener('click', () => { v.stop(); v.state = 'draft'; v.n = [0, 0, 0]; render(); });

    const reset = () => { rm.reset(); v.stop(); v.state = 'draft'; v.n = [0, 0, 0]; render(); };
    reset();
    document.addEventListener('langchange', render);
    return reset;
  }

  function initCouncil(box) {
    const toast = window.DCMDemos.toaster($('.shots__view--app', box));
    return { 'ucu-p1': initLobby(box, toast), 'ucu-p2': initVote(box, toast) };
  }

  /* ======================================================================
     3. A café on DTime: shifts, time off, invoices and receipts
     ====================================================================== */
  function initCafe(box) {
    const api = window.DCMDemos;
    const view = $('.shots__view--app', box);
    const main = $('.dt__main', box);
    const toast = api.toaster(view);
    const tabs = $$('[role="tab"]', box);

    /* Sidebar moves between the tabs */
    const navs = $$('.dt__nav[data-goto]', box);
    const syncNav = () => {
      const on = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
      navs.forEach((n) => { if (on && n.dataset.goto === on.id) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
    };
    navs.forEach((b) => b.addEventListener('click', () => {
      const t = document.getElementById(b.dataset.goto);
      if (t && t.getAttribute('aria-selected') !== 'true') t.click();
    }));
    box.addEventListener('tabchange', () => { syncNav(); main.scrollTop = 0; });
    syncNav();

    /* ---------- Today: who's on shift ---------- */
    const STAFF0 = () => [
      { id: 'ploy', ini: 'PW', av: 'c', n: { en: 'Ploy W.', th: 'พลอย ว.' }, role: 'barista', shift: [390, 870], inAt: 384 },
      { id: 'tong', ini: 'TK', av: 'b', n: { en: 'Tong K.', th: 'ต้อง ก.' }, role: 'barista', shift: [390, 870], inAt: 401 },
      { id: 'ben', ini: 'BP', av: 'd', n: { en: 'Ben P.', th: 'เบน พ.' }, role: 'baker', shift: [300, 780], inAt: 292 },
      { id: 'nok', ini: 'NS', av: '', n: { en: 'Nok S.', th: 'นก ส.' }, role: 'cashier', shift: [480, 960], inAt: null },
      { id: 'joy', ini: 'JR', av: 'c', n: { en: 'Joy R.', th: 'จอย ร.' }, role: 'barista', shift: [720, 1200], later: true },
      { id: 'mint', ini: 'MT', av: 'b', n: { en: 'Mint T.', th: 'มิ้นท์ ต.' }, role: 'baker', off: true },
    ];
    const nextSat = add(T, ((6 - T.getUTCDay() + 7) % 7) || 7);
    const REQS0 = () => [
      { id: 'r1', ini: 'TK', av: 'b', n: { en: 'Tong K.', th: 'ต้อง ก.' }, type: 'personal', from: nextSat, to: nextSat, status: 'pending' },
      { id: 'r2', ini: 'JR', av: 'c', n: { en: 'Joy R.', th: 'จอย ร.' }, type: 'vacation', from: add(T, 14), to: add(T, 16), status: 'pending' },
    ];
    let staff = STAFF0();
    let reqs = REQS0();
    let decided = null;
    let locating = false;
    const staffEl = $('[data-cafe-staff]', box);
    const reqsEl = $('[data-cafe-reqs]', box);
    const statsEl = $('[data-cafe-stats]', box);

    const lateBy = (p) => (p.inAt != null ? Math.max(0, p.inAt - p.shift[0]) : 0);
    const renderStaff = () => {
      staffEl.innerHTML = staff.map((p) => {
        let chip;
        let time = '';
        if (p.off) chip = `<span class="dt-status dt-status--cancelled">${s('dayOff')}</span>`;
        else if (p.later) chip = `<span class="dt-status dt-status--cancelled">${s('startsAt', hm(p.shift[0]))}</span>`;
        else if (p.inAt == null) chip = locating && p.id === 'nok'
          ? `<span class="dt-status dt-status--locating"><i class="dt-spin" aria-hidden="true"></i>${s('locating')}</span>`
          : `<span class="dt-status dt-status--cancelled">${s('notIn')}</span>`;
        else {
          const late = lateBy(p);
          chip = late ? `<span class="dt-status dt-status--pending">${s('late', late)}</span>` : `<span class="dt-status dt-status--approved">${s('onTime')}</span>`;
          time = `<span class="uc-staff__in">${s('inAt', hm(p.inAt))}<small>${icon('pin')}${s('gps')}</small></span>`;
        }
        const shift = p.off ? '' : `, ${hm(p.shift[0])}–${hm(p.shift[1])}`;
        return `<li class="uc-staff__row${p.fresh ? ' is-new' : ''}" data-staff="${p.id}"><i class="avatar${p.av ? ` avatar--${p.av}` : ''}" aria-hidden="true">${p.ini}</i><span class="uc-staff__who"><b>${esc(L(p.n))}</b><span>${s(p.role)}${shift}</span></span>${time}${chip}</li>`;
      }).join('');
      staff.forEach((p) => { p.fresh = false; });
    };
    const renderStats = () => {
      const due = staff.filter((p) => !p.off);
      const inn = due.filter((p) => p.inAt != null);
      const lateMin = inn.reduce((a, p) => a + lateBy(p), 0);
      const lateN = inn.filter((p) => lateBy(p) > 0).length;
      const pend = reqs.filter((r) => r.status === 'pending').length;
      const stat = (key, ico, label, n, unit, sub) => `<div class="dt-stat" data-stat="${key}"><span class="dt-ico${ico[1] ? ` dt-ico--${ico[1]}` : ''}">${icon(ico[0])}</span><div><span class="dt-muted">${label}</span><p class="dt-stat__n"><b>${n}</b>${unit ? ` ${unit}` : ''}</p><span class="dt-muted">${sub}</span></div></div>`;
      statsEl.innerHTML = [
        stat('in', ['pin'], s('stIn'), inn.length, '', s('stInSub', due.length)),
        stat('late', ['clock', 'amber'], s('stLate'), lateN, '', s('stLateSub', lateMin)),
        stat('ot', ['chart'], s('stOt'), '6.5', s('hours'), s('stOtSub')),
        stat('req', ['bell', pend ? 'amber' : ''], s('stReq'), pend, '', s(pend ? 'stReqSub' : 'stReqNone')),
      ].join('');
    };
    const renderReqs = () => {
      reqsEl.innerHTML = reqs.map((r) => {
        const name = L(r.n);
        const len = Math.round((r.to - r.from) / DAY) + 1;
        const when = r.from.getTime() === r.to.getTime()
          ? fmt(r.from, { weekday: 'short', day: 'numeric', month: 'short' })
          : `${fmt(r.from, { day: 'numeric', month: 'short' })} – ${fmt(r.to, { day: 'numeric', month: 'short' })}`;
        const right = r.status === 'pending'
          ? `<div class="dt-req__act"><button class="dt-btn dt-btn--sm dt-btn--quiet" type="button" data-req="no" aria-label="${esc(s('rejectFor', name))}">${s('reject')}</button><button class="dt-btn dt-btn--sm dt-btn--primary" type="button" data-req="ok" aria-label="${esc(s('approveFor', name))}">${icon('check')}${s('approve')}</button></div>`
          : `<span class="dt-status dt-status--${r.status}">${s(r.status)}</span>`;
        return `<li class="dt-req${r.id === decided ? ' is-done' : ''}" data-id="${r.id}"><i class="avatar avatar--${r.av}" aria-hidden="true">${r.ini}</i><div class="dt-req__who"><b>${esc(name)}</b><span>${s(r.type)}, ${when} (${len > 1 ? s('days', len) : s('fullDay')})</span></div>${right}</li>`;
      }).join('');
      decided = null;
    };
    reqsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-req]');
      if (!b) return;
      const r = reqs.find((x) => x.id === b.closest('li').dataset.id);
      r.status = b.dataset.req === 'ok' ? 'approved' : 'rejected';
      decided = r.id;
      renderReqs();
      renderStats();
      toast(s(r.status === 'approved' ? 'toastApproved' : 'toastRejected', L(r.n)));
      if (r.status === 'approved') tried('cafe-approve');
      const next = $('[data-req="ok"]', reqsEl);
      if (next && document.activeElement === document.body) next.focus({ preventScroll: true });
    });

    /* Nok checks in by phone a moment after the screen is first seen. */
    let checkTimer = 0;
    const checkIn = () => {
      clearTimeout(checkTimer);
      const nok = staff.find((p) => p.id === 'nok');
      if (nok.inAt != null) return;
      checkTimer = setTimeout(() => {
        locating = true;
        renderStaff();
        checkTimer = setTimeout(() => {
          locating = false;
          nok.inAt = 476;
          nok.fresh = true;
          renderStaff();
          renderStats();
          toast(s('toastCheckin', L(nok.n), hm(nok.inAt)));
        }, reduce ? 300 : 1300);
      }, 2500);
    };
    let seenToday = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting && !seenToday && !$('#ucf-p1', box).hidden) { seenToday = true; checkIn(); }
      }, { threshold: 0.5 }).observe(staffEl);
    } else {
      checkIn();
    }

    /* ---------- Invoices and receipts ---------- */
    const CUST = [
      { id: 'C-011', n: { en: 'Faculty of Engineering', th: 'คณะวิศวกรรมศาสตร์' } },
      { id: 'C-007', n: { en: 'Sathorn Co-working Space', th: 'สาธร โคเวิร์กกิ้ง สเปซ' } },
      { id: 'C-003', n: { en: 'Riverside Boutique Hotel', th: 'ริเวอร์ไซด์ บูทีค โฮเทล' } },
    ];
    const cust = (id) => CUST.find((c) => c.id === id);
    const lastMonth = add(T, -T.getUTCDate());
    const monthBefore = add(lastMonth, -lastMonth.getUTCDate());
    const inv = (n) => `INV-${BE}-${String(n).padStart(4, '0')}`;
    const rc = (n) => `RC-${BE}-${String(n).padStart(4, '0')}`;
    const INVS0 = () => [
      { no: 118, c: 'C-011', item: { en: 'Coffee break catering, 60 guests', th: 'อาหารว่างและกาแฟ 60 ที่' }, issued: add(T, -4), due: add(T, 11), total: 18500, paid: 0, rcs: [] },
      { no: 117, c: 'C-007', item: () => ({ en: `Office coffee service, ${new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long' }).format(lastMonth)}`, th: `บริการกาแฟสำนักงาน เดือน${new Intl.DateTimeFormat('th-TH', { timeZone: 'UTC', month: 'long' }).format(lastMonth)}` }), issued: add(T, -7), due: add(T, 8), total: 14980, paid: 0, rcs: [] },
      { no: 112, c: 'C-003', item: { en: 'Wholesale coffee beans, 12 kg', th: 'เมล็ดกาแฟคั่ว ขายส่ง 12 กก.' }, issued: add(T, -35), due: add(T, -5), total: 9630, paid: 0, rcs: [] },
      { no: 109, c: 'C-007', item: () => ({ en: `Office coffee service, ${new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long' }).format(monthBefore)}`, th: `บริการกาแฟสำนักงาน เดือน${new Intl.DateTimeFormat('th-TH', { timeZone: 'UTC', month: 'long' }).format(monthBefore)}` }), issued: add(T, -38), due: add(T, -23), total: 17200, paid: 17200, rcs: [41] },
      { no: 105, c: 'C-003', item: { en: 'Wholesale coffee beans, 14 kg', th: 'เมล็ดกาแฟคั่ว ขายส่ง 14 กก.' }, issued: add(T, -52), due: add(T, -22), total: 11235, paid: 11235, rcs: [40] },
    ];
    const RCS0 = () => [
      { no: 41, inv: 109, c: 'C-007', date: add(T, -24), method: 'transfer', amount: 17200, status: 'submitted' },
      { no: 40, inv: 105, c: 'C-003', date: add(T, -27), method: 'cheque', amount: 11235, status: 'submitted' },
      { no: 39, inv: 105, c: 'C-003', date: add(T, -27), method: 'cheque', amount: 11253, status: 'voided' },
    ];
    let invs = INVS0();
    let rcs = RCS0();
    let invFilter = 'all';
    let rcFilter = 'all';
    let freshInv = null;
    let freshRc = null;
    const bal = (x) => round2(x.total - x.paid);
    const invStatus = (x) => (bal(x) <= 0 ? 'paid' : x.due < T ? 'overdue' : 'due');
    const INV_F = { all: () => true, due: (x) => bal(x) > 0, overdue: (x) => invStatus(x) === 'overdue', paid: (x) => invStatus(x) === 'paid' };
    const RC_F = { all: () => true, draft: (x) => x.status === 'draft', submitted: (x) => x.status === 'submitted', voided: (x) => x.status === 'voided' };
    const itemOf = (x) => L(typeof x.item === 'function' ? x.item() : x.item);

    const invFilters = $('[data-inv-filters]', box);
    const invTable = $('[data-inv-table]', box);
    const rcFilters = $('[data-rc-filters]', box);
    const rcTable = $('[data-rc-table]', box);
    const filterBar = (el, map, cur, labels, key, rows) => {
      el.innerHTML = Object.keys(map).map((k) => `<button class="uc-filter__b" type="button" aria-pressed="${k === cur}" data-${key}="${k}">${s(labels[k])}<span>${rows.filter(map[k]).length}</span></button>`).join('');
    };

    const renderInv = () => {
      filterBar(invFilters, INV_F, invFilter, { all: 'fAll', due: 'fDue', overdue: 'fOver', paid: 'fPaid' }, 'inv-filter', invs);
      const rows = invs.filter(INV_F[invFilter]);
      if (!rows.length) { invTable.innerHTML = `<p class="dt-empty">${s('noInv')}</p>`; return; }
      invTable.innerHTML = `<table class="uc-tbl uc-tbl--inv"><thead><tr><th scope="col">${s('thInv')}</th><th scope="col">${s('thCust')}</th><th scope="col">${s('thDates')}</th><th scope="col" class="is-num">${s('thAmt')}</th><th scope="col" class="is-num">${s('thBal')}</th><th scope="col"><span class="visually-hidden">${s('thAct')}</span></th></tr></thead><tbody>${
        rows.map((x) => {
          const st = invStatus(x);
          const c = cust(x.c);
          const links = x.rcs.map((n) => `<button class="uc-link" type="button" data-open-rc="${n}" aria-label="${esc(s('openRc', rc(n)))}">${rc(n)}</button>`).join('');
          const act = st === 'paid' ? '' : `<button class="dt-btn dt-btn--sm dt-btn--line" type="button" data-pay="${x.no}" aria-label="${esc(s('payFor', inv(x.no)))}">${s('recordPay')}</button>`;
          return `<tr data-no="${x.no}"${x.no === freshInv ? ' class="is-new"' : ''}>
            <td><span class="uc-doc">${icon('file')}<span><b>${inv(x.no)}</b><small>${esc(itemOf(x))}</small></span></span></td>
            <td><b class="uc-cust">${esc(L(c.n))}</b><small>${s('clientId', c.id)}</small></td>
            <td class="uc-dates"><span>${s('issued', dmy(x.issued))}</span><span${st === 'overdue' ? ' class="is-over"' : ''}>${s('due', dmy(x.due))}</span></td>
            <td class="is-num uc-amt"><b>${money(x.total)}</b><small>${s('paidAmt', x.paid ? money(x.paid) : '—')}</small>${links}</td>
            <td class="is-num uc-bal${st === 'overdue' ? ' is-over' : ''}"><b>${money(bal(x))}</b><span class="dt-status dt-status--${st === 'paid' ? 'approved' : st === 'overdue' ? 'rejected' : 'pending'}">${s(st === 'paid' ? 'fPaid' : st === 'overdue' ? 'fOver' : 'fDue')}</span></td>
            <td>${act}</td>
          </tr>`;
        }).join('')
      }</tbody></table>`;
      freshInv = null;
    };

    const renderRc = () => {
      filterBar(rcFilters, RC_F, rcFilter, { all: 'fAll', draft: 'fDraft', submitted: 'fSub', voided: 'fVoid' }, 'rc-filter', rcs);
      const rows = rcs.filter(RC_F[rcFilter]);
      if (!rows.length) { rcTable.innerHTML = `<p class="dt-empty">${s('noRc')}</p>`; return; }
      rcTable.innerHTML = `<table class="uc-tbl uc-tbl--rc"><thead><tr><th scope="col">${s('thRc')}</th><th scope="col">${s('thRcInv')}</th><th scope="col">${s('thCust')}</th><th scope="col">${s('thRcDate')}</th><th scope="col" class="is-num">${s('thRcAmt')}</th><th scope="col">${s('thStatus')}</th><th scope="col"><span class="visually-hidden">${s('thAct')}</span></th></tr></thead><tbody>${
        rows.map((x) => {
          const c = cust(x.c);
          const chip = x.status === 'voided' ? 'rejected' : x.status === 'draft' ? 'cancelled' : 'approved';
          return `<tr data-no="${x.no}" class="${x.status === 'voided' ? 'is-void' : ''}${x.no === freshRc ? ' is-new' : ''}">
            <td><span class="uc-doc uc-doc--rc">${icon('receipt')}<b>${rc(x.no)}</b></span></td>
            <td><span class="uc-inv">${inv(x.inv)}</span></td>
            <td><b class="uc-cust">${esc(L(c.n))}</b><small>${s('clientId', c.id)}</small></td>
            <td class="uc-date">${dmy(x.date)}</td>
            <td class="is-num uc-amt"><b>${money(x.amount)}</b><small>${s(x.method)}</small></td>
            <td><span class="dt-status dt-status--${chip}">${s(x.status)}</span></td>
            <td><span class="uc-acts"><button class="dt-iconbtn" type="button" data-rc="view" aria-label="${esc(s('viewFor', rc(x.no)))}">${icon('eye')}</button><button class="dt-iconbtn" type="button" data-rc="print" aria-label="${esc(s('printFor', rc(x.no)))}">${icon('print')}</button></span></td>
          </tr>`;
        }).join('')
      }</tbody></table>`;
      freshRc = null;
    };

    invFilters.addEventListener('click', (e) => {
      const b = e.target.closest('[data-inv-filter]');
      if (!b) return;
      invFilter = b.dataset.invFilter;
      renderInv();
      const nb = $(`[data-inv-filter="${invFilter}"]`, invFilters);
      if (nb && b === document.activeElement) nb.focus({ preventScroll: true });
    });
    rcFilters.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rc-filter]');
      if (!b) return;
      rcFilter = b.dataset.rcFilter;
      renderRc();
      const nb = $(`[data-rc-filter="${rcFilter}"]`, rcFilters);
      if (nb && b === document.activeElement) nb.focus({ preventScroll: true });
    });
    rcTable.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rc]');
      if (!b) return;
      const no = rc(Number(b.closest('tr').dataset.no));
      toast(s(b.dataset.rc === 'view' ? 'toastView' : 'toastPrint', no));
    });

    /* Record a payment: creates a receipt and lowers the balance */
    const payWrap = $('[data-pay-modal]', box);
    const payForm = $('[data-pay-form]', box);
    const payAmt = $('[data-pay-amount]', box);
    const payMethod = $('[data-pay-method]', box);
    const payDate = $('[data-pay-date]', box);
    const payErr = $('[data-pay-err]', box);
    const payFor = $('[data-pay-for]', box);
    const payDlg = api.modal(payWrap, box);
    let paying = null;
    const payLine = () => { if (paying) payFor.textContent = s('payLine', inv(paying.no), L(cust(paying.c).n), money(bal(paying))); };
    invTable.addEventListener('click', (e) => {
      const rb = e.target.closest('[data-open-rc]');
      if (rb) {
        rcFilter = 'all';
        freshRc = Number(rb.dataset.openRc);
        renderRc();
        $('#ucf-t3').click();
        return;
      }
      const b = e.target.closest('[data-pay]');
      if (!b) return;
      paying = invs.find((x) => x.no === Number(b.dataset.pay));
      payLine();
      payAmt.value = bal(paying).toFixed(2);
      payMethod.value = 'transfer';
      payDate.value = iso(T);
      payErr.hidden = true;
      payAmt.removeAttribute('aria-invalid');
      payDlg.open(payAmt);
    });
    $('[data-pay-cancel]', box).addEventListener('click', () => payDlg.close());
    payForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const amt = round2(Number(payAmt.value));
      let err = '';
      if (!(amt > 0)) err = s('errAmount');
      else if (amt > bal(paying) + 0.001) err = s('errTooMuch', money(bal(paying)));
      else if (!payDate.value) err = s('errDate');
      if (err) {
        payErr.textContent = err;
        payErr.hidden = false;
        if (err === s('errDate')) payAmt.removeAttribute('aria-invalid'); else payAmt.setAttribute('aria-invalid', 'true');
        payForm.classList.remove('is-shake');
        void payForm.offsetWidth;
        payForm.classList.add('is-shake');
        return;
      }
      const no = Math.max(...rcs.map((r) => r.no)) + 1;
      rcs.unshift({ no, inv: paying.no, c: paying.c, date: fromISO(payDate.value), method: payMethod.value, amount: amt, status: 'submitted' });
      tried('cafe-pay');
      paying.paid = round2(paying.paid + amt);
      paying.rcs.push(no);
      freshInv = paying.no;
      const left = bal(paying);
      payDlg.close();
      renderInv();
      renderRc();
      toast(left > 0 ? s('toastPaidPart', rc(no), inv(paying.no), money(left)) : s('toastPaidFull', rc(no), inv(paying.no)));
    });

    /* Add an invoice, with VAT worked out */
    const newWrap = $('[data-new-modal]', box);
    const newForm = $('[data-new-form]', box);
    const newCust = $('[data-new-cust]', box);
    const newItem = $('[data-new-item]', box);
    const newQty = $('[data-new-qty]', box);
    const newPrice = $('[data-new-price]', box);
    const newDue = $('[data-new-due]', box);
    const newTotal = $('[data-new-total]', box);
    const newErr = $('[data-new-err]', box);
    const newDlg = api.modal(newWrap, box);
    const fillCust = () => {
      const v = newCust.value || CUST[0].id;
      newCust.innerHTML = CUST.map((c) => `<option value="${c.id}">${esc(L(c.n))} (${c.id})</option>`).join('');
      newCust.value = v;
    };
    const sums = () => {
      const sub = round2(Math.max(0, Number(newQty.value) || 0) * Math.max(0, Number(newPrice.value) || 0));
      const vat = round2(sub * 0.07);
      return { sub, vat, total: round2(sub + vat) };
    };
    const renderTotal = () => {
      const t = sums();
      newTotal.innerHTML = `<div><dt>${s('subtotal')}</dt><dd>${money(t.sub)}</dd></div><div><dt>${s('vat')}</dt><dd>${money(t.vat)}</dd></div><div class="is-total"><dt>${s('total')}</dt><dd>${money(t.total)} THB</dd></div>`;
    };
    [newQty, newPrice].forEach((el) => el.addEventListener('input', renderTotal));
    $('[data-inv-new]', box).addEventListener('click', () => {
      fillCust();
      newCust.value = CUST[0].id;
      newItem.value = '';
      newQty.value = '1';
      newPrice.value = '';
      newDue.value = '15';
      newErr.hidden = true;
      [newItem, newQty, newPrice].forEach((el) => el.removeAttribute('aria-invalid'));
      renderTotal();
      newDlg.open(newItem);
    });
    $('[data-new-cancel]', box).addEventListener('click', () => newDlg.close());
    newForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [
        [newItem, !newItem.value.trim()],
        [newQty, !(Number(newQty.value) >= 1)],
        [newPrice, !(Number(newPrice.value) > 0)],
      ];
      bad.forEach(([el, b]) => { if (b) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); });
      const first = bad.find(([, b]) => b);
      if (first) {
        newErr.hidden = false;
        first[0].focus();
        newForm.classList.remove('is-shake');
        void newForm.offsetWidth;
        newForm.classList.add('is-shake');
        return;
      }
      const no = Math.max(...invs.map((x) => x.no)) + 1;
      const text = newItem.value.trim();
      const x = { no, c: newCust.value, item: { en: text, th: text }, issued: T, due: add(T, Number(newDue.value)), total: sums().total, paid: 0, rcs: [] };
      invs.unshift(x);
      tried('cafe-bill');
      invFilter = 'all';
      freshInv = no;
      newDlg.close();
      renderInv();
      toast(s('toastInvNew', inv(no), L(cust(x.c).n), fmt(x.due, { day: 'numeric', month: 'long', year: 'numeric' })));
    });

    const renderAll = () => { renderStaff(); renderStats(); renderReqs(); renderInv(); renderRc(); fillCust(); renderTotal(); payLine(); };
    renderAll();
    document.addEventListener('langchange', renderAll);

    return {
      'ucf-p1': () => {
        clearTimeout(checkTimer);
        staff = STAFF0();
        reqs = REQS0();
        locating = false;
        renderStaff();
        renderStats();
        renderReqs();
        checkIn();
      },
      'ucf-p2': () => {
        payDlg.close();
        newDlg.close();
        invs = INVS0();
        rcs = RCS0();
        invFilter = 'all';
        rcFilter = 'all';
        renderInv();
        renderRc();
        main.scrollTop = 0;
      },
      'ucf-p3': () => { rcFilter = 'all'; renderRc(); main.scrollTop = 0; },
    };
  }

  /* ======================================================================
     Tours: the pointer glides to a control, says what it does and uses it
     ====================================================================== */
  const TOURS = {
    'ucc-p1': [
      { sel: '[data-class-list] > li:first-child .dm-tags', act: 'point', say: { en: 'Every class asks students to sign in and records from the first minute.', th: 'ทุกคลาสให้นักศึกษาเข้าสู่ระบบก่อนเข้าห้อง และบันทึกวิดีโอตั้งแต่นาทีแรก' } },
      { sel: '[data-class-list] > li:first-child [data-meet="copy"]', act: 'click', say: { en: 'Copy the link for the course page or the class chat.', th: 'คัดลอกลิงก์ไปไว้ในหน้ารายวิชาหรือกลุ่มแชตของคลาส' } },
      { sel: '[data-class-list] > li:first-child [data-meet="start"]', act: 'click', say: { en: 'Start the class when it is time.', th: 'ถึงเวลาเรียนก็เริ่มคลาสได้เลย' } },
    ],
    'ucc-p2': [
      { sel: '[data-slide]', act: 'point', say: { en: 'Your slides stay on screen for the whole class.', th: 'สไลด์ของคุณขึ้นจอให้ทั้งห้องเห็นตลอดคาบ' } },
      { sel: '[data-side-open="chat"]', act: 'click', say: { en: 'Questions come in through the chat.', th: 'คำถามของนักศึกษาเข้ามาทางแชต' } },
      { sel: '[data-chat-input]', act: 'type', text: { en: 'Yes, the slides and the recording go up after class.', th: 'ได้ค่ะ สไลด์และวิดีโอบันทึกจะขึ้นหลังจบคลาสนะคะ' }, say: { en: 'Answer without stopping the lesson.', th: 'ตอบได้โดยไม่ต้องหยุดสอน' } },
      { sel: '[data-chat-send]', act: 'click', say: { en: 'Send it to everyone.', th: 'ส่งถึงทุกคน' } },
      { sel: '[data-side-open="polls"]', act: 'click', say: { en: 'Check understanding with a quick poll.', th: 'เช็คความเข้าใจด้วยโพลสั้นๆ' } },
      { sel: '[data-poll-go]', act: 'click', say: { en: 'Send it to the whole class and watch the answers come in.', th: 'ส่งให้ทั้งห้อง แล้วดูคำตอบเข้ามาแบบสด' }, after: 3000 },
      { sel: '[data-poll-go]', act: 'click', say: { en: 'End it when the answers are in. The answer appears on your slide.', th: 'ปิดโพลเมื่อคำตอบเข้ามาครบ แล้วเฉลยจะขึ้นบนสไลด์' }, after: 1200 },
      { sel: '[data-side-open="people"]', act: 'click', say: { en: 'See who has a hand up, in the order they raised it.', th: 'ดูว่าใครยกมืออยู่ เรียงตามลำดับที่ยก' } },
    ],
    'ucu-p1': [
      { sel: '[data-lobby-wait-box]', act: 'point', say: { en: 'Members wait here until the secretary lets them in.', th: 'กรรมการรออยู่ที่นี่จนกว่าเลขานุการจะอนุญาตให้เข้า' } },
      { sel: '[data-lobby-wait] > li:first-child [data-admit]', act: 'click', say: { en: 'Check the name, then admit them.', th: 'ตรวจชื่อ แล้วอนุญาตให้เข้าห้องประชุม' } },
      { sel: '[data-lobby-all]', act: 'click', say: { en: 'Or admit everyone who is waiting at once.', th: 'หรืออนุญาตทุกคนที่รออยู่พร้อมกัน' } },
      { sel: '[data-lobby-in-head]', act: 'point', say: { en: 'The list shows who is present, so you can confirm the quorum.', th: 'รายชื่อแสดงว่าใครเข้าร่วมแล้ว ใช้ตรวจองค์ประชุมได้' } },
    ],
    'ucu-p2': [
      { sel: '[data-vote-doc]', act: 'point', say: { en: 'Share the agenda item, so every member reads the same text.', th: 'แชร์ระเบียบวาระขึ้นจอ ให้กรรมการทุกคนอ่านข้อความเดียวกัน' } },
      { sel: '[data-vote-go]', act: 'click', say: { en: 'Open the vote. Each member chooses For, Against or Abstain.', th: 'เปิดลงคะแนน กรรมการแต่ละคนเลือก เห็นชอบ ไม่เห็นชอบ หรืองดออกเสียง' }, after: 900 },
      { sel: '[data-vote-opts]', act: 'point', say: { en: 'The count comes in live.', th: 'ผลคะแนนเข้ามาแบบสด' }, after: 1200 },
      { sel: '[data-vote-go]', act: 'click', say: { en: 'Close the vote when everyone has voted.', th: 'ปิดการลงคะแนนเมื่อทุกคนลงคะแนนแล้ว' }, after: 900 },
      { sel: '[data-vote-report]', act: 'point', say: { en: 'The vote report is kept for the minutes.', th: 'รายงานผลการลงคะแนนเก็บไว้ใช้ทำรายงานการประชุม' } },
    ],
    'ucf-p1': [
      { sel: '[data-cafe-staff]', act: 'point', say: { en: 'Who is in, who is late and who starts later. Staff check in by phone, and GPS confirms they are at the café.', th: 'ดูได้ว่าใครเข้างานแล้ว ใครมาสาย ใครเข้ากะบ่าย พนักงานเช็คอินด้วยมือถือ และ GPS ยืนยันว่าอยู่ที่ร้าน' } },
      { sel: '[data-staff="tong"] .dt-status', act: 'point', say: { en: 'Late arrivals are counted for you.', th: 'ระบบนับการมาสายให้อัตโนมัติ' } },
      { sel: '[data-cafe-reqs] [data-req="ok"]', act: 'click', say: { en: 'Approve a day off in one click.', th: 'อนุมัติวันลาได้ในคลิกเดียว' } },
      { sel: '[data-stat="ot"]', act: 'point', say: { en: 'Overtime is added up for you too.', th: 'ชั่วโมงทำงานล่วงเวลาก็รวมไว้ให้' } },
    ],
    'ucf-p2': [
      { sel: '[data-inv-filter="overdue"]', act: 'click', say: { en: 'See which invoices are overdue.', th: 'ดูว่าใบแจ้งหนี้ใบไหนเกินกำหนดชำระ' } },
      { sel: '[data-inv-table] [data-pay]', act: 'click', say: { en: 'Record the payment when it arrives.', th: 'บันทึกการรับชำระเมื่อได้รับเงิน' } },
      { sel: '[data-pay-amount]', act: 'point', say: { en: 'The full balance is filled in. Change it for a part payment.', th: 'ระบบใส่ยอดค้างชำระเต็มจำนวนให้ แก้ได้ถ้าเป็นการชำระบางส่วน' } },
      { sel: '[data-pay-save]', act: 'click', say: { en: 'DTime creates the receipt and closes the invoice.', th: 'DTime ออกใบเสร็จและปิดใบแจ้งหนี้ให้' }, after: 1200 },
      { sel: '[data-inv-new]', act: 'click', say: { en: 'Bill a business customer for a new order.', th: 'ออกใบแจ้งหนี้ให้ลูกค้าธุรกิจสำหรับคำสั่งซื้อใหม่' } },
      { sel: '[data-new-item]', act: 'type', text: { en: 'House blend beans, 10 kg', th: 'เมล็ดกาแฟเฮาส์เบลนด์ 10 กก.' }, say: { en: 'Say what it is for.', th: 'ระบุรายการที่เรียกเก็บ' } },
      { sel: '[data-new-price]', act: 'type', text: { en: '6500', th: '6500' }, say: { en: 'Add the price. VAT is worked out for you.', th: 'ใส่ราคา ระบบคำนวณภาษีมูลค่าเพิ่มให้' } },
      { sel: '[data-new-save]', act: 'click', say: { en: 'Create it, with its own number and due date.', th: 'สร้างใบแจ้งหนี้ พร้อมเลขที่และวันครบกำหนดชำระ' } },
    ],
    'ucf-p3': [
      { sel: '[data-rc-table] tbody tr:first-child', act: 'point', say: { en: 'Every payment has a receipt, linked to its invoice.', th: 'ทุกการรับชำระมีใบเสร็จ ผูกกับใบแจ้งหนี้ของรายการนั้น' } },
      { sel: '[data-rc-filter="voided"]', act: 'click', say: { en: 'A voided receipt stays on record.', th: 'ใบเสร็จที่ยกเลิกแล้วยังเก็บไว้เป็นหลักฐาน' } },
      { sel: '[data-rc-filter="all"]', act: 'click', say: { en: 'Back to all receipts.', th: 'กลับไปดูใบเสร็จทั้งหมด' } },
      { sel: '[data-rc-table] tbody tr:first-child [data-rc="print"]', act: 'click', say: { en: 'Print a copy for the customer.', th: 'พิมพ์สำเนาให้ลูกค้า' } },
    ],
  };

  /* ======================================================================
     Links to one screen: use-cases.html?lang=th#council-vote opens the vote
     screen of the council demo in Thai. The part after the dash is the
     tab's data-slug; ?lang is read by the head script in every page.
     ====================================================================== */
  const sectionOf = (box) => box.closest('section.uc');
  const tabOf = (box) => $('[role="tab"][aria-selected="true"]', box) || $('[role="tab"]', box);
  const screenName = (box) => `${$('h2', sectionOf(box)).textContent.trim()}: ${tabOf(box).textContent.trim()}`;
  const isLocal = () => location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\]|.+\.localhost|.+\.test)$/.test(location.hostname);
  function linkFor(box) {
    const u = new URL(location.href);
    u.search = `?lang=${lang()}`;
    u.hash = `${sectionOf(box).id}-${tabOf(box).dataset.slug}`;
    return u.href;
  }
  // The QR maker holds about 200 bytes. A page opened from a deep folder on disk (a Thai or
  // Chinese folder name takes 9 bytes a letter in a link) can be longer: it then gets no code,
  // rather than an error that would stop the rest of the page's scripts.
  const qrSvg = (url, label) => {
    try { return window.DCMQR.svg(url, label); } catch (e) { return ''; }
  };
  const headerH = () => ($('.site-header') ? $('.site-header').offsetHeight : 64);

  // Bring a demo window into view below the sticky header, then wait for the scroll to arrive
  // (at most 2 s): a slow machine can pause before a smooth scroll starts.
  async function toFrame(frame, smooth = true) {
    const head = headerH() + 12;
    const r = frame.getBoundingClientRect();
    const room = innerHeight - head;
    const max = document.documentElement.scrollHeight - innerHeight;
    const y = Math.min(max, Math.max(0, r.top + scrollY - (r.height < room ? head + (room - r.height) / 2 : head)));
    if (Math.abs(y - scrollY) < 4) return;
    // 'instant', not 'auto': the page's CSS makes 'auto' smooth.
    scrollTo({ top: y, behavior: reduce || !smooth ? 'instant' : 'smooth' });
    for (let i = 0; i < 40 && Math.abs(scrollY - y) >= 2; i += 1) await sleep(50);
  }

  function initDeepLinks(demos) {
    const go = (smooth) => {
      const m = /^#(class|council|cafe)-([a-z]+)$/.exec(location.hash);
      const d = m && demos.find((x) => sectionOf(x.box).id === m[1]);
      const tab = d && $(`[role="tab"][data-slug="${m[2]}"]`, d.box);
      if (!tab) return;
      if (tab.getAttribute('aria-selected') !== 'true') tab.click();
      requestAnimationFrame(() => toFrame(d.tour.frame, smooth));
      return d;
    };
    // After site.js has wired the tabs, which happens later in the same DOMContentLoaded.
    setTimeout(() => {
      const d = go(false);
      if (!d) return;
      // Fonts and images arriving can move the window; line it up again unless the visitor has scrolled.
      const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })));
      let moved = false;
      const mark = () => { moved = true; };
      ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => window.addEventListener(e, mark, { once: true, passive: true }));
      Promise.all([loaded, document.fonts ? document.fonts.ready : null]).then(() => {
        if (!moved) requestAnimationFrame(() => toFrame(d.tour.frame, false));
      });
    }, 0);
    window.addEventListener('hashchange', () => go(true));
  }

  /* ======================================================================
     The show: the demos' tours one screen after another, for a meeting or
     a class.
     Watch plays in the page by itself. Any click, scroll or key outside its
     bar hands the page back.
     Present shows one demo at a time, fitted to the screen (full screen
     where the browser allows it), a step at a time with →, ←, a clicker or
     the bar's buttons. Clicking into the demo hands it over until → or ←.
     ====================================================================== */
  function initShow(api, demos) {
    const bar = $('[data-full-bar]');
    const stage = $('[data-stage]');
    const watchBtn = $('[data-full-tour]');
    if (!bar || !stage || !watchBtn || typeof api.hold !== 'function') return null;
    const root = document.documentElement;
    const stepEl = $('[data-full-step]', bar);
    const nowEl = $('[data-full-now]', bar);
    const hintEl = $('[data-full-hint]', bar);
    const fill = $('.uc-tourbar__progress', bar);
    const bAuto = $('[data-full-auto]', bar);
    const ALL = [];
    demos.forEach((d) => {
      $$('[role="tab"]', d.box).forEach((tab) => { if (TOURS[tab.getAttribute('aria-controls')]) ALL.push({ d, tab, key: sectionOf(d.box).id }); });
    });
    const wide = matchMedia('(min-width: 961px)');
    let me = null; // the show that is on
    let shown = null; // the demo presented on the stage

    const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
    function labels() {
      if (!me) return;
      const p = me.plan[me.i];
      put(stepEl, s('stepOf', Math.min(me.i + 1, me.plan.length), me.plan.length));
      if (p) put(nowEl, `${$('h2', sectionOf(p.d.box)).textContent.trim()}: ${p.tab.textContent.trim()}`);
      put(hintEl, s(me.choosing ? 'hintHands' : me.auto ? 'hintAuto' : 'hintPaced'));
      fill.style.setProperty('--p', Math.min(me.i + 1, me.plan.length) / me.plan.length);
      $$('[data-full-label]', bar).forEach((el) => {
        const k = el.dataset.fullLabel;
        put(el, s(k === 'stop' && me.present ? 'exit' : k));
      });
      bAuto.setAttribute('aria-pressed', String(me.auto));
    }

    /* ---------- The zoom: Present grows the demo out of its place in the page onto the
       stage, and Exit shrinks it back. Each move glides from where the demo is drawn now
       to where it sits after the change. ---------- */
    const moves = !reduce && typeof Element.prototype.animate === 'function';
    const EASE = 'cubic-bezier(.22, 1, .36, 1)';
    let flight = null; // the demo's zoom, while it runs
    let barH = 0; // the bar's height, while it was last shown
    let veil = null; // the stage fading in or out
    function glide(box, change, ms) {
      const r0 = box.getBoundingClientRect();
      if (flight) { flight.cancel(); flight = null; }
      change();
      if (!moves || !r0.width) return null;
      const w = box.offsetWidth, r1 = box.getBoundingClientRect();
      if (!w || !r1.width) return null;
      const dx = r0.left - r1.left, dy = r0.top - r1.top, s0 = r0.width / w, s1 = r1.width / w;
      if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(s0 - s1) < 0.002) return null;
      // Its new place is out of sight (Present step by step ends on a demo further down the
      // page): rather than fly off the screen, it fades where it is.
      const away = r1.bottom < 0 || r1.top > innerHeight;
      const a = box.animate(away ? [
        { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${s0})`, opacity: 1 },
        { transformOrigin: '0 0', transform: `translate(${dx + r0.width * 0.02}px, ${dy + r0.height * 0.02}px) scale(${s0 * 0.96})`, opacity: 0 },
      ] : [
        { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${s0})` },
        { transformOrigin: '0 0', transform: `translate(0px, 0px) scale(${s1})` },
      ], { duration: ms, easing: EASE });
      flight = a;
      a.finished.then(() => { if (flight === a) flight = null; }, () => {});
      return a;
    }
    function fadeStage(on, ms) {
      if (veil) { veil.cancel(); veil = null; }
      stage.classList.toggle('is-leaving', !on);
      if (!moves) return null;
      veil = stage.animate({ opacity: on ? [0, 1] : [1, 0] }, { duration: ms, easing: 'ease-out', fill: 'forwards' });
      return veil;
    }

    /* ---------- The stage: one demo, fixed in place and scaled to fit ---------- */
    function fit() {
      if (!shown) return;
      const box = shown;
      const set = () => {
        // The bar hides as soon as Exit is pressed; keep its room until the demo leaves the stage.
        barH = bar.offsetHeight || barH;
        const top = barH + 16;
        const room = innerHeight - top - 16;
        const vw = root.clientWidth;
        const w = box.offsetWidth, h = box.offsetHeight;
        const k = Math.min((vw - 48) / w, room / h, 1.75);
        box.style.setProperty('--present-s', k.toFixed(4));
        box.style.setProperty('--present-left', `${Math.round((vw - w * k) / 2)}px`);
        box.style.setProperty('--present-top', `${Math.round(top + Math.max(0, (room - h * k) / 2))}px`);
      };
      // Mid-zoom (a tab switch or full screen changed the room): glide on to the new place.
      if (flight) glide(box, set, 320); else set();
    }
    function stageOff() {
      if (!shown) return null;
      const box = shown;
      shown = null;
      box.classList.remove('is-presented');
      ['--present-w', '--present-s', '--present-left', '--present-top'].forEach((v) => box.style.removeProperty(v));
      return box;
    }
    function stageOn(box) {
      if (shown === box) return;
      const swap = !!shown;
      stageOff();
      const put = () => {
        // Keep the width it has in the page, so the demo lays out exactly as it does there.
        box.style.setProperty('--present-w', `${box.offsetWidth}px`);
        box.classList.remove('is-landing');
        box.classList.add('is-presented');
        shown = box;
        stage.hidden = false;
        root.classList.add('is-presenting');
        api.presenting(true);
        fit();
      };
      if (swap) {
        // The next part of Present step by step: the stage stays, the next demo fades in.
        if (flight) { flight.cancel(); flight = null; }
        put();
        if (moves) box.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease-out' });
        return;
      }
      glide(box, put, 520);
      fadeStage(true, 320);
    }
    // Exit: the demo shrinks back into its place in the page as the stage fades away.
    function leave(m) {
      const box = shown;
      api.presenting(false);
      if (!box) { stage.hidden = true; root.classList.remove('is-presenting'); return; }
      const a = glide(box, () => {
        stageOff();
        root.classList.remove('is-presenting');
        box.classList.add('is-landing');
        // Back to where the presentation started.
        scrollTo({ top: m.y, behavior: 'instant' });
      }, 440);
      const out = a ? fadeStage(false, 440) : null;
      const done = () => {
        box.classList.remove('is-landing');
        if (shown) return; // presenting again already
        stage.hidden = true;
        stage.classList.remove('is-leaving');
        if (out && veil === out) { out.cancel(); veil = null; }
      };
      if (a) a.finished.then(done, done); else done();
    }
    window.addEventListener('resize', fit);

    /* ---------- Full screen, where the browser allows it ---------- */
    function fullOn(m) {
      if (!document.fullscreenEnabled || document.fullscreenElement || !root.requestFullscreen) return;
      root.requestFullscreen({ navigationUI: 'hide' }).then(() => {
        if (me === m) m.fs = true; else document.exitFullscreen().catch(() => {});
      }).catch(() => {});
    }
    document.addEventListener('fullscreenchange', () => {
      // Leaving full screen (Esc in most browsers) ends the presentation.
      if (!document.fullscreenElement && me && me.fs) { me.fs = false; me.fsOut = true; stop(); }
      requestAnimationFrame(fit);
    });
    // Run fn once the window has stopped changing size (a Mac resizes it in steps on the way in
    // and out of full screen): `first` ms with no change, then 180 ms after the last; 1.6 s at most.
    function whenStill(fn, first) {
      let gone = false, quiet = 0;
      const go = () => {
        if (gone) return;
        gone = true;
        clearTimeout(quiet);
        document.removeEventListener('fullscreenchange', settle);
        removeEventListener('resize', settle);
        requestAnimationFrame(fn);
      };
      const settle = () => { clearTimeout(quiet); quiet = setTimeout(go, 180); };
      document.addEventListener('fullscreenchange', settle);
      addEventListener('resize', settle);
      quiet = setTimeout(go, first);
      setTimeout(go, 1600);
      return go;
    }

    /* ---------- Moving through it ---------- */
    function next() {
      if (!me) return;
      if (me.choosing) me.choosing('next');
      else if (me.cur) me.cur.next();
    }
    // Back replays this screen from its first step; on the first step, it goes to the screen before.
    function back() {
      if (!me) return;
      if (me.choosing) { me.choosing('back'); return; }
      if (!me.cur) return;
      me.intent = me.cur.at() > 0 ? 'replay' : 'prev';
      me.cur.halt();
    }
    function setAuto(on) {
      if (!me) return;
      me.auto = on;
      if (on && me.cur) me.cur.resume();
      labels();
    }

    function finish(m) {
      if (me !== m) return;
      me = null;
      listen(false);
      api.hold(false);
      const hadFocus = bar.contains(document.activeElement);
      bar.hidden = true;
      bar.classList.remove('is-present');
      watchBtn.setAttribute('aria-pressed', 'false');
      if (m.present) {
        // Out of full screen (Exit, or Esc), shrink back once the window is its own size again,
        // so the demo lands where it really sits.
        const land = () => { if (!me) leave(m); };
        if (m.fs && document.fullscreenElement) {
          m.fs = false;
          const go = whenStill(land, 600);
          document.exitFullscreen().catch(go);
        } else if (m.fsOut) whenStill(land, 180);
        else leave(m);
      }
      if ((m.present || hadFocus) && m.opener && m.opener.isConnected) m.opener.focus({ preventScroll: true });
    }
    function stop() {
      if (!me) return;
      const m = me;
      m.cancelled = true;
      if (m.choosing) m.choosing('stop');
      if (m.cur) m.cur.stop();
      finish(m);
    }

    async function run(m) {
      try {
        while (!m.cancelled && m.i < m.plan.length) {
          const p = m.plan[m.i];
          m.intent = null;
          labels();
          if (m.present) {
            stageOn(p.d.box);
            // Let the zoom land before the tour points at anything.
            while (flight && !m.cancelled) await flight.finished.catch(() => {});
          } else await toFrame(p.d.tour.frame);
          if (m.cancelled) break;
          if (p.tab.getAttribute('aria-selected') !== 'true') { p.tab.click(); await sleep(350); }
          if (m.cancelled) break;
          fit();
          m.cur = p.d.tour;
          const how = await p.d.tour.play({ paced: () => !m.auto });
          m.cur = null;
          if (m.cancelled) break;
          if (m.intent === 'replay') continue;
          if (m.intent === 'prev') { m.i = Math.max(0, m.i - 1); continue; }
          if (how === 'user') {
            // Watching: the visitor took the page back. Presenting: the presenter is trying the demo.
            if (!m.present) break;
            const c = await new Promise((resolve) => { m.choosing = resolve; labels(); });
            m.choosing = null;
            if (c === 'back') continue;
            if (c !== 'next') break;
          }
          m.i += 1;
          if (m.auto && m.i < m.plan.length) await sleep(500);
        }
      } finally {
        finish(m);
      }
    }

    function start(present, key, opener) {
      stop();
      const plan = key && key !== 'all' ? ALL.filter((p) => p.key === key) : ALL;
      if (!plan.length) return;
      const m = { plan, i: 0, present, auto: !present, cancelled: false, cur: null, intent: null, choosing: null, fs: false, opener, y: scrollY };
      me = m;
      api.hold(true);
      listen(true);
      bar.classList.toggle('is-present', present);
      bar.hidden = false;
      if (!present) watchBtn.setAttribute('aria-pressed', 'true');
      labels();
      if (present) {
        fullOn(m); // inside the click, which the browser asks for
        $('[data-full-next]', bar).focus({ preventScroll: true });
      }
      run(m);
    }

    /* ---------- Keys, clicks and scrolling ---------- */
    const FIELD = 'input, textarea, select, [contenteditable="true"]';
    const CONTROL = 'button, a[href], [role="tab"], summary, label, input, select, textarea';
    const MODS = /^(Shift|Control|Alt|Meta|CapsLock|Fn|OS)$/;
    const onKey = (e) => {
      if (!me || MODS.test(e.key)) return;
      const t = e.target instanceof Element ? e.target : document.body;
      const combo = e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key);
      let act = null;
      if (!combo) {
        if (e.key === 'Escape') act = t.closest('[role="dialog"], dialog') ? null : 'stop';
        else if (t.closest(FIELD)) act = null;
        else if (e.key === 'ArrowRight' || e.key === 'PageDown' || ((e.key === ' ' || e.key === 'Enter') && !t.closest(CONTROL))) act = 'next';
        else if (e.key === 'ArrowLeft' || e.key === 'PageUp') act = 'back';
      }
      if (!act) {
        // Watching: any other key hands the page back. Presenting: keys go to the demo.
        if (!me.present) stop();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat && act !== 'stop') return; // a key held down moves one step, not ten
      ({ next, back, stop })[act]();
    };
    const mine = (t) => bar.contains(t) || watchBtn.contains(t) || !!t.closest('[data-present]');
    const onPointer = (e) => {
      if (me && !me.present && e.target instanceof Element && !mine(e.target)) stop();
    };
    const onScroll = () => { if (me && !me.present) stop(); };
    function listen(on) {
      const f = (type, fn, opt) => (on ? window.addEventListener(type, fn, opt) : window.removeEventListener(type, fn, opt));
      f('pointerdown', onPointer, true);
      f('keydown', onKey, true);
      f('wheel', onScroll, { capture: true, passive: true });
      f('touchmove', onScroll, { capture: true, passive: true });
    }

    watchBtn.addEventListener('click', () => { if (me && !me.present) stop(); else start(false, 'all', watchBtn); });
    $$('button[data-present]').forEach((b) => b.addEventListener('click', () => { if (wide.matches) start(true, b.dataset.present, b); }));
    $('[data-full-back]', bar).addEventListener('click', back);
    $('[data-full-next]', bar).addEventListener('click', next);
    bAuto.addEventListener('click', () => setAuto(!(me && me.auto)));
    $('[data-full-stop]', bar).addEventListener('click', stop);
    wide.addEventListener('change', () => { if (!wide.matches && me && me.present) stop(); });
    document.addEventListener('langchange', () => {
      if (!me) return;
      // Each tour stops itself on a language switch; play this screen again in the new language.
      if (me.cur) me.intent = 'replay';
      labels();
      requestAnimationFrame(fit);
    });
    return { stop };
  }

  /* ======================================================================
     Start over: every screen of one demo back to its sample data
     ====================================================================== */
  function initResets(api, demos) {
    demos.forEach((d) => {
      const btn = $('[data-demo-reset]', d.box);
      if (!btn) return;
      const toast = api.toaster($('.shots__view--app', d.box));
      btn.addEventListener('click', () => {
        d.tour.halt();
        Object.values(d.resets || {}).forEach((fn) => fn());
        const first = $('[role="tab"]', d.box);
        // A tab change also closes any open dialog in the demo.
        if (first.getAttribute('aria-selected') !== 'true') first.click();
        else d.box.dispatchEvent(new CustomEvent('tabchange', { detail: { index: 0 } }));
        toast(s('resetDone'));
      });
    });
  }

  /* ======================================================================
     Share: a link and a QR code that open the screen on show
     ====================================================================== */
  function initShare(demos) {
    const dlg = $('[data-share]');
    const buttons = $$('[data-demo-share]');
    if (!dlg || !window.DCMQR || typeof dlg.showModal !== 'function') { buttons.forEach((b) => { b.hidden = true; }); return; }
    const qr = $('[data-share-qr]', dlg);
    const input = $('[data-share-url]', dlg);
    const copyT = $('[data-share-copy-t]', dlg);
    const copyB = $('[data-share-copy]', dlg);
    let box = null;
    let url = '';
    let timer;
    const fill = () => {
      if (!box) return;
      url = linkFor(box);
      const name = screenName(box);
      $('[data-share-what]', dlg).textContent = s('shareWhat', name);
      const code = qrSvg(url, s('qrFor', name));
      qr.innerHTML = code;
      qr.hidden = !code;
      $('[data-share-save]', dlg).hidden = !code;
      $('[data-share-scan]', dlg).hidden = !code;
      input.value = url;
      clearTimeout(timer);
      copyB.classList.remove('is-done');
      M().swapText(copyT, s('shareCopy'), { instant: true });
      $('[data-share-local]', dlg).hidden = !isLocal();
    };
    demos.forEach((d) => {
      const b = $('[data-demo-share]', d.box);
      if (!b) return;
      b.addEventListener('click', () => {
        d.tour.halt();
        box = d.box;
        fill();
        dlg.showModal();
        input.focus();
        input.select();
      });
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { box = null; clearTimeout(timer); });
    input.addEventListener('focus', () => input.select());
    copyB.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {
        input.focus();
        input.select();
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      }
      // The words change in place and the button eases to their width; copied, the link icon
      // turns into a check.
      M().swapText(copyT, s(ok ? 'shareCopied' : 'shareCopyKey'), { box: copyB });
      if (ok) M().done(copyB, 2400);
      clearTimeout(timer);
      timer = setTimeout(() => { M().swapText(copyT, s('shareCopy'), { box: copyB }); }, 2400);
    });
    $('[data-share-save]', dlg).addEventListener('click', () => {
      if (!box) return;
      const name = `dcm-${sectionOf(box).id}-${tabOf(box).dataset.slug}-qr.png`;
      window.DCMQR.png(url, 1024).then((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      });
    });
    document.addEventListener('langchange', fill);
  }

  /* ======================================================================
     A one-page handout per setting: the setting's steps, the demo as it is
     on screen, and a QR code that opens that screen. Ctrl+P prints all three.
     ====================================================================== */
  function initPrint(show, demos) {
    const root = document.documentElement;
    const fill = () => {
      if (!window.DCMQR) return;
      demos.forEach((d) => {
        const pb = $('[data-print-box]', sectionOf(d.box));
        if (!pb) return;
        const url = linkFor(d.box);
        const code = qrSvg(url, s('qrFor', screenName(d.box)));
        const slot = $('[data-print-qr]', pb);
        slot.innerHTML = code;
        slot.hidden = !code;
        $('[data-print-url]', pb).textContent = url.replace(/^https?:\/\//, '');
        $('[data-print-note]', pb).textContent = isLocal() ? s('printLocal') : '';
      });
    };
    $$('button[data-print]').forEach((b) => b.addEventListener('click', () => {
      root.dataset.print = b.dataset.print;
      window.print();
    }));
    window.addEventListener('beforeprint', () => {
      if (show) show.stop();
      demos.forEach((d) => d.tour.halt());
      fill();
    });
    window.addEventListener('afterprint', () => { delete root.dataset.print; });
    // Kept current, so the handout is right however the page is printed.
    demos.forEach((d) => d.box.addEventListener('tabchange', fill));
    document.addEventListener('langchange', fill);
    fill();
  }

  /* ======================================================================
     Try it: three things to do in each demo, in the row above it.
     An item ticks when its demo reports it (see tried()); the third tick
     turns the row to "All done", lands a small burst on the count and shows
     the way on. Pressing an item that isn't done yet opens the screen it
     happens on and rings the control to press. The hero's cards keep score.
     ====================================================================== */
  // ring: the controls to point at, first visible one wins. need: what the screen must still have for
  // the item to be doable; a tour may have used it up (everyone admitted), and then the screen starts over.
  const HINTS = {
    'class-start': { ring: ['[data-class-list] > li:first-child [data-meet="start"]'] },
    'class-poll': { ring: ['[data-poll-go]', '[data-side-open="polls"]'] },
    'class-answer': { ring: ['[data-poll-go]', '[data-side-open="polls"]'] },
    'council-admit': { ring: ['[data-lobby-all]', '[data-admit]', '[data-side-open="people"]'], need: '[data-admit]' },
    'council-open': { ring: ['[data-vote-go]', '[data-vote-again]'] },
    'council-close': { ring: ['[data-vote-go]', '[data-vote-again]'] },
    'cafe-approve': { ring: ['[data-cafe-reqs] [data-req="ok"]'], need: '[data-cafe-reqs] [data-req="ok"]' },
    'cafe-pay': { ring: ['[data-pay-save]', '[data-inv-table] [data-pay]'] },
    'cafe-bill': { ring: ['[data-new-save]', '[data-inv-new]'] },
  };
  const BURST = ['var(--blue)', 'var(--sky)', 'var(--green)', '#e0a63a'];

  function initTry(demos) {
    const root = document.documentElement;
    const demoOf = (el) => demos.find((d) => d.box.contains(el));
    const shown = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    // Eight dots leave the count as the last tick lands; each takes itself away when it has faded.
    const burst = (at) => {
      for (let i = 0; i < 8; i++) {
        const d = document.createElement('i');
        d.className = 'uc-burst';
        d.style.background = BURST[i % BURST.length];
        at.appendChild(d);
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const r = 18 + (i % 3) * 6;
        const gone = () => d.parentNode && d.parentNode.removeChild(d);
        d.animate(
          [{ transform: 'scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(1)`, opacity: 0 }],
          { duration: 520, delay: 300 + (i % 3) * 30, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' }
        ).finished.then(gone, gone);
      }
    };

    const tick = (key) => {
      const btn = $(`[data-mission="${key}"]`);
      if (!btn || btn.classList.contains('is-done')) return;
      const d = demoOf(btn);
      if (d && d.tour.at() >= 0) return;
      btn.classList.add('is-done');
      $('[data-try-done]', btn).hidden = false;
      const row = btn.closest('[data-try]');
      const n = $$('.is-done', row).length;
      M().num($('[data-try-n]', row), n);
      const card = $(`.uc-scene[data-scene="${row.dataset.try}"]`);
      const pip = card && $$('.uc-scene__pips i', card)[n - 1];
      if (pip) pip.classList.add('is-on');
      if (!reduce) {
        $('.uc-try__box', btn).animate(
          [{ transform: 'scale(.86)' }, { transform: 'scale(1.1)', offset: 0.6 }, { transform: 'scale(1)' }],
          { duration: 300, easing: 'cubic-bezier(.22, 1, .36, 1)' }
        );
      }
      if (n < 3) return;
      row.classList.add('is-complete');
      $('[data-try-lbl="todo"]', row).hidden = true;
      $('[data-try-lbl="done"]', row).hidden = false;
      if (card) card.classList.add('is-complete');
      const next = $('[data-try-next]', row);
      next.hidden = false;
      if (!reduce) {
        burst($('.uc-try__n', row));
        next.animate([{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }],
          { duration: 300, delay: 380, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
      }
    };
    document.addEventListener('uc:tried', (e) => tick(e.detail));

    // Showing where: the right screen, the control inside any list that scrolls, then a ring.
    let ring = null;
    let ringed = null;
    const unring = () => {
      if (ring) ring.cancel();
      if (ringed) ringed.classList.remove('uc-hint-on');
      ring = ringed = null;
    };
    const intoView = (el, frame) => {
      for (let p = el.parentElement; p && p !== frame; p = p.parentElement) {
        if (p.scrollHeight <= p.clientHeight + 1 || !/(auto|scroll)/.test(getComputedStyle(p).overflowY)) continue;
        const pr = p.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        if (er.top < pr.top || er.bottom > pr.bottom) p.scrollTop += er.top - pr.top - (pr.height - er.height) / 2;
      }
    };
    const point = async (btn) => {
      if (root.classList.contains('is-presenting')) return;
      const box = btn.closest('.uc-demo');
      const d = demoOf(btn);
      const h = HINTS[btn.dataset.mission];
      if (!d || !h) return;
      // The visitor takes over: a running tour stops, and this demo plays no more tours by itself.
      d.tour.stop();
      const pick = () => h.ring.map((q) => $(q, box)).find(shown);
      const any = h.ring.map((q) => $(q, box)).find((x) => x && x.closest('[role="tabpanel"]'));
      const panel = any && any.closest('[role="tabpanel"]');
      const tab = panel && $(`[role="tab"][aria-controls="${panel.id}"]`, box);
      if (!pick() && tab && tab.getAttribute('aria-selected') !== 'true') {
        tab.click();
        await wait(120);
      }
      if (h.need && !$(h.need, box) && panel && d.resets && d.resets[panel.id]) {
        d.resets[panel.id]();
        await wait(60);
      }
      let el = pick();
      if (!el) return;
      const frame = $('[data-tour-frame]', box) || box;
      intoView(el, frame);
      const top = ($('.site-header') || { offsetHeight: 0 }).offsetHeight + 16;
      const r = el.getBoundingClientRect();
      if (r.top < top || r.bottom > innerHeight - 16) {
        scrollBy({ top: r.top - (innerHeight + top - r.height) / 2, behavior: reduce ? 'auto' : 'smooth' });
        if (!reduce) await Promise.race([new Promise((res) => addEventListener('scrollend', res, { once: true })), wait(700)]);
      }
      el = pick() || el;
      unring();
      ringed = el;
      el.focus({ preventScroll: true });
      if (reduce) {
        el.classList.add('uc-hint-on');
        setTimeout(() => { if (ringed === el) unring(); }, 1800);
        return;
      }
      ring = el.animate(
        [{ boxShadow: '0 0 0 0 rgba(77, 143, 224, .75)' }, { boxShadow: '0 0 0 14px rgba(77, 143, 224, 0)' }],
        { duration: 900, iterations: 2, easing: 'cubic-bezier(.22, 1, .36, 1)' }
      );
    };
    $$('[data-mission]').forEach((btn) => btn.addEventListener('click', () => point(btn)));
  }

  function boot() {
    const api = window.DCMDemos;
    if (!api) return;
    Object.assign(api.tours, TOURS);
    if (!api.scrollers.includes('.mr-side__body')) api.scrollers.push('.mr-side__body', '.mr-chat__list');
    const INIT = { class: initClass, council: initCouncil, cafe: initCafe };
    const demos = [];
    $$('[data-uc]').forEach((box) => {
      const init = INIT[box.dataset.uc];
      if (!init) return;
      const resets = init(box);
      const tour = api.initTour(box, resets);
      if (tour) demos.push({ box, tour, resets });
    });
    // Each part starts on its own, so one that fails leaves the others working.
    const safe = (f) => { try { return f(); } catch (e) { console.error(e); return undefined; } };
    const show = safe(() => initShow(api, demos));
    safe(() => initResets(api, demos));
    safe(() => initShare(demos));
    safe(() => initPrint(show, demos));
    safe(() => initDeepLinks(demos));
    safe(() => initTry(demos));
  }
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
