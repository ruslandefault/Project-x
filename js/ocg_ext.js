/* ==========================================================================
   UYUSHGAN JINOIY GURUHLAR — kengaytirilgan sahifa.
   Guruh tanlash lentasi, ehtimoliy rahbar profili, fotoli aloqalar grafi,
   tuzilma (ierarxiya), jinoyatlar xronologiyasi, faoliyat hududi,
   moliyaviy oqimlar, guruhlararo bog'lanishlar, signallar va a'zolar jadvali.
   Barcha ma'lumotlar to'qima; yuzlar real bo'lmagan odamlarniki (SI).
   ========================================================================== */
var NFACE = {};
(function () {
  var M = [['gm01', 35], ['gm02', 50], ['gm03', 50], ['gm04', 38], ['gm05', 28], ['gm06', 42], ['gm07', 58], ['gm08', 40], ['gm09', 28], ['gm10', 35], ['gm11', 52], ['gm12', 55], ['gm13', 58], ['gm14', 42], ['gm15', 28], ['gm16', 30], ['gm17', 32], ['gm18', 45], ['gm19', 55], ['gm20', 32], ['gm21', 38], ['gm22', 45], ['gm23', 33], ['gm24', 38], ['gm25', 24], ['gm26', 30]];
  var F = [['gf01', 30], ['gf02', 28], ['gf03', 38], ['gf04', 30], ['gf05', 27], ['gf06', 32]], used = {};
  M.push(['o02', 56]); // zaxira
  // bir guruh ichida qisqa ism takrorlanmasin
  var seenS = {}, alt = ['Sardor', 'Nodir', 'Temur', 'Bekzod', 'Otabek', 'Rustam', 'Xurshid'];
  D.nodes.forEach(function (n, i) { var k = n.g + n.short; if (seenS[k]) { var sur = n.name.split(' ')[0], fn = alt[i % alt.length]; n.name = sur + ' ' + fn; n.short = fn[0] + '. ' + sur; } seenS[n.g + n.short] = 1; });
  // rahbarlar avval — ularga yoshi kattaroq yuz tegsin
  D.nodes.slice().sort(function (a, b) { return (b.leader ? 1 : 0) - (a.leader ? 1 : 0) || b.bc - a.bc; }).forEach(function (n) {
    var pool = isFemale(n.name) ? F : M, free = pool.filter(function (x) { return !used[x[0]]; }); if (!free.length) return;
    var target = n.leader ? 50 : n.age, best = free.slice().sort(function (a, b) { return Math.abs(a[1] - target) - Math.abs(b[1] - target); })[0];
    used[best[0]] = 1; n.age = best[1] + (hashCode(n.id) % 3); NFACE[n.id] = 'assets/faces/' + best[0] + '.jpg'; NAME_FACE[n.name] = NAME_FACE[n.name] || NFACE[n.id];
  });
})();

var GMETA = {};
function groupMeta(G) {
  if (GMETA[G.id]) return GMETA[G.id];
  var R = prng(hashCode('g' + G.id)), ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); }, pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var mem = D.nodes.filter(function (n) { return n.g === G.id; }).sort(function (a, b) { return b.bc - a.bc; }), reg = D.RG[G.region];
  var base = {
    'UJG-014': { modus: "Bank xodimi nomidan qo'ng'iroq qilib SMS-kod olinadi; pul 'drop' kartalar orqali yechiladi va naqdlashtiriladi.", channels: ['IP-telefoniya (call-markaz)', "Ro'yxatdan o'tmagan SIM-kartalar · " + ri(24, 40) + ' ta', "'Drop' bank kartalari · " + ri(35, 60) + ' ta'], dmg: ri(1500, 2300), dmgLbl: "yetkazilgan zarar", types: ['Firibgarlik (kiber)', 'Firibgarlik (kiber)', "Noqonuniy pul o'tkazmasi"] },
    'UJG-022': { modus: "Buyurtma Telegram-bot orqali qabul qilinadi; giyohvand vosita 'zakladka' usulida yashirinadi, to'lov kriptovalyutada.", channels: ['Telegram-bot va yopiq kanal', 'Kriptovalyuta hamyonlari (USDT)', "'Zakladka' nuqtalari · " + ri(30, 60) + ' ta'], dmg: ri(18, 32) / 10, dmgLbl: 'kg musodara qilingan', kg: 1, types: ["Giyohvand vositalar savdosi ('zakladka')", 'Giyohvand vositalar saqlash', "Giyohvand vositalar savdosi ('zakladka')"] },
    'UJG-031': { modus: "Signalizatsiya elektron qurilma bilan o'chiriladi; avtomashinalar garajda qismlarga ajratilib, bozorlarda va qo'shni davlatlarda sotiladi.", channels: ['Avtoservis va garajlar · ' + ri(3, 6) + ' ta', 'Ehtiyot qismlar savdosi (onlayn e\'lonlar)', "Qo'shni davlatlar orqali sotish"], dmg: ri(800, 1300), dmgLbl: 'yetkazilgan zarar', types: ["O'g'rilik (avtotransport)", "O'g'rilik (avtotransport)", "O'g'irlangan mulkni o'tkazish"] }
  }[G.id];
  var M = { modus: base.modus, channels: base.channels, dmg: base.dmg, dmgLbl: base.dmgLbl, kg: base.kg };
  M.territory = [reg.d[0], reg.d[1], reg.d[3] || reg.d[2]].map(function (d) { return d; });
  M.first = dmy(new Date(2025, ri(0, 10), ri(1, 28)));
  // Jinoyatlar xronologiyasi
  M.crimes = [];
  for (var i = 0; i < 7; i++) {
    var dt = new Date(D.NOW.getTime() - (i * ri(18, 42) + ri(1, 10)) * 864e5), parts = mem.slice().sort(function () { return R() - .5; }).slice(0, ri(2, 4));
    M.crimes.push({ d: dt, date: dmy(dt), type: pick(base.types), place: pick(reg.d) + ', ' + pick(STREETS) + " ko'ch.", who: parts, dmg: base.kg ? ri(40, 400) + ' g' : fmt(ri(8, 220) * (G.id === 'UJG-031' ? 1 : 0.5) * 1e6) + " so'm", st: i < 2 ? 'Aniqlov' : i < 4 ? 'Tergovda' : pick(['Sudga yuborilgan', 'Ochilgan']), id: 'J-' + dt.getFullYear() + '-' + ri(100000, 118000), x: 80 + R() * 480, y: 60 + R() * 280 });
  }
  M.crimes.sort(function (a, b) { return b.d - a.d; });
  // Yashash joylari (xarita uchun)
  M.homes = mem.map(function (n) { return { n: n, x: 60 + R() * 520, y: 50 + R() * 300 }; });
  // Moliyaviy oqimlar
  M.flows = [];
  mem.slice(1, 6).forEach(function (n) { M.flows.push({ from: n, to: mem[0], sum: ri(40, 380) * (G.id === 'UJG-014' ? 2 : 1), cnt: ri(4, 26), ch: pick(['Karta → karta', 'Naqd (kuryer)', 'USDT hamyon']) }); });
  if (mem[1] && mem[2]) M.flows.push({ from: mem[0], to: mem[2], sum: ri(30, 160), cnt: ri(2, 8), ch: 'Karta → karta' });
  M.flows.sort(function (a, b) { return b.sum - a.sum; });
  // Guruhlararo bog'lanishlar
  M.cross = D.edges.filter(function (e) { var a = e.s.slice(0, 7), b = e.t.slice(0, 7); return a !== b && (a === G.id || b === G.id); }).map(function (e) { var mine = e.s.slice(0, 7) === G.id ? e.s : e.t, other = mine === e.s ? e.t : e.s; return { mine: D.nodes.filter(function (n) { return n.id === mine; })[0], other: D.nodes.filter(function (n) { return n.id === other; })[0], type: e.type }; });
  // Signallar
  var sg = [["Guruh yig'ilishi qayd etildi", mem.slice(0, 3).length + " a'zo bir nuqtada " + ri(25, 70) + ' daqiqa · ' + pick(reg.d), 'red'], ["Faollik keskin o'zgardi", "Ichki qo'ng'iroqlar soni " + (ri(18, 34) / 10) + '× oshdi (7 kun)', 'amber'], ['Yangi a\'zo ehtimoli', 'Yangi raqam ' + ri(3, 9) + " ta a'zo bilan aloqada", 'amber'], ['Yangi hududda faollik', pick(D.REGIONS).short + ' · ' + ri(1, 3) + ' ta DRN qayd etildi', 'blue']];
  M.signals = sg.slice(0, ri(3, 4)).map(function (x) { var d = new Date(D.NOW.getTime() - ri(1, 9 * 24) * 36e5); return { t: dmy(d).slice(0, 5) + ' ' + hm(d), k: x[0], d: x[1], lvl: x[2] }; });
  // A'zolar holati
  mem.forEach(function (n) { var r = R(); n.status = n.leader ? 'Ozodlikda' : r < 0.62 ? 'Ozodlikda' : r < 0.78 ? "Qamoqda (" + ri(2024, 2026) + ')' : r < 0.9 ? 'Qidiruvda' : 'Shartli ozod'; var d = new Date(D.NOW.getTime() - ri(1, 20 * 24) * 36e5); n.seen = /Qamoqda/.test(n.status) ? '—' : dmy(d).slice(0, 5) + ' ' + hm(d); n.phone = '+998 ' + pick(['90', '93', '97', '99', '33']) + ' •••-••-' + ri(10, 99); });
  M.mem = mem;
  M.measures = [["Aloqa kanallarini nazoratga olish", 'Prokuror sanksiyasi asosida, rahbar va 2 faol a\'zo', 'radio'], ["Moliyaviy oqimlarni tekshirish", 'Bank va to\'lov tizimlariga so\'rov (sud ruxsati bilan)', 'db'], ["Tuzilmani buzish rejasi", "Vositachilik darajasi yuqori a'zolarga tezkor tadbirlar", 'share'], ['Profilaktika', "Yosh a'zolar oilalari va mahalla bilan ishlash", 'users']];
  GMETA[G.id] = M; return M;
}

/* ---------------- Vizual elementlar ---------------- */
function nodePhoto(n, w) { return photoBox(NFACE[n.id], n.name, w); }
function netPhoto(gsel, sel) {
  // Tanlangan guruh butun maydonga yoyiladi; boshqa guruhlardan faqat bog'langan a'zolar chetda ko'rsatiladi
  var W = 760, H = 460, s = '<defs>', EC = { co: '#E5484D', ph: '#94A3B8', kin: '#14A39A', fin: '#E0A21B' };
  var Gc = function (id) { return D.GROUPS.filter(function (g) { return g.id === id; })[0].color; };
  var mem = D.nodes.filter(function (n) { return n.g === gsel; });
  var xs = mem.map(function (n) { return n.x; }), ys = mem.map(function (n) { return n.y; }), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
  var P = {}; mem.forEach(function (n) { P[n.id] = { x: 90 + (n.x - x0) / ((x1 - x0) || 1) * (W - 250), y: 60 + (n.y - y0) / ((y1 - y0) || 1) * (H - 130), n: n }; });
  var es = D.edges.filter(function (e) { return P[e.s] || P[e.t]; }), ext = [];
  es.forEach(function (e) { [e.s, e.t].forEach(function (id) { if (!P[id] && ext.indexOf(id) < 0) ext.push(id); }); });
  ext.forEach(function (id, i) { var n = D.nodes.filter(function (x) { return x.id === id; })[0]; P[id] = { x: W - 60, y: 90 + i * ((H - 180) / Math.max(1, ext.length - 1 || 1)), n: n, ext: 1 }; });
  var rOf = function (q) { return q.ext ? 16 : 17 + q.n.bcN * 13; };
  Object.keys(P).forEach(function (id) { var q = P[id]; s += '<clipPath id="nc-' + id + '"><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="' + (rOf(q) - 3).toFixed(1) + '"/></clipPath>'; });
  s += '</defs>';
  if (ext.length) s += '<rect x="' + (W - 112) + '" y="20" width="104" height="' + (H - 40) + '" rx="14" fill="var(--card)" stroke="var(--line-2)" stroke-dasharray="4 4"/><text x="' + (W - 60) + '" y="40" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--muted)" font-family="inherit">BOSHQA GURUHLAR</text>';
  es.forEach(function (e) { var a = P[e.s], b = P[e.t], cross = a.ext || b.ext; s += '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="' + EC[e.type] + '" stroke-width="' + (cross ? 2.5 : 2) + '" opacity=".75"' + (e.type === 'ph' || cross ? ' stroke-dasharray="6 4"' : '') + ' data-tip="' + esc(a.n.name + ' — ' + b.n.name + '\n' + D.ETYPES[e.type] + (cross ? "\nGURUHLARARO BOG'LANISH" : '')) + '"/>'; });
  Object.keys(P).forEach(function (id) {
    var q = P[id], n = q.n, r = rOf(q), x = q.x.toFixed(1), y = q.y.toFixed(1), c = Gc(n.g);
    s += '<g class="node" data-node="' + n.id + '" data-tip="' + esc(n.name + ' · ' + n.g + '\n' + n.role + '\nVositachilik: ' + n.bc + ' · aloqalar: ' + n.deg) + '">';
    if (sel === n.id) s += '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 10) + '" fill="' + c + '" opacity=".22"/>';
    if (n.leader && !q.ext) s += '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 7) + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-dasharray="4 3"/>';
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + r.toFixed(1) + '" fill="' + c + '"/>';
    if (NFACE[n.id]) s += '<image href="' + NFACE[n.id] + '" x="' + (q.x - r).toFixed(1) + '" y="' + (q.y - r * 1.15).toFixed(1) + '" width="' + (r * 2).toFixed(1) + '" height="' + (r * 2.5).toFixed(1) + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#nc-' + n.id + ')"/>';
    if (n.leader && !q.ext) s += '<g transform="translate(' + (q.x + r * .72).toFixed(1) + ',' + (q.y - r * .9).toFixed(1) + ')"><circle r="11" fill="#F59E0B" stroke="var(--card)" stroke-width="2"/><path d="M-5.5,2.5 L-5.5,-3 L-2.7,-0.3 L0,-5 L2.7,-0.3 L5.5,-3 L5.5,2.5 Z" fill="#fff"/></g>';
    s += '<text x="' + x + '" y="' + (q.y + r + 14).toFixed(1) + '" text-anchor="middle">' + esc(n.short) + '</text>' + (q.ext ? '<text x="' + x + '" y="' + (q.y + r + 26).toFixed(1) + '" text-anchor="middle" style="fill:' + c + '">' + n.g + '</text>' : '') + '</g>';
  });
  return '<svg class="net" viewBox="0 0 ' + W + ' ' + H + '">' + s + '</svg>';
}
function hierarchy(M) {
  var tiers = [['Ehtimoliy rahbar', M.mem.filter(function (n) { return n.leader; })], ["Faol a'zolar (vositachilar)", M.mem.filter(function (n) { return !n.leader && n.role === "Faol a'zo"; })], ["A'zolar (ijrochilar)", M.mem.filter(function (n) { return n.role === "A'zo"; })]];
  return '<div class="hier">' + tiers.map(function (t, i) {
    return '<div class="hier-t"><div class="hier-l">' + t[0] + ' · ' + t[1].length + '</div><div class="hier-r">' + t[1].map(function (n) { return '<div class="hier-n' + (i === 0 ? ' lead' : '') + '" data-node="' + n.id + '">' + nodePhoto(n, i === 0 ? 56 : 40) + '<b>' + esc(n.short) + '</b><span>' + n.bc + '</span></div>'; }).join('') + '</div></div>';
  }).join('<div class="hier-c"></div>') + '</div>';
}

/* ---------------- A'zo kartochkasi (yon oyna) ---------------- */
GA.ocgMember = function (id) {
  var n = D.nodes.filter(function (x) { return x.id === id; })[0]; if (!n) return;
  var G = D.GROUPS.filter(function (g) { return g.id === n.g; })[0], M = groupMeta(G), c = G.color;
  var links = D.edges.filter(function (e) { return e.s === id || e.t === id; }).map(function (e) { var o = D.nodes.filter(function (x) { return x.id === (e.s === id ? e.t : e.s); })[0]; return { o: o, type: e.type }; });
  var cr = M.crimes.filter(function (k) { return k.who.indexOf(n) >= 0; });
  addAudit("UJG a'zosi profilini ko'rdi", n.id);
  openDrawer('<div class="phero" style="--rc:' + c + ';grid-template-columns:150px minmax(0,1fr)"><button class="icon-btn phero-x" data-act="close">' + icon('x', 18) + '</button><div class="phero-photo" style="width:150px;height:188px">' + (NFACE[n.id] ? '<img src="' + NFACE[n.id] + '" alt="" style="width:150px!important;height:188px!important">' : avatar(n.name, 150)) + '<span class="phero-score" style="background:' + LVL[lvl(n.risk)].c + '">' + n.risk + '</span></div>' +
    '<div class="phero-main"><div class="row" style="gap:6px"><span class="pill nd" style="background:' + c + ';color:#fff">' + n.g + '</span>' + pill(n.role, n.leader ? 'p-red' : n.role === "Faol a'zo" ? 'p-amber' : 'p-gray') + pill(n.status, /Qidiruv/.test(n.status) ? 'p-red' : /Qamoq/.test(n.status) ? 'p-gray' : 'p-blue') + '</div><h2>' + esc(n.name) + '</h2><div class="phero-sub">' + n.age + ' yosh · ' + esc(G.title) + '</div>' +
    '<div class="phero-stats"><div><span>Vositachilik</span><b>' + n.bc + '</b></div><div><span>Aloqalar</span><b>' + n.deg + ' ta</b></div><div><span>Jinoyatlar</span><b>' + n.crimes + ' ta</b></div><div><span>Oxirgi qayd</span><b>' + n.seen + '</b></div></div></div></div>' +
    '<div class="modal-b stack" style="gap:14px"><div class="pbox"><div class="pbox-h">' + icon('share', 15) + " Guruh ichidagi aloqalari " + SRC_TAG('Aloqalar grafi') + '</div><div class="wct">' + links.map(function (l) { return '<div class="topc" style="cursor:default">' + nodePhoto(l.o, 30) + '<div style="min-width:0;flex:1"><b class="small">' + esc(l.o.name) + '</b><div class="small muted">' + D.ETYPES[l.type] + (l.o.g !== n.g ? ' · ' + l.o.g : '') + '</div></div></div>'; }).join('') + '</div></div>' +
    '<div class="pbox"><div class="pbox-h">' + icon('file', 15) + ' Ishtirok etgan jinoyatlar ' + SRC_TAG('Jinoyatlar bazasi') + '</div>' + (cr.length ? cr.map(function (k) { return '<div class="li"><div class="a-ic red">' + icon('alert', 14) + '</div><div class="grow"><b>' + esc(k.type) + '</b><small>' + k.date + ' · ' + esc(k.place) + ' · ' + k.id + '</small></div>' + pill(k.st, 'p-gray') + '</div>'; }).join('') : '<div class="small muted">So\'nggi epizodlarda qayd etilmagan.</div>') + '</div>' +
    '<div class="pbox"><dl class="kv"><dt>Telefon</dt><dd>' + n.phone + '</dd><dt>Holati</dt><dd>' + esc(n.status) + '</dd><dt>Guruhdagi o\'rni</dt><dd>' + esc(n.role) + ' (vositachilik bo\'yicha #' + (M.mem.indexOf(n) + 1) + ')</dd></dl></div>' + LEGAL_NOTE + '</div>');
  var dp = document.querySelector('.drawer-p'); if (dp) dp.classList.add('wide');
};

/* ---------------- Sahifa ---------------- */
P.ocg = {
  g: 'groups', title: 'Uyushgan jinoiy guruhlar', ic: 'share',
  sub: "Aloqalar grafi asosida guruhlar, ularning ehtimoliy rahbarlari, tuzilmasi, faoliyati va moliyaviy oqimlarini aniqlash (TZ 4.2.3.5, 4.2.4.2)",
  sections: [['gsel', 'Guruhlar'], ['ghero', 'Guruh profili'], ['gk', "Ko'rsatkichlar"], ['ggraph', 'Aloqalar grafi'], ['gtree', 'Tuzilma'], ['gsim', 'Agar X ushlansa?'], ['gcrime', 'Jinoyatlar'], ['gmap', 'Faoliyat hududi'], ['gfin', 'Moliyaviy oqimlar'], ['gsig', 'Signallar'], ['gmem', "A'zolar"], ['oreg', 'Hududiy ehtimol']],
  render: function () {
    var G = D.GROUPS.filter(function (g) { return g.id === S.f.ocg; })[0] || D.GROUPS[0]; S.f.ocg = G.id;
    var M = groupMeta(G), c = G.color, lead = G.leader, top = M.mem.slice(1, 6);
    var inner = D.edges.filter(function (e) { return e.s.slice(0, 7) === G.id && e.t.slice(0, 7) === G.id; }).length, wanted = M.mem.filter(function (n) { return /Qidiruv/.test(n.status); }).length;
    D.GROUPS.forEach(groupMeta);
    var car = '<section class="card" id="sec-gsel"><div class="gcar">' + D.GROUPS.map(function (g) { var gm = groupMeta(g); return '<button class="gcard ' + (g.id === G.id ? 'on' : '') + '" data-grp="' + g.id + '" style="--gc:' + g.color + '"><div class="row" style="flex-wrap:nowrap"><span class="pill nd" style="background:' + g.color + ';color:#fff">' + g.id + '</span><span class="sp"></span>' + riskPill(g.risk) + '</div><b>' + esc(g.title) + '</b><div class="stackph">' + gm.mem.slice(0, 6).map(function (n) { return nodePhoto(n, 30); }).join('') + '<span>+' + Math.max(0, gm.mem.length - 6) + '</span></div><div class="small muted">' + esc(D.RG[g.region].short) + ' · ' + g.n + " a'zo · " + g.crimes + ' jinoyat</div></button>'; }).join('') + '</div></section>';
    var hero = '<section class="card ghero" id="sec-ghero" style="--rc:' + c + '"><div class="ghero-ph">' + nodePhoto(lead, 190) + '<span class="crown">' + icon('target', 12) + ' EHTIMOLIY RAHBAR</span></div>' +
      '<div class="whero-main"><div class="row" style="gap:6px"><span class="pill nd" style="background:' + c + ';color:#fff">' + G.id + '</span>' + pill('Faol', 'p-red') + '<span class="pill p-gray nd">' + G.since + 'dan</span></div><h2>' + esc(G.title) + '</h2><div class="small" style="color:var(--text-2);max-width:640px">' + esc(M.modus) + '</div>' +
      '<div class="wfacts" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><span>Ehtimoliy rahbar</span><b>' + esc(lead.name) + ', ' + lead.age + ' yosh</b></div><div><span>Faoliyat hududi</span><b>' + esc(D.RG[G.region].short) + ': ' + esc(M.territory.join(', ')) + '</b></div><div><span>' + (M.kg ? 'Musodara' : 'Yetkazilgan zarar') + '</span><b>' + (M.kg ? M.dmg + ' kg' : fmt(M.dmg) + " mln so'm") + '</b></div></div>' +
      '<div class="small muted b" style="margin:14px 0 6px;text-transform:uppercase;letter-spacing:.06em">Aloqa kanallari</div><div class="row" style="gap:6px">' + M.channels.map(function (x) { return '<span class="tag">' + icon('radio', 11) + esc(x) + '</span>'; }).join('') + '</div>' +
      '<div class="small muted b" style="margin:14px 0 6px;text-transform:uppercase;letter-spacing:.06em">Asosiy bo\'g\'inlar</div><div class="row" style="gap:10px">' + top.map(function (n) { return '<div class="keym" data-node="' + n.id + '">' + nodePhoto(n, 40) + '<div><b>' + esc(n.short) + '</b><span>' + esc(n.role) + '</span></div></div>'; }).join('') + '</div></div>' +
      '<div class="whero-g"><div class="small muted b" style="text-align:center">GURUH XAVF INDEKSI</div>' + gauge(G.risk) + '<div class="small" style="text-align:center">Rahbar vositachiligi: <b>' + lead.bc + '</b></div></div></section>';
    var kp = '<div class="mini-kpis wk" id="sec-gk">' + miniKpi('users', M.mem.length, "a'zo", 'purple') + miniKpi('share', inner, 'ichki aloqa', 'blue') + miniKpi('file', G.crimes, 'jinoyat epizodi', 'red') + miniKpi('alert', M.kg ? M.dmg + ' kg' : fmt(M.dmg) + ' mln', M.dmgLbl, 'orange') + miniKpi('search', wanted, 'qidiruvda', wanted ? 'red' : 'green') + miniKpi('layers', M.cross.length, "guruhlararo bog'lanish", 'teal') + '</div>';
    var graph = card({ id: 'ggraph', ic: 'share', title: 'Aloqalar grafi', sub: "tugunni bosing — a'zo kartochkasi", right: SRCS(['Aloqalar grafi', 'Mobil operator (billing)', 'Bank']), body: netPhoto(G.id, S.selNode), foot: legend([{ c: '#E5484D', t: 'Birga jinoyat', line: 1 }, { c: '#94A3B8', t: 'Telefon aloqa', line: 1 }, { c: '#14A39A', t: 'Qarindoshlik', line: 1 }, { c: '#E0A21B', t: "Moliyaviy o'tkazma", line: 1 }]) + '<span class="sp"></span>Tugun o\'lchami — vositachilik (betweenness); toj — ehtimoliy rahbar' });
    var tree = card({ id: 'gtree', ic: 'tree', title: 'Guruh tuzilmasi', sub: 'Louvain + vositachilik', right: SRCS(['Aloqalar grafi', 'Jinoyatlar bazasi']), body: hierarchy(M) + '<div class="small muted" style="margin-top:10px">Raqam — vositachilik ko\'rsatkichi: shaxs boshqa a\'zolar orasidagi aloqalarda qanchalik "ko\'prik" ekanini bildiradi.</div>' });
    var crimes = card({ id: 'gcrime', ic: 'file', title: 'Jinoyatlar xronologiyasi', sub: "so'nggi " + M.crimes.length + ' epizod', right: SRCS(['Jinoyatlar bazasi', 'Tergov ma\'lumotlari']), body: '<div class="wtl">' + M.crimes.map(function (k) { return '<div class="wtl-i ' + (k.st === 'Aniqlov' ? 'red' : '') + '"><div class="wtl-d" style="background:' + c + '"></div><div class="grow"><div class="row" style="gap:6px"><b>' + esc(k.type) + '</b><span class="sp"></span><span class="small muted">' + k.date + '</span></div><div class="small" style="color:var(--text-2)">' + esc(k.place) + ' · ' + esc(k.dmg) + ' · <span class="mono">' + k.id + '</span></div><div class="row" style="gap:4px;margin-top:6px">' + k.who.map(function (n) { return '<span class="whochip" data-node="' + n.id + '">' + nodePhoto(n, 20) + esc(n.short) + '</span>'; }).join('') + '<span class="sp"></span>' + pill(k.st, k.st === 'Aniqlov' ? 'p-amber' : k.st === 'Tergovda' ? 'p-purple' : 'p-green') + '</div></div></div>'; }).join('') + '</div>' });
    var map = card({ id: 'gmap', ic: 'map', title: 'Faoliyat hududi', sub: esc(D.RG[G.region].short), right: SRCS(['"Xavfsiz shahar"', 'Jinoyatlar bazasi', 'Pasport (manzil)']), body: cityMap({ labels: G.region === 'TSH', hot: [{ name: G.id + ' faoliyat zonasi', x: M.crimes[0].x, y: M.crimes[0].y, r: 70 }], points: M.crimes.map(function (k) { return { x: k.x, y: k.y, r: 7, color: c, tip: k.type + '\n' + k.date + ' · ' + k.place }; }).concat(M.homes.map(function (h) { return { x: h.x, y: h.y, r: h.n.leader ? 7 : 4.5, color: h.n.leader ? '#F59E0B' : '#0E1A3A', tip: h.n.name + ' — yashash joyi' }; })) }), foot: legend([{ c: c, t: 'Jinoyat epizodlari' }, { c: '#0E1A3A', t: "A'zolar yashash joyi" }, { c: '#F59E0B', t: 'Rahbar' }]) });
    var maxF = Math.max.apply(0, M.flows.map(function (f) { return f.sum; }));
    var fin = card({ id: 'gfin', ic: 'db', title: 'Moliyaviy oqimlar', sub: "so'nggi 90 kun", right: SRCS(['Bank (sanksiya)', 'To\'lov tizimlari', 'Kripto-tahlil']), body: '<div class="flows">' + M.flows.map(function (f) { return '<div class="flow">' + nodePhoto(f.from, 34) + '<div class="flow-m"><div class="row small" style="flex-wrap:nowrap"><b>' + esc(f.from.short) + '</b><span class="sp"></span><b>' + esc(f.to.short) + '</b></div><div class="flow-b"><i style="width:' + Math.max(12, f.sum / maxF * 100) + '%;background:linear-gradient(90deg,' + c + '55,' + c + ')"></i></div><div class="row small muted" style="flex-wrap:nowrap"><span>' + esc(f.ch) + ' · ' + f.cnt + ' ta</span><span class="sp"></span><b style="color:var(--text)">' + fmt(f.sum) + " mln so'm</b></div></div>" + nodePhoto(f.to, 34) + '</div>'; }).join('') + '</div><div class="note warn" style="margin-top:12px">' + icon('info', 16) + '<div>Pul oqimlarining asosiy qismi <b>' + esc(lead.short) + '</b>ga yo\'naltirilgan — bu uning rahbarlik roli haqidagi graf xulosasini tasdiqlaydi.</div></div>' });
    var sig = card({ id: 'gsig', ic: 'zap', title: "Signallar va guruhlararo bog'lanishlar", right: SRCS(['"Xavfsiz shahar"', 'Mobil operator', 'Aloqalar grafi']), body: '<div class="alerts">' + M.signals.map(function (s) { return '<div class="alert"><div class="a-ic ' + s.lvl + '">' + icon('radio', 15) + '</div><div class="a-t"><b>' + esc(s.k) + '</b><p>' + esc(s.d) + '</p></div><time>' + s.t + '</time></div>'; }).join('') + '</div>' +
      '<div class="small muted b" style="margin:14px 0 8px;text-transform:uppercase;letter-spacing:.06em">Boshqa guruhlar bilan</div>' + (M.cross.length ? M.cross.map(function (x) { var og = D.GROUPS.filter(function (g) { return g.id === x.other.g; })[0]; return '<div class="xlink">' + nodePhoto(x.mine, 32) + '<div class="xl-m"><span>' + D.ETYPES[x.type] + '</span><i style="background:linear-gradient(90deg,' + c + ',' + og.color + ')"></i></div>' + nodePhoto(x.other, 32) + '<div style="min-width:0"><b class="small">' + esc(x.other.short) + '</b><div class="small" style="color:' + og.color + ';font-weight:700">' + og.id + '</div></div></div>'; }).join('') : '<div class="small muted">Bog\'lanish aniqlanmagan.</div>') });
    var mem = card({ id: 'gmem', ic: 'users', title: "A'zolar", sub: M.mem.length + ' nafar · vositachilik bo\'yicha', right: SRCS(['Pasport (IIV)', 'Sudlanganlik (IIV)', 'Qidiruvdagi shaxslar']), flush: 1, body: table([{ t: 'Shaxs' }, { t: 'Roli' }, { t: 'Vositachilik', w: '15%' }, { t: 'Aloqalar', num: 1 }, { t: 'Jinoyatlar', num: 1 }, { t: 'Holati' }, { t: 'Oxirgi qayd' }, { t: 'Xavf', w: '13%' }],
      M.mem.map(function (n) { return '<tr class="click ' + (S.selNode === n.id ? 'sel' : '') + '" data-node="' + n.id + '"><td><div class="lbl">' + nodePhoto(n, 34) + '<div>' + esc(n.name) + '<span class="sub2">' + n.age + ' yosh · ' + n.phone + '</span></div></div></td><td>' + (n.leader ? pill(n.role, 'p-red') : n.role === "Faol a'zo" ? pill(n.role, 'p-amber') : pill(n.role, 'p-gray')) + '</td><td><div class="barcell">' + bar(n.bcN * 100, 100, c) + '<b>' + n.bc + '</b></div></td><td class="num">' + n.deg + '</td><td class="num">' + n.crimes + '</td><td>' + pill(n.status, /Qidiruv/.test(n.status) ? 'p-red' : /Qamoq/.test(n.status) ? 'p-gray' : 'p-blue') + '</td><td class="small nowrap">' + n.seen + '</td><td>' + riskBar(n.risk) + '</td></tr>'; })) });
    var reg = card({ id: 'oreg', ic: 'map', title: "Hududda uyushgan jinoyat sodir bo'lish ehtimoli", sub: 'klasterlash + aloqalar grafi + mobil faollik', right: SRCS(['Jinoyatlar bazasi', 'Aloqalar grafi', 'Mobil operator']), body: '<div class="g g-21"><div>' + tileMap(function (r) { return r.ocgRisk; }, { sel: G.region, tip: function (r) { return 'Ehtimollik balli: ' + r.ocgRisk; } }) + '</div><div class="stack" style="gap:8px"><div class="b small">Tavsiya etilgan tadbirlar</div>' + M.measures.map(function (m) { return '<div class="rec" style="background:var(--card-2);border:1px solid var(--line)"><div class="a-ic blue">' + icon(m[2], 14) + '</div><div><b>' + esc(m[0]) + '</b><span>' + esc(m[1]) + '</span></div></div>'; }).join('') + '</div></div>' });
    return pageHead(this, exportBtns()) + car + hero + kp + '<div class="g g-21">' + graph + tree + '</div>' + (typeof ocgSim === 'function' ? ocgSim(G, M) : '') + '<div class="g g-11">' + crimes + map + '</div><div class="g g-11">' + fin + sig + '</div>' + mem + reg +
      '<div class="note">' + icon('scale', 18) + '<div>Guruh va rahbar <b>graf tahlili asosidagi ehtimoliy xulosa</b>. Har qanday tezkor tadbir qonunda belgilangan tartibda, mas\'ul xodim qarori bilan ko\'riladi (TZ 4.1.14). Sahifani ko\'rish audit jurnaliga yoziladi.</div></div>';
  },
  click: function (e) {
    var g = e.target.closest('[data-grp]'); if (g) { S.f.ocg = g.dataset.grp; S.selNode = null; rerender(); return true; }
    var n = e.target.closest('[data-node]'); if (n) { S.selNode = n.dataset.node; GA.ocgMember(n.dataset.node); return true; }
  }
};

PAGE_INFO.ocg = {
  who: ['Tezkor qidiruv xodimi', 'Analitik', 'Rahbar', 'Administrator'], tz: '4.2.3.5, 4.2.4.2',
  goal: "Shaxslar orasidagi aloqalardan uyushgan guruhlarni, ularning ehtimoliy rahbarini, tuzilmasini, faoliyat hududini va moliyaviy oqimlarini aniqlaydi.",
  data: ["Jinoyat ishlari va birga ishtirok etish holatlari (jinoyatlar bazasi, tergov ma'lumotlari)", "Telefon aloqalari (mobil operator, sanksiya asosida)", "Qarindoshlik (FHDYo) va moliyaviy o'tkazmalar (bank, to'lov tizimlari, kripto-tahlil)", "Pasport, sudlanganlik, qidiruvdagi shaxslar", "\"Xavfsiz shahar\" — yig'ilishlar va yangi hududlardagi faollik", "Graf ko'rsatkichlari: vositachilik (betweenness), aloqalar soni, Louvain klasterlari", "Simulyatsiya: bog'langan komponentlar, vositachilikni qayta hisoblash (Brandes), moliyaviy oqimlarning uzilishi"],
  flow: ["Yuqoridagi lentadan guruhni tanlang", "Guruh profilida ehtimoliy rahbar, faoliyat usuli va aloqa kanallarini ko'ring", "Aloqalar grafi va tuzilmada asosiy bo'g'inlarni aniqlang; tugunni bosib a'zo kartochkasini oching", "'Agar X ushlansa?' simulyatsiyasida a'zolarni bosib, tarmoq qanday parchalanishini va yangi markaz kim bo'lishini ko'ring; 'Optimal uchlik' eng ta'sirli kombinatsiyani ko'rsatadi", "Jinoyatlar xronologiyasi va faoliyat hududini tahlil qiling", "Moliyaviy oqimlar orqali pul kimga yig'ilayotganini tekshiring", "Signallar va guruhlararo bog'lanishlarni ko'ring, tavsiya etilgan tadbirlar asosida reja tuzing"],
  benefit: ["Jinoyatda bevosita qatnashmagan yashirin rahbar ham aniqlanadi", "Pul oqimi va aloqalar bir joyda — guruh tuzilmasi aniq ko'rinadi", "Tezkor tadbirlar guruhning asosiy bo'g'inlariga qaratiladi", "Simulyatsiya qaysi zvenolar tuzilmani haqiqatan ushlab turganini oldindan ko'rsatadi — rahbar har doim ham eng muhim zveno emas", "Guruhlar orasidagi bog'lanishlar o'z vaqtida aniqlanadi"]
};
