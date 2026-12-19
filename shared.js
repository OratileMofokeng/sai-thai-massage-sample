/* Sai Thai Massage sample: shared data for the website and the front desk.
   Everything lives in this browser's localStorage so the demo runs offline on localhost.
   Prices, durations, hours and client records are DEMO values, not the spa's real ones. */
(function () {
  const TZ = 'Africa/Johannesburg';
  const KEY = 'saithai.v1';
  const BUSINESS = {
    name: 'Sai Thai Massage',
    address: '1 Liebenberg Rd, Noordwyk, Midrand, 1687',
    phone: '074 874 5097',
    wa: '27748745097',
    facebook: 'https://www.facebook.com/saithaimassage.sai',
    instagram: 'https://www.instagram.com/saithaimassage',
  };
  const OPEN = 9 * 60, CLOSE = 20 * 60, STEP = 30, BUFFER = 15;
  const ROOMS = ['Room 1', 'Room 2', 'Room 3', 'Room 4'];

  const SERVICES = [
    { id: 'thai', name: 'Traditional Thai Massage', th: 'นวดแผนไทย', cat: 'restore', d: [60, 90, 120], p: { 60: 450, 90: 620, 120: 790 },
      blurb: 'Assisted stretches and rhythmic palm and thumb pressure along the energy lines.' },
    { id: 'stone', name: 'Hot Stone Massage', th: 'นวดหินร้อน', cat: 'relax', d: [60, 90], p: { 60: 520, 90: 690 },
      blurb: 'Warm, smooth stones glide over the body and rest where the tension sits.' },
    { id: 'herbal', name: 'Thai Herbal Massage', th: 'นวดประคบสมุนไพร', cat: 'relax', d: [60, 90], p: { 60: 500, 90: 660 },
      blurb: 'Warm herbal compresses pressed along the body, fragrant and deeply soothing.' },
    { id: 'foot', name: 'Traditional Foot Massage', th: 'นวดเท้า', cat: 'relax', d: [30, 60], p: { 30: 250, 60: 400 },
      blurb: 'Pressure points on the feet and lower legs. Light on the body, big on relief.' },
    { id: 'bns', name: 'Back, Neck and Shoulder', th: 'นวดคอ บ่า ไหล่', cat: 'relieve', d: [30, 45, 60], p: { 30: 280, 45: 350, 60: 420 },
      blurb: 'Focused work where desk days and long drives settle in.' },
    { id: 'aroma', name: 'Traditional Aroma Oil', th: 'นวดน้ำมันหอมระเหย', cat: 'relax', d: [60, 90], p: { 60: 480, 90: 650 },
      blurb: 'Long, flowing strokes with warm aromatic oil. The gentlest way in.' },
    { id: 'sport', name: 'Traditional Sport Massage', th: 'นวดนักกีฬา', cat: 'relieve', d: [60, 90], p: { 60: 500, 90: 680 },
      blurb: 'Deeper, firmer work for training load, tight legs and recovery days.' },
    { id: 'scrub', name: 'Full Body Scrub', th: 'ขัดผิว', cat: 'restore', d: [45, 60], p: { 45: 400, 60: 480 },
      blurb: 'A full exfoliation that leaves skin smooth and the body feeling light.' },
    { id: 'sauna', name: 'Full Body with Sauna', th: 'นวดตัวและซาวน่า', cat: 'restore', d: [90, 120], p: { 90: 750, 120: 900 }, sauna: true,
      blurb: 'Warm through in the sauna, then a full body massage while the muscles are loose.' },
    { id: 'cupping', name: 'Dry Cupping Therapy', th: 'ครอบแก้ว', cat: 'relieve', d: [30, 45], p: { 30: 300, 45: 380 },
      blurb: 'Gentle suction lifts and loosens tight tissue. Often paired with a back massage.' },
  ];
  const svc = id => SERVICES.find(s => s.id === id) || SERVICES[0];

  /* Body map zones, English and Thai (Thai labels to be checked by the team) */
  const ZONES = {
    'f-head': ['Head', 'ศีรษะ'], 'f-neck': ['Neck', 'คอ'], 'f-shoulders': ['Shoulders', 'ไหล่'], 'f-chest': ['Chest', 'หน้าอก'],
    'f-arms': ['Arms', 'แขน'], 'f-hands': ['Hands', 'มือ'], 'f-stomach': ['Stomach', 'ท้อง'], 'f-hips': ['Hips', 'สะโพก'],
    'f-legs': ['Front of legs', 'ขาด้านหน้า'], 'f-feet': ['Feet', 'เท้า'],
    'b-head': ['Back of head', 'ท้ายทอย'], 'b-neck': ['Back of neck', 'ต้นคอ'], 'b-shoulders': ['Shoulder blades', 'สะบัก'],
    'b-upper': ['Upper back', 'หลังส่วนบน'], 'b-lower': ['Lower back', 'หลังส่วนล่าง'], 'b-glutes': ['Glutes', 'ก้น'],
    'b-arms': ['Back of arms', 'แขนด้านหลัง'], 'b-legs': ['Back of legs', 'ขาด้านหลัง'], 'b-feet': ['Soles of feet', 'ฝ่าเท้า'],
  };
  const PRESSURE = { light: ['Light', 'เบา'], medium: ['Medium', 'ปานกลาง'], firm: ['Firm', 'แรง'] };
  const ISSUES = {
    back: ['Back pain', 'ปวดหลัง'], neck: ['Neck and shoulder tension', 'ปวดคอ บ่า ไหล่'], stress: ['Stress', 'เครียด'],
    sport: ['Sport recovery', 'ฟื้นฟูหลังออกกำลังกาย'], stiff: ['Stiffness', 'กล้ามเนื้อตึง'], head: ['Headaches', 'ปวดศีรษะ'],
    sleep: ['Poor sleep', 'นอนไม่หลับ'], relax: ['Just to relax', 'ผ่อนคลาย'],
  };
  const HEALTH = {
    preg: ['Pregnant', 'ตั้งครรภ์'], injury: ['Recent injury or surgery', 'บาดเจ็บหรือผ่าตัดเมื่อเร็วๆ นี้'],
    bp: ['High blood pressure', 'ความดันโลหิตสูง'], veins: ['Varicose veins', 'เส้นเลือดขอด'],
    skin: ['Sensitive skin or oil allergy', 'ผิวแพ้ง่าย หรือแพ้น้ำมัน'], none: ['None of these', 'ไม่มี'],
  };
  const TALK = { quiet: ['Quiet session, please', 'ขอเงียบ'], chat: ['Happy to chat', 'คุยได้'], any: ['Either is fine', 'อย่างไรก็ได้'] };
  const STATUS = {
    booked: 'Booked', confirmed: 'Confirmed', arrived: 'Arrived', insession: 'In session', done: 'Done', noshow: 'No-show', cancelled: 'Cancelled',
  };
  const active = b => b.status !== 'cancelled' && b.status !== 'noshow';

  /* Johannesburg time */
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  function jnb(d = new Date()) {
    const o = {}; fmt.formatToParts(d).forEach(p => (o[p.type] = p.value));
    return { date: `${o.year}-${o.month}-${o.day}`, min: (+o.hour % 24) * 60 + +o.minute };
  }
  const today = () => jnb().date;
  const nowMin = () => jnb().min;
  function addDays(ds, n) {
    const [y, m, d] = ds.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }
  const dayDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  const dateLabel = (ds, o = { weekday: 'short', day: 'numeric', month: 'short' }) =>
    new Date(ds + 'T12:00:00Z').toLocaleDateString('en-ZA', { timeZone: 'UTC', ...o });
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const money = n => 'R' + Number(n).toLocaleString('en-ZA').replace(/,/g, ' ');

  /* Availability */
  function overlaps(b, date, start, dur) {
    return b.date === date && active(b) && start < b.start + b.dur + BUFFER && b.start < start + dur + BUFFER;
  }
  function roomFree(list, date, room, start, dur, ignore) {
    return !list.some(b => b.id !== ignore && b.room === room && overlaps(b, date, start, dur));
  }
  function saunaFree(list, date, start, dur, ignore) {
    return !list.some(b => b.id !== ignore && svc(b.svc).sauna && overlaps(b, date, start, dur));
  }
  function freeRoom(list, date, svcId, start, dur, ignore) {
    if (start < OPEN || start + dur > CLOSE) return null;
    if (svc(svcId).sauna && !saunaFree(list, date, start, dur, ignore)) return null;
    return ROOMS.find(r => roomFree(list, date, r, start, dur, ignore)) || null;
  }
  function slots(list, date, svcId, dur) {
    const out = [], min = date === today() ? nowMin() + 30 : -1;
    for (let t = OPEN; t + dur <= CLOSE; t += STEP) {
      if (t < min) continue;
      let free = ROOMS.filter(r => roomFree(list, date, r, t, dur)).length;
      if (svc(svcId).sauna && !saunaFree(list, date, t, dur)) free = 0;
      out.push({ t, free });
    }
    return out;
  }

  /* Storage and live sync between the website tab and the dashboard tab */
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('saithai') : null;
  let cache = null;
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!s || s.v !== 1) s = { v: 1, bookings: [] };
    if (s.seededOn !== today()) {
      s.bookings = s.bookings.filter(b => !b.seed).concat(seed());
      s.seededOn = today();
      localStorage.setItem(KEY, JSON.stringify(s));
    }
    cache = s;
    return s;
  }
  function save(s) {
    cache = s;
    localStorage.setItem(KEY, JSON.stringify(s));
    if (bc) bc.postMessage('changed');
  }
  function onChange(fn) {
    let t;
    const go = () => { clearTimeout(t); t = setTimeout(() => { load(); fn(); }, 40); };
    window.addEventListener('storage', e => { if (e.key === KEY) go(); });
    if (bc) bc.onmessage = go;
  }
  function bookings() { return (cache || load()).bookings; }
  function upsert(b) {
    const s = cache || load();
    const i = s.bookings.findIndex(x => x.id === b.id);
    if (i >= 0) s.bookings[i] = b; else s.bookings.push(b);
    save(s);
    return b;
  }
  function resetDemo() {
    localStorage.removeItem(KEY);
    cache = null;
    save(load());
  }
  const uid = () => Math.random().toString(36).slice(2, 10);
  function newRef() {
    const used = new Set(bookings().map(b => b.ref));
    let r;
    do r = 'ST-' + (1000 + Math.floor(Math.random() * 9000)); while (used.has(r));
    return r;
  }

  /* Demo seed: built fresh each day around Johannesburg "now" */
  function rng(seedStr) {
    let h = 2166136261;
    for (const c of seedStr) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const CLIENTS = [
    ['Thandi Mokoena', '0821110231'], ['Pieter van Wyk', '0832204415'], ['Ayesha Khan', '0845530921'], ['Sipho Ndlovu', '0711843302'],
    ['Lerato Dlamini', '0726651180'], ['Megan Roberts', '0794402267'], ['Kabelo Tshabalala', '0617719034'], ['Naledi Sithole', '0603358821'],
    ['Ruan Botha', '0824476650'], ['Priya Naidoo', '0839902714'], ['Zanele Khumalo', '0765513398'], ['Johan Pretorius', '0812267745'],
    ['Fatima Patel', '0849912036'], ['Bongani Zulu', '0731184429'],
  ];
  const PREFS = [
    { focus: ['b-lower', 'b-upper'], avoid: ['f-stomach'], pressure: 'firm', issues: ['back'], talk: 'quiet', health: ['none'], notes: 'Sits at a desk all day. Lower back worst on the right side.' },
    { focus: ['b-neck', 'b-shoulders', 'f-shoulders'], avoid: [], pressure: 'medium', issues: ['neck', 'head'], talk: 'quiet', health: ['none'], notes: 'Tension headaches most afternoons.' },
    { focus: ['b-legs', 'f-legs', 'b-feet'], avoid: ['f-head'], pressure: 'firm', issues: ['sport'], talk: 'chat', health: ['none'], notes: 'Ran a half marathon on Sunday.' },
    { focus: ['f-feet', 'b-feet'], avoid: ['b-lower'], pressure: 'light', issues: ['relax', 'sleep'], talk: 'quiet', health: ['veins'], notes: 'Please keep it gentle around the calves.' },
    { focus: ['b-upper', 'b-shoulders'], avoid: ['b-legs'], pressure: 'medium', issues: ['stress', 'stiff'], talk: 'any', health: ['skin'], notes: 'Unscented oil if possible.' },
    { focus: ['b-lower', 'b-glutes'], avoid: ['f-stomach', 'b-lower'].slice(0, 1), pressure: 'light', issues: ['back'], talk: 'quiet', health: ['preg'], notes: 'Second trimester. Side-lying if possible.' },
    { focus: ['f-head', 'b-neck'], avoid: [], pressure: 'medium', issues: ['head', 'stress'], talk: 'quiet', health: ['none'], notes: '' },
    { focus: ['b-shoulders', 'f-arms', 'f-hands'], avoid: ['b-neck'], pressure: 'firm', issues: ['stiff'], talk: 'chat', health: ['injury'], notes: 'Neck injury last year. No cracking or twisting of the neck.' },
  ];
  const blankPrefs = () => ({ focus: [], avoid: [], pressure: 'medium', issues: [], issueOther: '', talk: 'any', health: [], healthOther: '', notes: '' });

  function seed() {
    const td = today(), now = nowMin(), r = rng(td);
    const out = [];
    const pick = a => a[Math.floor(r() * a.length)];
    const mk = (ci, date, start, room, svcId, dur, status, extra = {}) => {
      const c = CLIENTS[ci % CLIENTS.length];
      const prefs = JSON.parse(JSON.stringify(PREFS[ci % PREFS.length]));
      const back = dayDiff(date, td);
      const created = new Date(Date.now() - (Math.max(back, 0) * 864e5) - (2 + r() * 70) * 36e5).toISOString();
      out.push(Object.assign({
        id: uid(), ref: 'ST-' + (1000 + Math.floor(r() * 9000)), name: c[0], phone: c[1], email: '', svc: svcId, dur, date, start, room, status,
        source: pick(['Online', 'Online', 'Online', 'WhatsApp', 'Phone']), createdAt: created, prefs, briefGiven: status === 'done' || status === 'insession',
        reminded: null, first: false, seed: true,
      }, extra));
    };
    // History: completed visits over the past ~10 weeks
    CLIENTS.forEach((c, ci) => {
      const visits = 1 + Math.floor(r() * 3);
      for (let v = 0; v < visits; v++) {
        const ago = ci < 4 ? 32 + v * 21 + Math.floor(r() * 8) : 5 + v * 18 + Math.floor(r() * 12);
        const s = SERVICES[(ci + v) % SERVICES.length];
        const room = ROOMS[(ci + v) % 4];
        mk(ci, addDays(td, -ago), OPEN + 60 * (1 + ((ci * 3 + v) % 9)), room, s.id, s.d[0], 'done');
      }
    });
    // Today
    const plan = [
      [4, 570, 'Room 1', 'thai', 90], [5, 600, 'Room 2', 'bns', 60], [6, 660, 'Room 3', 'stone', 90], [7, 720, 'Room 1', 'aroma', 60],
      [8, 780, 'Room 2', 'sport', 60], [9, 810, 'Room 4', 'sauna', 90], [10, 870, 'Room 3', 'foot', 60], [11, 930, 'Room 1', 'herbal', 90],
      [12, 990, 'Room 2', 'cupping', 45], [13, 1050, 'Room 4', 'thai', 60], [1, 1110, 'Room 3', 'bns', 30],
    ];
    plan.forEach(([ci, st, room, s, dur], i) => {
      let status = 'confirmed';
      if (st + dur <= now) status = i === 3 ? 'noshow' : 'done';
      else if (st <= now) status = 'insession';
      else if (st - now <= 20) status = 'arrived';
      else if (i % 3 === 2) status = 'booked';
      mk(ci, td, st, room, s, dur, status, { briefGiven: status === 'done' || status === 'insession' || (status === 'arrived' && i % 2 === 0), first: i === 6 });
    });
    // Next six days
    const later = [
      [1, 0, 600, 'Room 1', 'bns', 45], [2, 0, 690, 'Room 2', 'stone', 90], [3, 0, 780, 'Room 3', 'thai', 60], [0, 0, 870, 'Room 1', 'sport', 60],
      [12, 0, 960, 'Room 4', 'sauna', 120], [5, 0, 1050, 'Room 2', 'aroma', 60],
      [8, 1, 630, 'Room 1', 'thai', 90], [9, 1, 840, 'Room 2', 'foot', 60], [10, 2, 720, 'Room 3', 'herbal', 60],
      [11, 3, 600, 'Room 1', 'cupping', 30], [6, 3, 900, 'Room 4', 'stone', 60], [7, 5, 660, 'Room 2', 'bns', 60],
    ];
    later.forEach(([ci, d, st, room, s, dur], i) => {
      mk(ci, addDays(td, d + 1), st, room, s, dur, i % 4 === 3 ? 'booked' : 'confirmed', {
        reminded: d === 0 && i % 2 === 0 ? new Date(Date.now() - 36e5).toISOString() : null, briefGiven: false,
      });
    });
    return out;
  }

  /* Body map SVG: two pebble-like figures (front and back) */
  const SHAPES = [
    ['head', '<ellipse cx="60" cy="24" rx="14" ry="17"/>'],
    ['neck', '<rect x="53" y="42" width="14" height="10" rx="4"/>'],
    ['shoulders', '<ellipse cx="37" cy="61" rx="13" ry="8"/><ellipse cx="83" cy="61" rx="13" ry="8"/>'],
    ['chest', '<rect x="41" y="56" width="38" height="35" rx="12"/>'],
    ['stomach', '<rect x="43" y="93" width="34" height="32" rx="11"/>'],
    ['hips', '<rect x="41" y="127" width="38" height="22" rx="10"/>'],
    ['arms', '<rect x="20" y="66" width="12" height="70" rx="6" transform="rotate(9 26 66)"/><rect x="88" y="66" width="12" height="70" rx="6" transform="rotate(-9 94 66)"/>'],
    ['hands', '<ellipse cx="15" cy="146" rx="6" ry="9"/><ellipse cx="105" cy="146" rx="6" ry="9"/>'],
    ['legs', '<rect x="42" y="151" width="16" height="106" rx="8"/><rect x="62" y="151" width="16" height="106" rx="8"/>'],
    ['feet', '<ellipse cx="50" cy="266" rx="9" ry="6"/><ellipse cx="70" cy="266" rx="9" ry="6"/>'],
  ];
  const SIDE = {
    f: { head: 'f-head', neck: 'f-neck', shoulders: 'f-shoulders', chest: 'f-chest', stomach: 'f-stomach', hips: 'f-hips', arms: 'f-arms', hands: 'f-hands', legs: 'f-legs', feet: 'f-feet' },
    b: { head: 'b-head', neck: 'b-neck', shoulders: 'b-shoulders', chest: 'b-upper', stomach: 'b-lower', hips: 'b-glutes', arms: 'b-arms', hands: null, legs: 'b-legs', feet: 'b-feet' },
  };
  function bodySVG(side, prefs, interactive) {
    const p = prefs || { focus: [], avoid: [] };
    const g = SHAPES.map(([k, s]) => {
      const z = SIDE[side][k];
      if (!z) return `<g class="z z-off">${s}</g>`;
      const st = p.focus.includes(z) ? 'focus' : p.avoid.includes(z) ? 'avoid' : '';
      const lab = ZONES[z][0];
      return `<g class="z" data-z="${z}" data-st="${st}"${interactive ? ` tabindex="0" role="button" aria-label="${lab}"` : ''}><title>${lab}</title>${s}</g>`;
    }).join('');
    return `<svg class="body-svg" viewBox="0 0 120 280" aria-label="${side === 'f' ? 'Front' : 'Back'} of body">${g}</svg>`;
  }

  /* WhatsApp and calendar helpers */
  const intlPhone = p => { const d = String(p).replace(/\D/g, ''); return d.startsWith('0') ? '27' + d.slice(1) : d; };
  const wa = (num, text) => `https://wa.me/${intlPhone(num)}?text=${encodeURIComponent(text)}`;
  function ics(b) {
    const s = svc(b.svc), d = b.date.replace(/-/g, '');
    const t = m => `${d}T${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`;
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sai Thai Massage//Booking//EN', 'BEGIN:VEVENT', `UID:${b.ref}@saithaimassage.co.za`,
      `DTSTART;TZID=Africa/Johannesburg:${t(b.start)}`, `DTEND;TZID=Africa/Johannesburg:${t(b.start + b.dur)}`,
      `SUMMARY:${s.name} at Sai Thai Massage`, `LOCATION:${BUSINESS.address.replace(/,/g, '\\,')}`,
      `DESCRIPTION:Booking ${b.ref}. Questions? WhatsApp ${BUSINESS.phone}.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  window.SAI = {
    TZ, BUSINESS, OPEN, CLOSE, STEP, BUFFER, ROOMS, SERVICES, svc, ZONES, PRESSURE, ISSUES, HEALTH, TALK, STATUS, active,
    jnb, today, nowMin, addDays, dayDiff, dateLabel, hm, money, slots, freeRoom, roomFree,
    load, save, onChange, bookings, upsert, resetDemo, uid, newRef, blankPrefs, bodySVG, wa, ics, esc, intlPhone,
  };
})();
