/* ==========================================================================
   KUZATUV VA XULQ-ATVOR (TZ 4.2.3.4 + 4.2.4.1) — kengaytirilgan sahifa.
   Kuzatuvdagi shaxsning harakatlari, aloqalari, kun tartibi va faolligidagi
   o'zgarishlarni bazaviy holat bilan solishtiradi, red flag'larni belgilaydi
   va tezkor-qidiruv ustuvorligi indeksini prognoz qiladi.
   Barcha ma'lumotlar to'qima.
   ========================================================================== */
var SRCS = function (a) { return '<span class="muted small" style="margin-right:2px">Manba:</span>' + a.map(SRC_TAG).join(''); };
var TZB = function (t) { return '<span class="tag tzb" data-tip="TZ talabi">' + icon('book', 11) + 'TZ ' + t + '</span>'; };
var WINFO = {};
function watchInfo(p) {
  if (WINFO[p.id]) return WINFO[p.id];
  var R = prng(hashCode('w' + p.id)), ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); }, pick = function (a) { return a[Math.floor(R() * a.length)]; }, cl = function (v) { return Math.max(3, Math.min(97, Math.round(v))); };
  var I = personInfo(p), hi = p.score >= 67, mid = p.score >= 45, reg = D.RG[p.region];
  var day = ri(12, 84), start = new Date(D.NOW.getTime() - day * 864e5);
  var W = {
    permit: 'TQ-' + ri(120, 980) + '/26', start: dmy(start), day: day, len: 90, officer: pick(D.OFFICERS), prosecutor: reg.short + ' prokuraturasi nazoratida',
    prio: cl(p.score + ri(-6, 9)), delta30: ri(hi ? 4 : -6, hi ? 14 : 6)
  };
  var t = p.trend; W.verdict = t[11] - t[8] > 6 ? ['Xavotirli yo\'nalish', 'red', 'up'] : t[11] - t[8] >= 0 ? ["O'zgaruvchan", 'amber', 'up'] : ['Barqaror', 'green', 'down'];
  // Xulq-atvor o'lchovlari: bazaviy (90 kun) va joriy (14 kun)
  var dims = ['Harakatchanlik', 'Tungi faollik', 'Aloqalar soni', 'Yangi aloqalar', 'Moliyaviy faollik', 'Onlayn faollik'];
  W.radar = dims.map(function (d, i) { var b = ri(25, 55), up = (hi ? ri(8, 38) : mid ? ri(-4, 22) : ri(-12, 10)) * (i === 1 || i === 3 ? 1.2 : 1); return { k: d, base: b, cur: cl(b + up) }; });
  // Odatiy joylar va GPS marshrut (sxematik xarita koordinatalari)
  var spots = [['Uy', 'grid', p.district], ['Ish joyi', 'workflow', pick(reg.d)], ['Choyxona', 'msg', pick(reg.d)], ['Bozor', 'layers', pick(reg.d)], ['Avtovokzal', 'car', pick(reg.d)], ['Sport zal', 'activity', pick(reg.d)], ['Garajlar hududi', 'mapPin2', pick(reg.d)], ['Mehmonxona', 'calendar', pick(reg.d)]];
  var share = [ri(48, 66), ri(12, 22), ri(4, 10), ri(3, 8)], used = [0, 1, 2, 3];
  W.places = used.map(function (i, k) { var x = 90 + R() * 460, y = 60 + R() * 280; return { name: spots[i][0], ic: spots[i][1], area: spots[i][2], pct: share[k], visits: ri(k ? 3 : 20, k ? 18 : 30), x: x, y: y, isNew: false }; });
  var nNew = hi ? ri(2, 3) : mid ? ri(1, 2) : ri(0, 1);
  for (var n = 0; n < nNew; n++) { var sp = spots[4 + n]; W.places.push({ name: sp[0], ic: sp[1], area: sp[2], pct: ri(1, 4), visits: ri(1, 4), x: 60 + R() * 520, y: 50 + R() * 300, isNew: true, night: R() < 0.6, first: dmy(new Date(D.NOW.getTime() - ri(1, 12) * 864e5)) }); }
  var home = W.places[0], route = [[home.x, home.y]];
  W.places.slice(1).forEach(function (pl) { route.push([(route[route.length - 1][0] + pl.x) / 2 + (R() - .5) * 40, (route[route.length - 1][1] + pl.y) / 2 + (R() - .5) * 40]); route.push([pl.x, pl.y]); });
  route.push([home.x, home.y]); W.route = route;
  W.km = ri(hi ? 60 : 25, hi ? 180 : 90); W.kmBase = Math.round(W.km / (1 + (hi ? ri(30, 90) : ri(-10, 30)) / 100));
  // Kun tartibi: 7×24 joriy hafta va bazaviy farqi
  W.diff = Array.from({ length: 7 }, function (_, d) { return Array.from({ length: 24 }, function (_, h) { var night = h < 5 || h >= 23, v = (R() - .5) * 6; if (night && hi && R() < 0.35) v += ri(5, 12); if (!night && h >= 9 && h <= 17 && R() < 0.2) v -= ri(3, 8); return Math.round(v); }); });
  W.nightPct = Math.round(p.activity.slice(0, 5).concat(p.activity.slice(22)).reduce(function (a, b) { return a + b; }, 0) / p.activity.reduce(function (a, b) { return a + b; }, 0) * 100);
  // Aloqalar doirasi
  var kinds = [['Qarindosh', '#14A39A'], ['Telefon aloqa', '#94A3B8'], ['Sudlangan shaxs', '#E5484D'], ['Yangi aloqa', '#E0A21B'], ['Qidiruvdagi shaxs', '#B91C1C']];
  W.contacts = I.fam.filter(function (f) { return !f.minor && f.rel !== "Bog'liq shaxs"; }).slice(0, 3).map(function (f) { return { name: f.name, rel: f.rel, kind: 0, photo: f.photo, freq: ri(8, 40), since: '—' }; });
  var cn = ri(2, 3); for (var c = 0; c < cn; c++) W.contacts.push({ name: pick(['Karimov', 'Ortiqov', 'Saidov', 'Boboyev', 'Usmonov']) + ' ' + pick(['Anvar', 'Botir', 'Laziz', 'Sanjar']), rel: pick(['Hamkasb', 'Do\'sti', 'Qo\'shni']), kind: 1, photo: null, freq: ri(4, 25), since: '—' });
  if (p.factors.some(function (f) { return /Sudlanganlar/.test(f.k); }) || hi) W.contacts.push({ name: pick(['Xolmatov', 'Tojiyev', 'Sharipov']) + ' ' + pick(['Islom', 'Rustam', 'Eldor']), rel: 'Muqaddam sudlangan (JK 169-m.)', kind: 2, photo: null, freq: ri(3, 12), since: '2025' });
  for (var nc = 0; nc < p.newContacts && nc < 3; nc++) W.contacts.push({ name: R() < 0.5 ? pick(['Zokirov', 'Aliyev', 'Nazarov']) + ' ' + pick(['Javlon', 'Doniyor', 'Sardor']) : null, num: '+998 ' + pick(['33', '88', '95']) + ' •••-••-' + ri(10, 99), rel: "Ro'yxatdan o'tmagan SIM / yangi aloqa", kind: 3, photo: null, freq: ri(2, 9), since: dmy(new Date(D.NOW.getTime() - ri(1, 14) * 864e5)) });
  if (p.factors.some(function (f) { return /Qidiruvdagi/.test(f.k); })) W.contacts.push({ name: I.fam.filter(function (f) { return f.rel === "Bog'liq shaxs"; }).map(function (f) { return f.name; })[0] || 'Ortiqov Sanjar', rel: 'Qidiruvda', kind: 4, photo: null, freq: ri(2, 6), since: '2026' });
  var seenN = {}; W.contacts = W.contacts.filter(function (c) { var k = c.name || c.num; if (seenN[k]) return false; seenN[k] = 1; return true; });
  W.kinds = kinds;
  // Red flags (TZ 4.2.4.1)
  var sig = function (on, txt) { return on ? ['found', txt] : R() < 0.25 ? ['check', "So'rov yuborilgan, javob kutilmoqda"] : ['clear', "Belgi yo'q · oxirgi tekshiruv 01.12 " + p2(ri(6, 10)) + ':' + p2(ri(0, 59))]; };
  W.flags = [
    { k: "Radikal guruhlar bilan bog'liqlik", src: 'OSINT segmenti, aloqalar grafi', s: sig(hi && R() < 0.3, 'Yopiq Telegram guruhiga a\'zo (OSINT, 2 hafta oldin)') },
    { k: "Aloqa faolligining to'satdan uzilishi", src: 'Mobil operator (billing)', s: sig(p.triggers.some(function (x) { return /uzilishi/.test(x.k); }), '48 soat davomida mobil faollik yo\'q') },
    { k: "Rejasiz ko'chish / odatiy hududdan chiqish", src: '"Xavfsiz shahar", geolokatsiya', s: sig(p.triggers.some(function (x) { return x.k === 'Hudud'; }) || nNew >= 2, nNew + ' ta yangi joy, ' + (W.places.filter(function (x) { return x.isNew && x.night; }).length) + ' tasi tungi vaqtda') },
    { k: 'Yangi shubhali aloqalar', src: 'Aloqalar grafi, IMEI reyestri', s: sig(p.newContacts >= 3, p.newContacts + " ta yangi aloqa, shundan ro'yxatdan o'tmagan SIM bor") },
    { k: "Moliyaviy faollikdagi shubhali o'zgarish", src: 'Bank (sanksiya asosida), Soliq', s: sig(W.radar[4].cur - W.radar[4].base > 18, 'Naqd yechib olish 2.4× oshgan (14 kun)') },
    { k: "Huquqiy holatdagi o'zgarish", src: 'Sud, MIB, IIV', s: sig(R() < 0.2, 'MIB: yangi ijro ishi ochilgan') }
  ];
  // O'xshash profillar (anonim)
  var tot = ri(36, 74);
  W.similar = { total: tot, offPct: Math.min(48, Math.round(p.score * 0.35 + ri(-5, 5))), items: [0, 1, 2].map(function (i) { return { id: 'A-' + ri(1000, 9999), sim: ri(78, 93) - i * 4, months: ri(6, 24), out: pick(i === 0 && hi ? ['6 oy ichida takroriy huquqbuzarlik (JK 169-m.)', 'Profilaktik choralardan keyin barqarorlashgan'] : ['Profilaktik choralardan keyin barqarorlashgan', 'Ishga joylashgan, hisobdan chiqarilgan', '12 oy ichida huquqbuzarlik qayd etilmagan', 'Ma\'muriy huquqbuzarlik (MJtK 183-m.)']) }; }) };
  // Prognoz (4 hafta)
  var hist = []; var v = W.prio - ri(4, 12); for (var h = 0; h < 8; h++) { v = cl(v + (W.prio - v) * 0.3 + (R() - .5) * 5); hist.push(v); } hist[7] = W.prio;
  var slope = hi ? ri(1, 3) : mid ? ri(-1, 2) : ri(-3, 0), fc = [W.prio]; for (var f = 1; f <= 4; f++) fc.push(cl(W.prio + slope * f + (R() - .5) * 3));
  W.hist = hist; W.fc = fc;
  // Tadbirlar rejasi
  W.plan = [['Profilaktik suhbat (uchastka inspektori)', dmy(new Date(D.NOW.getTime() + ri(1, 5) * 864e5)), 'Rejalashtirilgan', 'p-blue'], ['Yangi aloqalarni tekshirish (so\'rov-javob)', dmy(new Date(D.NOW.getTime() + ri(2, 7) * 864e5)), 'Ijroda', 'p-amber'], ['Ruxsatnoma muddatini ko\'rib chiqish', dmy(new Date(start.getTime() + 85 * 864e5)), 'Kutilmoqda', 'p-gray']];
  if (p.factors.some(function (x) { return /Ishsizlik/.test(x.k); })) W.plan.splice(1, 0, ['Bandlik markaziga yo\'naltirish', dmy(new Date(D.NOW.getTime() + ri(3, 10) * 864e5)), 'Rejalashtirilgan', 'p-blue']);
  WINFO[p.id] = W; return W;
}

/* ---------------- Vizual elementlar ---------------- */
function radarSvg(rows, color) {
  var cx = 150, cy = 132, R0 = 98, n = rows.length, s = '';
  var pt = function (i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R0 * v / 100, cy + Math.sin(a) * R0 * v / 100]; };
  [25, 50, 75, 100].forEach(function (g) { s += '<polygon points="' + rows.map(function (_, i) { return pt(i, g).join(','); }).join(' ') + '" fill="none" stroke="var(--line-2)" stroke-width="1"/>'; });
  rows.forEach(function (r, i) { var e = pt(i, 100), l = pt(i, 122); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '" stroke="var(--line-2)"/><text x="' + l[0] + '" y="' + (l[1] + 4) + '" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-2)" font-family="inherit">' + esc(r.k) + '</text>'; });
  s += '<polygon points="' + rows.map(function (r, i) { return pt(i, r.base).join(','); }).join(' ') + '" fill="rgba(148,163,184,.18)" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 4"/>';
  s += '<polygon points="' + rows.map(function (r, i) { return pt(i, r.cur).join(','); }).join(' ') + '" fill="' + color + '" fill-opacity=".22" stroke="' + color + '" stroke-width="2.5"/>';
  rows.forEach(function (r, i) { var q = pt(i, r.cur); s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4.5" fill="' + color + '" stroke="var(--card)" stroke-width="2" data-tip="' + esc(r.k + '\nBazaviy: ' + r.base + ' → joriy: ' + r.cur) + '"/>'; });
  return '<svg viewBox="0 0 300 270" style="width:100%;max-width:380px;display:block;margin:0 auto;overflow:visible">' + s + '</svg>';
}
function diffHeat(m) {
  var mx = Math.max.apply(0, m.map(function (r) { return Math.max.apply(0, r.map(Math.abs)); })) || 1;
  var h = '<div class="hgrid" style="grid-template-columns:30px repeat(24,minmax(0,1fr))"><div></div>' + Array.from({ length: 24 }, function (_, i) { return '<div class="hx">' + (i % 3 === 0 ? p2(i) : '') + '</div>'; }).join('');
  m.forEach(function (row, r) { h += '<div class="hy">' + D.WDAYS[r] + '</div>' + row.map(function (v, c) { var a = (0.08 + Math.abs(v) / mx * 0.85).toFixed(2), col = v > 1 ? 'rgba(229,72,77,' + a + ')' : v < -1 ? 'rgba(47,107,240,' + a + ')' : 'var(--card-2)'; return '<div class="hc" style="background:' + col + '" data-tip="' + esc(D.WDAYS[r] + ', ' + p2(c) + ':00\n' + (v > 1 ? 'Odatdagidan faolroq (+' + v + ')' : v < -1 ? 'Odatdagidan sust (' + v + ')' : 'Odatiy holat')) + '"></div>'; }).join(''); });
  return h + '</div>';
}
function egoPhoto(p, W) {
  var w = 460, h = 300, cx = 230, cy = 150, n = W.contacts.length, s = '<defs>';
  var nodes = W.contacts.map(function (c, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n, r = c.kind === 3 ? 128 : 104; return { c: c, x: cx + Math.cos(a) * r * 1.45, y: cy + Math.sin(a) * r * 0.95, id: 'eg' + (++_pid) }; });
  nodes.forEach(function (o) { s += '<clipPath id="' + o.id + '"><circle cx="' + o.x.toFixed(0) + '" cy="' + o.y.toFixed(0) + '" r="18"/></clipPath>'; });
  var me = 'eg' + (++_pid); s += '<clipPath id="' + me + '"><circle cx="' + cx + '" cy="' + cy + '" r="32"/></clipPath></defs>';
  nodes.forEach(function (o) { var k = W.kinds[o.c.kind]; s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + o.x.toFixed(0) + '" y2="' + o.y.toFixed(0) + '" stroke="' + k[1] + '" stroke-width="' + (1 + o.c.freq / 12).toFixed(1) + '"' + (o.c.kind === 3 ? ' stroke-dasharray="5 4"' : '') + ' opacity=".8"/>'; });
  nodes.forEach(function (o) {
    var k = W.kinds[o.c.kind], x = o.x.toFixed(0), y = o.y.toFixed(0), lbl = o.c.name ? o.c.name.split(' ')[1] + ' ' + o.c.name[0] + '.' : o.c.num.slice(-8);
    s += '<g data-tip="' + esc((o.c.name || o.c.num) + '\n' + o.c.rel + '\nAloqalar: ' + o.c.freq + ' ta' + (o.c.since !== '—' ? '\nBirinchi qayd: ' + o.c.since : '')) + '"><circle cx="' + x + '" cy="' + y + '" r="21" fill="' + k[1] + '"/>' + (o.c.photo ? '<image href="' + o.c.photo + '" x="' + (o.x - 18).toFixed(0) + '" y="' + (o.y - 22).toFixed(0) + '" width="36" height="45" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + o.id + ')"/>' : '<circle cx="' + x + '" cy="' + y + '" r="18" fill="var(--card)"/><text x="' + x + '" y="' + (o.y + 4).toFixed(0) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + k[1] + '" font-family="inherit">' + (o.c.name ? esc(o.c.name.split(' ')[1][0] + o.c.name[0]) : '?') + '</text>') +
      '<text x="' + x + '" y="' + (o.y + 36).toFixed(0) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-2)" font-family="inherit" style="paint-order:stroke;stroke:var(--card);stroke-width:3px">' + esc(lbl) + '</text></g>';
  });
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="36" fill="' + LVL[lvl(p.score)].c + '"/>' + (PFACE[p.id] ? '<image href="' + PFACE[p.id] + '" x="' + (cx - 32) + '" y="' + (cy - 38) + '" width="64" height="80" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + me + ')"/>' : '');
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;overflow:visible">' + s + '</svg>';
}

/* ---------------- Sahifa ---------------- */
P.watch = {
  g: 'persons', title: 'Kuzatuv va xulq-atvor', ic: 'eye',
  sub: "Kuzatuvdagi shaxsning harakatlari, aloqalari va kun tartibidagi o'zgarishlarni bazaviy holat bilan solishtirib, xavf signallari va ustuvorlik prognozini beradi (TZ 4.2.3.4, 4.2.4.1)",
  sections: [['wsel', 'Kuzatuvdagilar'], ['wp', 'Profil'], ['wk', "Ko'rsatkichlar"], ['wmap', 'Harakat xaritasi'], ['wrad', "Xulq-atvor o'zgarishi"], ['wtr', 'Triggerlar'], ['wflag', 'Xavf signallari'], ['wday', 'Kun tartibi'], ['wego', 'Aloqalar doirasi'], ['wsim', "O'xshash profillar"], ['wfc', 'Prognoz'], ['wplan', 'Tadbirlar rejasi']],
  render: function () {
    var list = D.persons.filter(function (p) { return p.cat === 'watch'; }), p = list.filter(function (x) { return x.id === S.watchId; })[0] || list[0]; S.watchId = p.id;
    var W = watchInfo(p), I = personInfo(p), L = LVL[lvl(p.score)], vt = W.verdict, newPl = W.places.filter(function (x) { return x.isNew; });
    var found = W.flags.filter(function (f) { return f.s[0] === 'found'; }).length;
    var carousel = '<section class="card" id="sec-wsel"><div class="wcar">' + list.map(function (x) { var w = watchInfo(x); return '<button class="wcard ' + (x.id === p.id ? 'on' : '') + '" data-watch="' + x.id + '"><div class="wcard-ph">' + photoBox(PFACE[x.id], x.name, 46) + '<i style="background:' + LVL[lvl(x.score)].c + '">' + x.score + '</i></div><div style="min-width:0;text-align:left"><b>' + esc(x.name) + '</b><span><i class="dot" style="background:var(--' + (w.verdict[1] === 'amber' ? 'amber' : w.verdict[1]) + ')"></i>' + esc(w.verdict[0]) + '</span><span class="muted">' + w.day + '/' + w.len + ' kun</span></div></button>'; }).join('') + '</div></section>';
    var hero = '<section class="card whero" id="sec-wp" style="--rc:' + L.c + '"><div class="whero-ph">' + (PFACE[p.id] ? '<img src="' + PFACE[p.id] + '" alt="">' : avatar(p.name, 190)) + '<span class="live">' + icon('radio', 12) + ' KUZATUVDA</span></div>' +
      '<div class="whero-main"><div class="row" style="gap:6px">' + pill('Ruxsatnoma ' + W.permit, 'p-navy', true) + revPill(p.status) + '<span class="pill p-' + vt[1] + '">' + icon(vt[2], 12) + ' ' + esc(vt[0]) + '</span></div><h2>' + esc(p.name) + '</h2><div class="muted small">' + p.id + ' · ' + p.age + ' yosh · ' + esc(D.RG[p.region].short + ', ' + p.district) + ' · ' + esc(I.work) + '</div>' +
      '<div class="wprog"><div class="row small"><b>Kuzatuv muddati</b><span class="sp"></span><span class="muted">' + W.start + ' dan · ' + W.day + ' / ' + W.len + ' kun</span></div><div class="bar" style="height:8px;margin-top:6px"><i style="width:' + (W.day / W.len * 100) + '%;background:' + (W.day > 80 ? '#E5484D' : 'var(--pri)') + '"></i></div></div>' +
      '<div class="wfacts"><div><span>Mas\'ul xodim</span><b>' + esc(W.officer) + '</b></div><div><span>Nazorat</span><b>' + esc(W.prosecutor) + '</b></div><div><span>Oxirgi qayd</span><b>' + I.seen[0].date.slice(0, 5) + ' ' + I.seen[0].time + ' · ' + esc(I.seen[0].place.split(',')[0]) + '</b></div><div><span>Telefon</span><b>' + I.phone + '</b></div></div></div>' +
      '<div class="whero-g"><div class="small muted b" style="text-align:center">USTUVORLIK INDEKSI</div>' + gauge(W.prio) + '<div class="small" style="text-align:center">Xavf balli: <b style="color:' + L.c + '">' + p.score + '</b> · 30 kunda <b class="' + (W.delta30 > 0 ? 't-red' : 't-green') + '">' + (W.delta30 > 0 ? '+' : '') + W.delta30 + '</b></div></div></section>';
    var kp = '<div class="mini-kpis wk" id="sec-wk">' + miniKpi('route', W.km + ' km', 'yurgan masofa / 7 kun (odatda ' + W.kmBase + ')', W.km > W.kmBase * 1.3 ? 'red' : 'blue') + miniKpi('pin', newPl.length, 'yangi joy', newPl.length ? 'amber' : 'green') + miniKpi('share', p.newContacts, 'yangi aloqa', p.newContacts >= 3 ? 'red' : 'amber') + miniKpi('moon', W.nightPct + '%', 'tungi faollik', W.nightPct > 25 ? 'purple' : 'teal') + miniKpi('zap', p.triggers.length, 'trigger (30 kun)', 'orange') + miniKpi('alert', found + ' / 6', 'red flag aniqlangan', found ? 'red' : 'green') + '</div>';
    var mapCard = card({ id: 'wmap', ic: 'map', title: 'Harakat xaritasi', sub: "GPS · so'nggi 7 kun", right: SRCS(['"Xavfsiz shahar"', 'Mobil operator (geolokatsiya)']), body: cityMap({ labels: p.region === 'TSH', hot: [], routes: [{ pts: W.route, color: L.c, w: 3, tip: '7 kunlik marshrut · ' + W.km + ' km' }], points: W.places.map(function (pl, i) { return { x: pl.x, y: pl.y, r: i === 0 ? 9 : pl.isNew ? 7.5 : 6.5, color: i === 0 ? '#0E1A3A' : pl.isNew ? '#E5484D' : '#2F6BF0', tip: pl.name + ' · ' + pl.area + '\n' + pl.visits + ' marta · vaqtning ' + pl.pct + '%' + (pl.isNew ? '\nYANGI JOY · birinchi: ' + pl.first + (pl.night ? ' (tungi)' : '') : '') }; }) }) +
      '<div class="wplaces">' + W.places.map(function (pl, i) { return '<div class="wpl' + (pl.isNew ? ' new' : '') + '"><div class="lbl-ic" style="' + (pl.isNew ? 'background:var(--red-soft);color:var(--red)' : i === 0 ? 'background:var(--navy);color:#fff' : '') + '">' + icon(pl.ic, 14) + '</div><div style="min-width:0;flex:1"><b>' + esc(pl.name) + '</b> <span class="muted small">· ' + esc(pl.area) + '</span><div class="row" style="gap:6px;flex-wrap:nowrap">' + bar(pl.pct, 70, pl.isNew ? '#E5484D' : '#2F6BF0') + '<span class="small b">' + pl.pct + '%</span></div></div>' + (pl.isNew ? pill(pl.night ? 'Yangi · tunda' : 'Yangi', 'p-red') : '') + '</div>'; }).join('') + '</div>',
      foot: legend([{ c: '#0E1A3A', t: 'Uy' }, { c: '#2F6BF0', t: 'Odatiy joylar' }, { c: '#E5484D', t: 'Yangi joylar' }]) + '<span class="sp"></span>Manba: "Xavfsiz shahar", mobil operator (so\'rov-javob)' });
    var radCard = card({ id: 'wrad', ic: 'target', title: "Xulq-atvor o'zgarishi", sub: 'bazaviy (90 kun) ↔ joriy (14 kun)', right: SRCS(['Mobil operator (billing)', 'Bank (sanksiya)', 'OSINT segmenti']), body: radarSvg(W.radar, L.c) + legend([{ c: '#94A3B8', t: 'Bazaviy holat', line: 1 }, { c: L.c, t: 'Joriy holat', line: 1 }]) +
      '<div class="wdims">' + W.radar.map(function (r) { var d = r.cur - r.base; return '<div><span>' + esc(r.k) + '</span><b class="' + (d > 15 ? 't-red' : d < -5 ? 't-green' : '') + '">' + (d > 0 ? '+' : '') + d + '</b></div>'; }).join('') + '</div>' +
      '<div class="note ' + (vt[1] === 'green' ? '' : 'warn') + '" style="margin-top:12px">' + icon('sparkles', 16) + '<div><b>SI xulosasi:</b> ' + (vt[1] === 'red' ? 'tungi faollik va yangi aloqalar bazaviy holatdan sezilarli oshgan — xulq-atvor yo\'nalishi xavotirli tomonga o\'zgarmoqda.' : vt[1] === 'amber' ? "ayrim ko'rsatkichlar o'zgargan, lekin umumiy yo'nalish hali aniq emas — kuzatuvni davom ettirish tavsiya etiladi." : "ko'rsatkichlar bazaviy holatga yaqin, xulq-atvor barqaror.") + '</div></div>' });
    var trCard = card({ id: 'wtr', ic: 'zap', title: 'Real vaqt triggerlari', sub: p.triggers.length + ' ta', right: SRCS(['"Xavfsiz shahar"', 'Qidiruvdagi shaxslar', 'Mobil operator']), body: '<div class="wtl">' + p.triggers.map(function (t) { return '<div class="wtl-i ' + t.lvl + '"><div class="wtl-d"></div><div class="grow"><div class="row" style="gap:6px"><b>' + esc(t.k) + '</b><span class="sp"></span><span class="small muted">' + t.t + '</span></div><p class="small" style="color:var(--text-2)">' + esc(t.d) + '</p></div></div>'; }).join('') + '</div><div class="small muted" style="margin-top:8px">Manbalar real vaqt yoki "so\'rov-javob" rejimida keladi. Har bir trigger mas\'ul xodimga avtomatik yuboriladi.</div>' });
    var STF = { found: ['Aniqlandi', 'p-red', 'alert'], check: ['Tekshirilmoqda', 'p-amber', 'clock'], clear: ['Aniqlanmadi', 'p-green', 'check'] };
    var flCard = card({ id: 'wflag', ic: 'flame', title: 'Xavf signallari (red flags)', sub: found + ' ta aniqlangan', right: SRCS(['OSINT', 'Bank', 'MIB', 'Sud']), body: '<div class="wflags">' + W.flags.map(function (f) { var st = STF[f.s[0]]; return '<div class="wfl ' + f.s[0] + '"><div class="a-ic ' + (f.s[0] === 'found' ? 'red' : f.s[0] === 'check' ? 'amber' : 'green') + '" style="width:30px;height:30px">' + icon(st[2], 14) + '</div><div class="grow"><b>' + esc(f.k) + '</b><div class="small" style="color:var(--text-2)">' + esc(f.s[1]) + '</div><div class="small muted">' + icon('db', 11) + ' ' + esc(f.src) + '</div></div>' + pill(st[0], st[1]) + '</div>'; }).join('') + '</div>' });
    var dayCard = card({ id: 'wday', ic: 'clock', title: "Kun tartibidagi o'zgarish", sub: 'joriy hafta ↔ odatiy kun tartibi', right: SRCS(['Mobil operator (billing)', '"Xavfsiz shahar"']), body: diffHeat(W.diff) + '<div class="row" style="margin-top:10px">' + legend([{ c: 'rgba(229,72,77,.8)', t: 'Odatdagidan faolroq' }, { c: 'rgba(47,107,240,.8)', t: 'Odatdagidan sust' }]) + '</div>' +
      '<div class="b small" style="margin:14px 0 4px">Sutkalik faollik (30 kun)</div>' + vbars({ labels: Array.from({ length: 24 }, function (_, i) { return p2(i); }), values: p.activity, xEvery: 3, h: 170, color: function (v, i) { return i >= 22 || i <= 4 ? '#8B5CF6' : '#EE6A1F'; } }) });
    var egoCard = card({ id: 'wego', ic: 'share', title: 'Aloqalar doirasi', sub: W.contacts.length + ' ta asosiy aloqa', right: SRCS(['Aloqalar grafi', 'FHDYo', 'IMEI reyestri', 'Sudlanganlik (IIV)']), body: egoPhoto(p, W) + legend(W.kinds.map(function (k) { return { c: k[1], t: k[0] }; })) +
      '<div class="wct">' + W.contacts.map(function (c) { var k = W.kinds[c.kind]; return '<div class="topc" style="cursor:default">' + (c.photo ? photoBox(c.photo, c.name, 30) : '<div class="avatar" style="width:30px;height:38px;border-radius:9px;background:' + k[1] + ';font-size:11px">' + (c.name ? esc(c.name.split(' ')[1][0] + c.name[0]) : '?') + '</div>') + '<div style="min-width:0;flex:1"><b class="small">' + esc(c.name || c.num) + '</b><div class="small muted">' + esc(c.rel) + (c.since !== '—' ? ' · ' + c.since + ' dan' : '') + '</div></div><span class="small b">' + c.freq + '</span></div>'; }).join('') + '</div>' });
    var simCard = card({ id: 'wsim', ic: 'layers', title: "O'xshash profillar bilan solishtirish", sub: 'anonimlashtirilgan', right: SRCS(['Profilaktika reestri', 'Sudlanganlik (IIV)', 'Jinoyatlar bazasi']), body: '<div class="wsim-top"><div class="ring" style="--v:' + W.similar.offPct + ';--c:#E0A21B"><div>' + W.similar.offPct + '%</div></div><div class="small">Tizimdagi <b>' + W.similar.total + '</b> ta o\'xshash profilning <b>' + W.similar.offPct + '%</b>ida 6 oy ichida takroriy huquqbuzarlik qayd etilgan. Qolganlarida profilaktik choralar natija bergan.</div></div>' +
      '<div class="stack" style="gap:8px;margin-top:12px">' + W.similar.items.map(function (x) { return '<div class="wsim"><div class="mono b">' + x.id + '</div><div class="grow small">' + esc(x.out) + '<div class="muted">kuzatuv: ' + x.months + ' oy</div></div><div style="width:120px">' + '<div class="small muted">O\'xshashlik</div><div class="barcell" style="min-width:0">' + bar(x.sim, 100, '#8B5CF6') + '<b>' + x.sim + '%</b></div></div></div>'; }).join('') + '</div><div class="small muted" style="margin-top:8px">Profillar shaxsi oshkor qilinmaydi — faqat statistik taqqoslash uchun.</div>' });
    var fcCard = card({ id: 'wfc', ic: 'activity', title: 'Ustuvorlik indeksi prognozi', sub: '8 hafta + 4 hafta prognoz', right: SRCS(['SI modeli (ichki server)']), body: lineChart({ labels: ['−7h', '−6h', '−5h', '−4h', '−3h', '−2h', '−1h', 'Joriy', '+1h', '+2h', '+3h', '+4h'], h: 210, min: 0, max: 100, threshold: 67, forecastFrom: 7, series: [{ name: 'Indeks', values: W.hist.concat([null, null, null, null]), color: L.c, dots: 1 }, { name: 'Prognoz', values: [null, null, null, null, null, null, null].concat(W.fc), color: '#8B5CF6', dash: '6 5', dots: 1 }] }) +
      '<div class="b small" style="margin:12px 0 8px">Keyingi 30 kun ssenariylari</div>' + hbars(p.scenario.map(function (s, i) { return { k: s.k, v: s.p, fv: s.p + '%', color: ['#16A36A', '#E0A21B', '#E5484D'][i] }; }), { max: 100 }) });
    var planCard = card({ id: 'wplan', ic: 'calendar', title: 'Tadbirlar rejasi', right: '<button class="btn btn-sm btn-soft" data-act="wPlanAdd">' + icon('plus', 14) + ' Tadbir qo\'shish</button>', flush: 1, body: table([{ t: 'Tadbir' }, { t: 'Muddat' }, { t: 'Holat' }], (S.wPlan && S.wPlan[p.id] || []).concat(W.plan).map(function (x) { return '<tr><td><b>' + esc(x[0]) + '</b></td><td class="nowrap">' + x[1] + '</td><td>' + pill(x[2], x[3]) + '</td></tr>'; })) });
    return pageHead(this, '<button class="btn" data-act="person" data-id="' + p.id + '">' + icon('user', 16) + ' To\'liq profil</button><button class="btn btn-pri" data-act="export" data-f="PDF">' + icon('download', 16) + ' Tahliliy hisobot</button>') +
      carousel + hero + kp + '<div class="g g-21">' + mapCard + radCard + '</div><div class="g g-11">' + trCard + flCard + '</div><div class="g g-11">' + dayCard + egoCard + '</div><div class="g g-11">' + simCard + fcCard + '</div>' + planCard +
      '<div class="note">' + icon('scale', 18) + '<div><b>Huquqiy asos:</b> kuzatuv "Tezkor-qidiruv faoliyati to\'g\'risida"gi Qonunga muvofiq, ruxsatnoma va prokuror nazorati ostida olib boriladi. Ko\'rsatkichlar tahliliy xarakterga ega; har qanday chora mas\'ul xodim qarori bilan ko\'riladi (TZ 4.1.14). Sahifani ko\'rish audit jurnaliga yoziladi.</div></div>';
  },
  click: function (e) { var w = e.target.closest('[data-watch]'); if (w) { S.watchId = w.dataset.watch; addAudit("Kuzatuv profilini ko'rdi", S.watchId); rerender(); return true; } },
  act: function (a) {
    if (a === 'wPlanAdd') { var id = S.watchId; S.wPlan = S.wPlan || {}; (S.wPlan[id] = S.wPlan[id] || []).unshift(['Qo\'shimcha so\'rov: "Xavfsiz shahar" 7 kunlik kadrlar', dmy(new Date(D.NOW.getTime() + 2 * 864e5)), 'Yangi', 'p-blue']); addAudit("Kuzatuv rejasiga tadbir qo'shdi", id); toast("Tadbir rejaga qo'shildi"); rerender(); return true; }
  }
};

/* Qo'llanma matni */
PAGE_INFO.watch = {
  who: ['Tezkor qidiruv xodimi', 'Analitik', 'Rahbar', 'Administrator'], tz: '4.2.3.4, 4.2.4.1',
  goal: "Kuzatuvdagi shaxsning harakatlari, aloqalari va kun tartibidagi o'zgarishlarni bazaviy holat bilan solishtirib, xulq-atvor yo'nalishini, xavf signallarini va tezkor-qidiruv ustuvorligini aniqlaydi.",
  data: ["GPS va geolokatsiya: 7 kunlik marshrut, odatiy va yangi joylar ('Xavfsiz shahar', mobil operator — so'rov-javob)", "Aloqalar: qarindoshlar, sudlangan shaxslar, yangi va ro'yxatdan o'tmagan raqamlar (aloqalar grafi, IMEI)", "Faollik: sutkalik va haftalik kun tartibi, tungi faollik, yurgan masofa", "Moliyaviy va onlayn faollik (sanksiya asosida), OSINT signallari", "Pasport, IIV, sud, FHDYo, profilaktika ma'lumotlari", "Tizimdagi o'xshash profillar (anonim statistika)"],
  flow: ["Yuqoridagi lentadan kuzatuvdagi shaxsni tanlang", "Profilda ruxsatnoma, kuzatuv muddati va ustuvorlik indeksini ko'ring", "Harakat xaritasida yangi va tungi joylarni aniqlang", "Radar diagrammada xulq-atvorning bazaviy holatdan o'zgarishini baholang", "Triggerlar va red flag'larni tekshiring", "Kun tartibi va aloqalar doirasidagi o'zgarishlarni ko'ring", "O'xshash profillar va prognoz asosida tadbirlar rejasini tuzing, tahliliy hisobotni yuklab oling"],
  benefit: ["Xodim o'nlab manbani qo'lda kuzatmaydi — muhim o'zgarish darhol ko'rinadi", "Xavotirli tendensiya huquqbuzarlikka aylanmasdan oldin aniqlanadi", "Tadbirlar (shu jumladan ijobiy profilaktika) aniq ma'lumotga asoslanadi", "Ruxsatnoma muddati va har bir ko'rish nazorat ostida — qonuniylik ta'minlanadi"]
};
