/* ==========================================================================
   Yagona shaxs yon oynasi: xavf ro'yxatidagi shaxs, ish bo'yicha
   gumonlanuvchi va uyushgan guruh a'zosi — hammasi bir xil dizaynda
   (katta foto, 5 ta yorliq, ball tarkibi, harakatlar, oila, ko'rib chiqish).
   ========================================================================== */
function gauge2(v, label) {
  var c = LVL[lvl(v)].c, r = 70, L = Math.PI * r;
  return '<svg viewBox="-6 0 192 112" style="width:186px;height:112px;display:block;overflow:visible"><path d="M20,96 A70,70 0 0 1 160,96" fill="none" stroke="var(--track)" stroke-width="14" stroke-linecap="round"/>' +
    '<path d="M20,96 A70,70 0 0 1 160,96" fill="none" stroke="' + c + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (L * v / 100).toFixed(1) + ' ' + L.toFixed(1) + '"/>' +
    [0, 33, 67, 100].map(function (t) { var a = Math.PI * (1 - t / 100), x = 90 + Math.cos(a) * 82, y = 96 - Math.sin(a) * 82; return '<text x="' + x.toFixed(0) + '" y="' + (y + 3).toFixed(0) + '" font-size="9" fill="var(--muted)" text-anchor="middle">' + t + '</text>'; }).join('') +
    '<text x="90" y="88" text-anchor="middle" font-size="36" font-weight="800" fill="' + c + '" font-family="inherit">' + v + (label === 'MOSLIK' ? '%' : '') + '</text><text x="90" y="106" text-anchor="middle" font-size="11" font-weight="700" fill="var(--muted)" font-family="inherit">' + (label === 'MOSLIK' ? 'SHU ISHGA MOSLIK' : LVL[lvl(v)].t.toUpperCase() + ' ' + label) + '</text></svg>';
}

/* ---------------- Gumonlanuvchi uchun shaxsiy ma'lumotlar (ish jildidagi profil bilan bir xil) ---------------- */
function suspectInfo(s, c, P) {
  var R = prng(hashCode('si' + s.id)), pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var veh = P.prop.filter(function (x) { return x[0] === 'Transport'; })[0];
  return {
    birth: P.id.birth, birthPlace: P.id.birthPlace, citizen: P.id.citizen, nat: "O'zbek", passport: P.id.passport + ' · berilgan ' + P.id.issued,
    addr: P.id.address, mahalla: '', temp: null, phone: P.id.phone, phone2: P.ext.comm.nums[1] || null, marital: P.id.marital, children: P.id.children,
    edu: pick(["O'rta maxsus (kollej)", "Umumiy o'rta (maktab)", 'Oliy (tugallanmagan)']), work: P.id.work, height: P.id.height, weight: 64 + hashCode(s.id) % 26, eyes: pick(["Qo'ng'ir", 'Qora']), marks: P.id.marks,
    since: c.time.split(' ')[0], inspector: D.OFFICERS[hashCode(c.id) % D.OFFICERS.length], basis: 'Gumonlanuvchi · ' + c.id + ' (' + c.art + ')', vehicle: veh ? veh[1] : null,
    seen: P.move.map(function (m) { var q = m[0].split(' '), dt = q[0].split('.'), hh = (q[1] || '00:00').split(':'); var d = new Date(+dt[2], +dt[1] - 1, +dt[0], +hh[0], +hh[1]); return { t: d, date: q[0], time: q[1], cam: m[1].replace('Kamera ', ''), place: m[2], what: m[3], night: +hh[0] < 6 || +hh[0] >= 22, key: m[4] === 'red' }; }),
    fam: P.ext.fam.map(function (f) { return { rel: f.rel, name: f.minor ? f.name.split(' ')[1] + ' (voyaga yetmagan)' : f.name, by: f.by, photo: f.photo, note: f.st, flag: f.flags.length ? (f.flags[0][1] === 'p-red' ? 'p-red' : 'p-amber') : null, flagT: f.flags.length ? f.flags[0][0] : null }; }),
    links: P.contacts.length + ' ta', contacts: P.contacts,
    recs: [["Alibini tekshirish", 'Hodisa vaqtidagi joylashuv: mobil operator so\'rovi (ruxsatnoma)', 'pin'], ['Guvohlar bilan tanib olish', 'Fotosuratlar to\'plami orqali, protokol bilan', 'face'], ["Aloqalarni tekshirish", "Shu ishdagi boshqa gumonlanuvchilar bilan aloqa", 'share']]
  };
}

/* ---------------- Modelga keltirish ---------------- */
var MCACHE = {};
function personModel(id) {
  var p = D.persons.filter(function (x) { return x.id === id; })[0];
  if (p) return { kind: 'person', id: p.id, name: p.name, g: p.g, age: p.age, region: p.region, district: p.district, score: p.score, base: p.base, factors: p.factors, trend: p.trend, triggers: p.triggers, status: p.status, reviewer: p.reviewer, reviewedAt: p.reviewedAt, comment: p.comment, pinfl: p.pinfl, updated: p.updated, catLabel: D.CATS[p.cat], scoreLabel: 'XAVF', photo: PFACE[p.id], info: personInfo(p) };
  var x = findSuspect(id);
  if (x) {
    var s = x.s, c = x.c, P = profileOf(s, c);
    var fac = [['Yuz mosligi ("Xavfsiz shahar")', s.face ? s.face + '%' : "ma'lumot yo'q", s.face ? Math.round(0.38 * s.face) : 0, '"Xavfsiz shahar"'], ['Hodisa vaqtida hududda', s.geo ? 'ha' : "yo'q", s.geo ? 18 : 0, 'Mobil operator, kameralar'], ["Jinoyat usuli o'xshashligi", Math.round(s.mo * 100) + '%', Math.round(s.mo * 14), 'Jinoyatlar bazasi'], ['Aloqalar', s.links + ' ta', Math.min(s.links, 4) * 3, 'Aloqalar grafi'], ['Guvoh tavsifiga moslik', Math.round(s.wit * 100) + '%', Math.round(s.wit * 10), "Guvoh ko'rsatmasi"], ['Raqamli izlar', Math.round(s.dig * 100) + '%', Math.round(s.dig * 52), 'Bank, IMEI reyestri']]
      .filter(function (f) { return f[2] > 0; }).map(function (f) { return { k: f[0], v: f[1], pts: f[2], src: f[3] }; }).sort(function (a, b) { return b.pts - a.pts; });
    return { kind: 'suspect', id: s.id, name: s.name, g: isFemale(s.name) ? 'F' : 'M', age: s.age, region: c.region, district: c.district, score: s.conf, base: 0, factors: fac, trend: null, triggers: null, status: s.status, reviewer: s.reviewer, reviewedAt: s.reviewedAt, comment: s.comment, pinfl: P.id.pinfl, updated: c.time, catLabel: 'Gumonlanuvchi · ' + c.id, scoreLabel: 'MOSLIK', photo: FACE[s.id + s.name], info: suspectInfo(s, c, P), s: s, c: c };
  }
  var n = D.nodes.filter(function (q) { return q.id === id; })[0];
  if (n) {
    if (MCACHE[id]) return MCACHE[id];
    var G = D.GROUPS.filter(function (g) { return g.id === n.g; })[0], M = groupMeta(G), R = prng(hashCode('m' + id)), reg = D.RG[G.region];
    var tr = [], v = n.risk - 8; for (var i = 0; i < 12; i++) { v = Math.max(5, Math.min(97, v + (n.risk - v) * 0.25 + (R() - .5) * 6)); tr.push(Math.round(v)); } tr[11] = n.risk;
    var m = { kind: 'member', id: n.id, name: n.name, g: isFemale(n.name) ? 'F' : 'M', age: n.age, region: G.region, district: reg.d[hashCode(id) % reg.d.length], cat: 'member', score: n.risk, base: 20,
      factors: [{ k: 'Vositachilik (betweenness)', v: String(n.bc), pts: Math.round(n.bcN * 30), src: 'Aloqalar grafi' }, { k: 'Guruh ichidagi aloqalar', v: n.deg + ' ta', pts: n.deg * 3, src: 'Mobil operator, aloqalar grafi' }, { k: 'Ishtirok etgan jinoyatlar', v: n.crimes + ' ta', pts: n.crimes * 4, src: 'Jinoyatlar bazasi' }, { k: 'Guruhdagi roli', v: n.role, pts: n.leader ? 15 : n.role === "Faol a'zo" ? 8 : 3, src: 'Louvain klasterlash' }],
      trend: tr, triggers: M.signals.slice(0, 2).map(function (q) { return { t: q.t, k: q.k, d: q.d, lvl: q.lvl }; }), status: null, pinfl: (isFemale(n.name) ? '4' : '3') + '••••••••••' + (10 + hashCode(id) % 90), updated: n.seen, catLabel: G.id + ' · ' + n.role, scoreLabel: 'XAVF', photo: NFACE[n.id], n: n, G: G, M: M };
    m.info = personInfo(m); m.info.basis = "Uyushgan guruh a'zosi (" + G.id + ' · ' + G.title + ')'; m.info.since = M.first; m.info.phone = n.phone;
    MCACHE[id] = m; return m;
  }
  return null;
}

/* ---------------- Yon oyna ---------------- */
GA.person = function (el) {
  var p = personModel(el.dataset.id); if (!p) return;
  if (S.pOpen !== p.id || !document.querySelector('#overlay .drawer-p')) { S.pOpen = p.id; S.pTab = el.dataset.tab || 'info'; addAudit(p.kind === 'suspect' ? "Gumonlanuvchi profilini ko'rdi" : p.kind === 'member' ? "UJG a'zosi profilini ko'rdi" : "Shaxs profilini ko'rdi", p.id); }
  var I = p.info, tab = S.pTab || 'info', L = LVL[lvl(p.score)], url = p.photo, K = p.kind;
  var tabs = [['info', "Shaxsiy ma'lumotlar", 'user'], ['risk', K === 'suspect' ? 'Moslik tahlili' : K === 'member' ? "Guruhdagi o'rni" : 'Xavf tahlili', 'gauge'], ['seen', 'Harakatlar', 'route'], ['fam', K === 'member' ? 'Oila va guruh' : 'Oila va aloqalar', 'users'], K === 'member' ? ['crimes', 'Jinoyatlar', 'file'] : ['rev', "Ko'rib chiqish", 'check']];
  if (!tabs.some(function (t) { return t[0] === tab; })) tab = S.pTab = 'info';
  var fact = function (ic, k, v) { return '<div class="pfact"><div class="pfact-ic">' + icon(ic, 15) + '</div><div><span>' + k + '</span><b>' + v + '</b></div></div>'; };
  var body;
  if (tab === 'info') body =
    '<div class="pfacts">' + fact('calendar', "Tug'ilgan sana", I.birth + ' · ' + p.age + ' yosh') + fact('pin', "Tug'ilgan joyi", esc(I.birthPlace)) + fact('shield', 'Fuqaroligi / millati', esc(I.citizen) + ' · ' + esc(I.nat)) + fact('key', 'Pasport', esc(I.passport)) + fact('hash', 'JShShIR', p.pinfl) + fact('phone', 'Telefon', I.phone + (I.phone2 ? '<br>' + I.phone2 : '')) +
    fact('mapPin2', 'Doimiy manzil', esc((K === 'suspect' ? '' : D.RG[p.region].short + ', ') + I.addr) + (I.mahalla ? '<br><span class="muted small">' + esc(I.mahalla) + '</span>' : '')) + (I.temp ? fact('route', 'Vaqtincha manzil', esc(I.temp)) : '') + fact('users', 'Oilaviy holati', esc(I.marital) + (I.children ? ', ' + I.children + ' farzand' : '')) + fact('book', "Ma'lumoti", esc(I.edu)) + fact('workflow', 'Bandligi', esc(I.work)) + fact('user', 'Tashqi belgilari', I.height + ' sm · ' + I.weight + ' kg · ko\'zi ' + esc(I.eyes.toLowerCase()) + '<br><span class="muted small">' + esc(I.marks) + '</span>') + (I.vehicle ? fact('car', 'Transport vositasi', esc(I.vehicle)) : '') + '</div>' +
    '<div class="pbox"><div class="pbox-h">' + icon('shield', 15) + ' Hisob ma\'lumotlari</div><dl class="kv"><dt>Toifa</dt><dd>' + esc(p.catLabel) + '</dd><dt>Asos</dt><dd>' + esc(I.basis) + '</dd><dt>' + (K === 'suspect' ? 'Hodisa sanasi' : 'Hisobga olingan') + '</dt><dd>' + I.since + '</dd><dt>Mas\'ul xodim</dt><dd>' + esc(I.inspector) + '</dd><dt>Yangilangan</dt><dd>' + esc(p.updated) + '</dd></dl></div>' +
    '<div class="row" style="gap:6px"><span class="muted small">Manba:</span>' + ['Pasport (IIV)', '"Raqamli hukumat"', 'FHDYo', K === 'member' ? 'Aloqalar grafi' : '"Onlayn Mahalla"', K === 'suspect' ? 'Jinoyatlar bazasi' : 'Profilaktika reestri'].map(SRC_TAG).join('') + '</div>';
  else if (tab === 'risk') {
    var wf = '<div class="pbox"><div class="pbox-h">' + icon('layers', 15) + (K === 'suspect' ? ' Moslik qanday hisoblandi' : ' Ball qanday yig\'ildi') + ' <span class="muted" style="font-weight:500">· izohlanuvchi model</span></div>' + waterfall(p) + '<div class="small muted" style="margin-top:8px">' + (K === 'suspect' ? "Moslik balli ehtimoliy ko'rsatkich — dalil emas." : 'Ijobiy omillar (yashil) ballni kamaytiradi. Tibbiy ma\'lumotlar hisobga olinmaydi.') + '</div></div>';
    var ctx = K === 'suspect' ? '<div class="pbox"><div class="pbox-h">' + icon('folder', 15) + ' Jinoyat ishi</div><dl class="kv"><dt>Ish</dt><dd class="mono">' + p.c.id + '</dd><dt>Turi</dt><dd>' + esc(p.c.type) + ' · ' + esc(p.c.art) + '</dd><dt>Joy va vaqt</dt><dd>' + esc(p.c.place) + ' · ' + p.c.time + '</dd><dt>Asosiy dalil</dt><dd>' + esc(p.s.note) + '</dd></dl></div>'
      : K === 'member' ? '<div class="pbox"><div class="pbox-h">' + icon('share', 15) + ' Guruhdagi o\'rni</div><div class="row" style="gap:12px">' + '<span class="pill nd" style="background:' + p.G.color + ';color:#fff">' + p.G.id + '</span><b>' + esc(p.G.title) + '</b></div><dl class="kv" style="margin-top:10px"><dt>Roli</dt><dd>' + esc(p.n.role) + '</dd><dt>Vositachilik bo\'yicha</dt><dd>#' + (p.M.mem.indexOf(p.n) + 1) + ' / ' + p.M.mem.length + '</dd><dt>Holati</dt><dd>' + esc(p.n.status) + '</dd></dl></div>'
      : '';
    var trend = p.trend ? '<div class="pbox"><div class="pbox-h">' + icon('activity', 15) + ' 12 oylik dinamika</div>' + lineChart({ labels: D.MLABELS, h: 170, min: 0, max: 100, threshold: 67, series: [{ name: 'Xavf balli', values: p.trend, color: L.c, dots: 1 }] }) + '</div>' : '';
    body = wf + ctx + trend + '<div class="pbox"><div class="pbox-h">' + icon('sparkles', 15) + (K === 'suspect' ? ' Tavsiya etilgan tezkor-qidiruv harakatlari' : ' Tavsiya etilgan choralar') + '</div><div class="recs">' + I.recs.map(function (r) { return '<div class="rec"><div class="a-ic green">' + icon(r[2], 15) + '</div><div><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div></div>'; }).join('') + '</div></div>' + LEGAL_NOTE;
  } else if (tab === 'seen') body =
    '<div class="pbox"><div class="pbox-h">' + icon('face', 15) + ' "Xavfsiz shahar" qayd etilishlari</div><div class="seen">' + I.seen.map(function (x) { var face = /moslik/i.test(x.what); return '<div class="seen-i"><div class="seen-f">' + (face ? cctvFrame((K === 'person' ? p.id + p.name : K === 'suspect' ? p.s.id + p.s.name : p.id + p.name), { cam: 'CAM ' + x.cam, stamp: x.date + ' ' + x.time, match: +String(x.what).replace(/\D/g, '') }) : '<div class="cctv-empty">' + icon('car', 24) + '<b>' + esc(x.what) + '</b></div>') + '</div><div><b>' + esc(x.place) + '</b><div class="small muted">' + x.date + ' · ' + x.time + ' · ' + esc(x.cam) + '</div><div class="row" style="gap:4px;margin-top:4px"><span class="tag">' + esc(x.what) + '</span>' + (x.night ? pill('Tungi vaqt', 'p-purple') : '') + (x.key ? pill('Hodisa vaqtida', 'p-red') : '') + '</div></div></div>'; }).join('') + '</div></div>' +
    (p.triggers ? '<div class="pbox"><div class="pbox-h">' + icon('zap', 15) + (K === 'member' ? ' Guruh signallari' : ' Real vaqt triggerlari') + '</div><div class="alerts">' + p.triggers.map(function (t) { return '<div class="alert"><div class="a-ic ' + t.lvl + '">' + icon('radio', 15) + '</div><div class="a-t"><b>' + esc(t.k) + '</b><p>' + esc(t.d) + '</p></div><time>' + t.t + '</time></div>'; }).join('') + '</div></div>' : '');
  else if (tab === 'fam') {
    body = '<div class="pbox"><div class="pbox-h">' + icon('users', 15) + ' Oila a\'zolari ' + SRC_TAG('FHDYo') + '</div><div class="fam" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">' + I.fam.map(function (f) { return '<div class="fm">' + photoBox(f.photo, f.name, 52) + '<div style="min-width:0"><div class="small muted b">' + esc(f.rel) + '</div><b style="display:block">' + esc(f.name) + '</b><div class="small muted">' + (f.by ? f.by + '-yil · ' : '') + esc(f.note) + '</div>' + (f.flag ? pill(f.flagT || 'Diqqat', f.flag) : '') + '</div></div>'; }).join('') + '</div></div>';
    if (K === 'member') { var links = D.edges.filter(function (e) { return e.s === p.id || e.t === p.id; }).map(function (e) { return { o: D.nodes.filter(function (q) { return q.id === (e.s === p.id ? e.t : e.s); })[0], type: e.type }; }); body += '<div class="pbox"><div class="pbox-h">' + icon('share', 15) + ' Guruh ichidagi aloqalari ' + SRC_TAG('Aloqalar grafi') + '</div><div class="wct">' + links.map(function (l) { return '<div class="topc" data-act="person" data-id="' + l.o.id + '">' + photoBox(NFACE[l.o.id], l.o.name, 30) + '<div style="min-width:0;flex:1"><b class="small">' + esc(l.o.name) + '</b><div class="small muted">' + D.ETYPES[l.type] + (l.o.g !== p.n.g ? ' · ' + l.o.g : '') + '</div></div></div>'; }).join('') + '</div></div>'; }
    else if (K === 'suspect') body += '<div class="pbox"><div class="pbox-h">' + icon('share', 15) + ' Yaqin aloqalar ' + SRC_TAG('Aloqalar grafi') + '</div><div class="wct">' + I.contacts.map(function (k) { var su = p.c.suspects.filter(function (o) { return o.name === k[0]; })[0]; return '<div class="topc"' + (su ? ' data-act="person" data-id="' + su.id + '"' : ' style="cursor:default"') + '>' + (su ? photoBox(FACE[su.id + su.name], su.name, 30) : avatar(k[0], 30)) + '<div style="min-width:0;flex:1"><b class="small">' + esc(k[0]) + '</b><div class="small muted">' + esc(k[1]) + ' · ' + esc(k[2]) + '</div></div></div>'; }).join('') + '</div></div>';
    else body += '<div class="pbox"><div class="pbox-h">' + icon('share', 15) + ' Aloqalar</div>' + (I.links ? '<p class="small">Sudlangan shaxslar bilan aloqalar: <b>' + esc(I.links) + '</b> (aloqalar grafi asosida).</p>' : '<p class="small muted">Sudlangan shaxslar bilan aloqa aniqlanmagan.</p>') + '</div>';
  } else if (tab === 'crimes') { var cr = p.M.crimes.filter(function (k) { return k.who.indexOf(p.n) >= 0; }); body = '<div class="pbox"><div class="pbox-h">' + icon('file', 15) + ' Ishtirok etgan jinoyatlar ' + SRC_TAG('Jinoyatlar bazasi') + '</div>' + (cr.length ? cr.map(function (k) { return '<div class="li"><div class="a-ic red">' + icon('alert', 14) + '</div><div class="grow"><b>' + esc(k.type) + '</b><small>' + k.date + ' · ' + esc(k.place) + ' · ' + k.id + ' · ' + esc(k.dmg) + '</small></div>' + pill(k.st, 'p-gray') + '</div>'; }).join('') : '<div class="small muted">So\'nggi epizodlarda qayd etilmagan.</div>') + '</div>' + LEGAL_NOTE; }
  else { var canR = canReview(), kk = K === 'suspect' ? 'suspect' : 'person'; body =
    '<div class="pbox"><div class="pbox-h">' + icon('check', 15) + " Mas'ul xodim qarori</div>" + (p.status === 'pending' ? '<p class="small muted" style="margin-bottom:12px">Natija hali ko\'rib chiqilmagan. Qaror izoh bilan qabul qilinadi va audit jurnaliga yoziladi.</p>' + (canR ? '<div class="row"><button class="btn btn-ok" data-act="rev" data-kind="' + kk + '" data-id="' + p.id + '" data-d="approved">' + icon('check', 15) + ' Tasdiqlash</button><button class="btn btn-no" data-act="rev" data-kind="' + kk + '" data-id="' + p.id + '" data-d="rejected">' + icon('x', 15) + ' Rad etish</button></div>' : '<div class="note warn">' + icon('lock', 16) + '<div>Sizning rolingizda tasdiqlash huquqi yo\'q.</div></div>') :
      '<dl class="kv"><dt>Qaror</dt><dd>' + revPill(p.status) + '</dd><dt>Xodim</dt><dd>' + esc(p.reviewer || '—') + '</dd><dt>Sana</dt><dd>' + (p.reviewedAt || '—') + '</dd><dt>Izoh</dt><dd style="font-weight:500">' + esc(p.comment || '—') + '</dd></dl>') + '</div>' + LEGAL_NOTE +
    '<div class="small muted">Shaxs natija ustidan amaldagi qonunchilik asosida shikoyat qilishi mumkin. Asossiz yozuvlar chiqariladi va bu haqda jurnalda yozuv qoldiriladi.</div>'; }
  var stat = K === 'member' ? pill(p.n.status, /Qidiruv/.test(p.n.status) ? 'p-red' : /Qamoq/.test(p.n.status) ? 'p-gray' : 'p-blue') : revPill(p.status);
  var extraBtn = K === 'suspect' ? '<button class="btn btn-sm btn-soft" data-act="openCase" data-id="' + p.c.id + '">' + icon('folder', 14) + ' Ish jildini ochish</button>' : K === 'member' ? '<button class="btn btn-sm btn-soft" data-act="openGroup" data-g="' + p.G.id + '">' + icon('share', 14) + ' Guruhni ochish</button>' : '<button class="btn btn-sm" data-act="toastInfo" data-m="Kuzatuvga olish bo\'yicha taklif rahbarga yuborildi (demo)">' + icon('eye', 14) + ' Kuzatuvga olish taklifi</button>';
  openDrawer(
    '<div class="phero" style="--rc:' + L.c + '"><button class="icon-btn phero-x" data-act="close">' + icon('x', 18) + '</button>' +
    '<div class="phero-photo">' + (url ? '<img src="' + url + '" alt="">' : avatar(p.name, 180)) + '<span class="phero-score" style="background:' + L.c + '">' + p.score + '</span></div>' +
    '<div class="phero-main"><div class="row" style="gap:6px">' + (K === 'member' ? '<span class="pill nd" style="background:' + p.G.color + ';color:#fff">' + esc(p.catLabel) + '</span>' : pill(p.catLabel, 'p-navy', true)) + stat + '</div><h2>' + esc(p.name) + '</h2><div class="phero-sub mono">' + p.id + ' · JShShIR ' + p.pinfl + '</div>' +
    '<div class="phero-stats"><div><span>Yosh</span><b>' + p.age + '</b></div><div><span>Hudud</span><b>' + esc(D.RG[p.region].short) + '</b></div><div><span>' + (K === 'suspect' ? 'Ish' : K === 'member' ? 'Guruhda' : 'Hisobda') + '</span><b>' + (K === 'suspect' ? p.c.id.slice(-6) : K === 'member' ? p.M.first.slice(-4) + '-y.dan' : I.since.slice(-4) + '-y.dan') + '</b></div><div><span>Oxirgi qayd</span><b>' + (I.seen[0] ? I.seen[0].date.slice(0, 5) + ' ' + I.seen[0].time : '—') + '</b></div></div></div>' +
    '<div class="phero-g">' + gauge2(p.score, p.scoreLabel) + '</div></div>' +
    '<div class="dtabs">' + tabs.map(function (t) { return '<button class="dtab ' + (tab === t[0] ? 'on' : '') + '" data-act="pTab" data-t="' + t[0] + '" data-id="' + p.id + '">' + icon(t[2], 15) + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="modal-b stack" style="gap:14px">' + body + '</div>' +
    '<div class="pfoot"><button class="btn btn-sm" data-act="export" data-f="PDF">' + icon('download', 14) + ' Profil (PDF)</button>' + extraBtn + '<span class="sp"></span><span class="small muted">' + icon('hash', 12) + ' ko\'rish audit jurnaliga yozildi</span></div>');
  var dp = document.querySelector('.drawer-p'); if (dp) dp.classList.add('wide');
};
GA.ocgMember = function (id) { GA.person({ dataset: { id: id } }); };
GA.openGroup = function (el) { S.f.ocg = el.dataset.g; closeOverlay(); if (S.page === 'ocg') rerender(); else go('ocg'); };

/* Gumonlanuvchi: profilni ochish asosi so'raladi, keyin yon oyna ochiladi */
GA.suspectDrawer = function (id) { if (S.profAccess && S.profAccess[id]) { GA.person({ dataset: { id: id } }); return; } S.afterProf = 'drawer'; GA.profAsk({ dataset: { id: id } }); };
var _profOk0 = GA.profOk;
GA.profOk = function (el) {
  if (S.afterProf !== 'drawer') return _profOk0(el);
  S.afterProf = null; var why = document.getElementById('profWhy').value, note = document.getElementById('profNote').value.trim(), x = findSuspect(el.dataset.id), n = new Date();
  S.profAccess = S.profAccess || {}; S.profAccess[x.s.id] = { why: why + (note ? ' — ' + note : ''), t: D.dstr(n) + ' ' + D.tstr(n), by: me().user };
  addAudit("Shaxs profilini ochdi (asos: " + why + ')', x.s.id + ' · ' + x.c.id); closeOverlay(); GA.person({ dataset: { id: x.s.id } });
};
var _close1 = GA.close; GA.close = function (el) { S.afterProf = null; _close1(el); };
var _revOk0 = GA.revOk;
GA.revOk = function (el) { var pr = S.pendingRev; _revOk0(el); if (pr && pr.drawer && pr.kind === 'suspect' && !document.getElementById('revC') && !document.querySelector('.drawer-p')) GA.person({ dataset: { id: pr.id } }); };

/* Ishlar sahifasi (eski Gumonlanuvchilar) — qator bosish Ish jildida ishlaydi */
var _susClick0 = P.suspects.click;
P.suspects.click = function (e) { if (!e.target.closest('button')) { var r = e.target.closest('[data-sus]'); if (r) { GA.suspectDrawer(r.dataset.sus); return true; } } return _susClick0 ? _susClick0.call(this, e) : false; };
