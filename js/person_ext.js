/* ==========================================================================
   Xavf ro'yxati: shaxs yon oynasi (yangi dizayn) — katta SI fotosurati,
   shaxsiy ma'lumotlar, ball tarkibi (waterfall), harakatlar, oila, ko'rib chiqish.
   Barcha ma'lumotlar to'qima; yuzlar real bo'lmagan odamlarniki (SI).
   ========================================================================== */
var PFACE = {}, NAME_FACE = {};
(function () {
  var M = [['pm01', 30], ['pm02', 25], ['pm03', 30], ['pm04', 28], ['pm05', 46], ['pm06', 20], ['pm07', 48], ['pm08', 46], ['pm09', 27], ['pm10', 36], ['pm11', 47], ['pm12', 30], ['pm13', 32], ['pm14', 25], ['pm15', 21], ['pm16', 31], ['pm17', 33], ['pm18', 47], ['pm19', 36], ['pm20', 47], ['pm21', 33], ['pm22', 45], ['pm23', 45], ['pm24', 32], ['pm25', 22], ['pm26', 44], ['pm27', 30], ['pm28', 33], ['pm29', 56], ['pm30', 40], ['pm31', 32], ['pm32', 36], ['pm33', 30], ['pm34', 36], ['pm35', 40], ['pm36', 56], ['pm37', 28], ['pm38', 40], ['pm39', 38], ['pm40', 40], ['pm41', 45], ['pm42', 26], ['pm43', 40], ['pm44', 38], ['pm45', 22], ['pm46', 60], ['pm47', 46], ['pm48', 46], ['pm49', 38]];
  var F = [['pf01', 40], ['pf02', 35], ['pf03', 32], ['pf04', 30], ['pf05', 28], ['pf06', 38], ['pf07', 42], ['pf08', 36], ['pf09', 52], ['pf10', 38], ['pf11', 45], ['pf12', 40], ['pf13', 30], ['pf14', 42], ['pf15', 40], ['pf16', 34], ['pf17', 45], ['pf18', 28]];
  var used = {};
  D.persons.forEach(function (p) {
    var pool = p.g === 'F' ? F : M, free = pool.filter(function (x) { return !used[x[0]]; }); if (!free.length) free = pool;
    var best = free.slice().sort(function (a, b) { return Math.abs(a[1] - p.age) - Math.abs(b[1] - p.age); })[0];
    used[best[0]] = 1; p.age = best[1] + (hashCode(p.id) % 3) - 1;
    var url = 'assets/faces/' + best[0] + '.jpg'; PFACE[p.id] = url; NAME_FACE[p.name] = url; FACE[p.id + p.name] = url;
  });
})();
// Avatar: SI fotosi bo'lgan shaxslar uchun rasm
var _avatar0 = avatar;
avatar = function (name, size) {
  var u = NAME_FACE[name]; if (!u) return _avatar0(name, size); size = size || 34;
  return '<div class="avatar" style="width:' + size + 'px;height:' + size + 'px;border-radius:' + Math.round(size * .3) + 'px;overflow:hidden;background:var(--card-2)"><img src="' + u + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;object-position:50% 30%"></div>';
};

/* ---------------- Shaxsiy ma'lumotlar generatori ---------------- */
var PINFO = {};
function personInfo(p) {
  if (PINFO[p.id]) return PINFO[p.id];
  var R = prng(hashCode('pi' + p.id)), ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); }, pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var reg = D.RG[p.region], by = 2026 - p.age, fem = p.g === 'F', sur = p.name.split(' ')[0], base = fem ? sur.replace(/a$/, '') : sur;
  var has = function (k) { return p.factors.some(function (f) { return f.k.indexOf(k) === 0; }); };
  var fv = function (k) { var f = p.factors.filter(function (x) { return x.k.indexOf(k) === 0; })[0]; return f ? f.v : null; };
  var used = {}, face = function (pool) { var o = FPOOL[pool].filter(function (x) { return !used[x]; }); var f = o[Math.floor(R() * o.length)]; used[f] = 1; return 'assets/faces/' + f + '.jpg'; };
  var mob = function () { return '+998 ' + pick(['90', '91', '93', '94', '97', '99', '88', '33']) + ' •••-••-' + ri(10, 99); };
  var I = {
    birth: p2(ri(1, 28)) + '.' + p2(ri(1, 12)) + '.' + by, birthPlace: pick(reg.d) + ', ' + reg.short, citizen: "O'zbekiston Respublikasi", nat: pick(["O'zbek", "O'zbek", "O'zbek", 'Tojik', 'Qozoq', 'Rus']),
    passport: pick(['AA', 'AB', 'AC', 'AD']) + ' ••• ' + ri(1000, 9999) + ' · ' + p2(ri(1, 28)) + '.' + p2(ri(1, 12)) + '.' + ri(2016, 2024) + ' gacha ' + ri(2026, 2034),
    addr: p.district + ', ' + pick(STREETS) + " ko'chasi, " + ri(1, 160) + '-uy' + (R() < 0.4 ? ', ' + ri(1, 90) + '-xonadon' : ''), mahalla: pick(['Navro\'z', 'Bog\'bon', 'Do\'stlik', 'Istiqlol', 'Guliston', 'Yangi hayot', 'Mehnat']) + ' MFY',
    temp: R() < 0.25 ? pick(['Toshkent sh., Sergeli t. (ijarada, 2026-yil sentabrdan)', 'Rossiya, Moskva sh. (mehnat migratsiyasi, 2025)', 'Samarqand sh. (talabalar turar joyi)']) : null,
    phone: mob(), phone2: R() < 0.45 ? mob() : null,
    marital: fem ? pick(['Turmushda', 'Ajrashgan', 'Turmush qurmagan']) : pick(['Uylangan', 'Ajrashgan', 'Uylanmagan']), children: ri(0, 4),
    edu: pick(["O'rta maxsus (kollej)", "O'rta maxsus (kollej)", 'Umumiy o\'rta (maktab)', 'Oliy (bakalavr)', 'Oliy (tugallanmagan)']),
    work: has('Ishsizlik') ? 'Rasmiy ish joyi yo\'q · ' + fv('Ishsizlik') : has('Doimiy ish joyi') ? pick(['Qurilish kompaniyasi, usta', 'Avtoservis, chilangar', 'Bozor, sotuvchi', 'Taksi haydovchisi', 'Ishlab chiqarish korxonasi, operator']) + ' · ' + fv('Doimiy ish joyi') : pick(['Norasmiy band (kunlik ish)', 'Mavsumiy ishchi', 'YaTT — maishiy xizmat']),
    height: fem ? ri(155, 172) : ri(165, 190), weight: fem ? ri(50, 78) : ri(60, 98), eyes: pick(["Qo'ng'ir", "Qora", "Yashil-qo'ng'ir"]), marks: pick(["Chap bilagida tatuirovka", "Iyagida chandiq", "Maxsus belgilar yo'q", "O'ng qo'lida kuyish izi", "Qoshida chandiq"]),
    since: p2(ri(1, 28)) + '.' + p2(ri(1, 12)) + '.' + ri(2019, 2025), inspector: pick(D.OFFICERS), basis: p.cat === 'prof' ? pick(['Muqaddam sudlangan (JK 169-m.)', "Ma'muriy nazorat (sud qarori)", 'Maishiy zo\'ravonlik bo\'yicha', 'Giyohvandlik bo\'yicha']) : p.cat === 'watch' ? 'Tezkor kuzatuv (ruxsatnoma asosida)' : 'SI modeli signali (tasdiqlanmagan)'
  };
  if (/Uylanmagan|Turmush qurmagan/.test(I.marital)) I.children = 0;
  I.vehicle = R() < 0.4 ? pick(['Chevrolet Nexia 3', 'Chevrolet Cobalt', 'Daewoo Matiz', 'Chevrolet Damas']) + ', ' + ri(2008, 2022) + ' · DRN ' + p2(ri(1, 95)) + ' ' + pick(['A', 'K', 'Y']) + ' ••• ' + pick(['BA', 'KA', 'YB']) : null;
  // so'nggi qayd etilishlar
  I.seen = []; var ns = ri(3, 5);
  for (var i = 0; i < ns; i++) { var d = new Date(D.NOW.getTime() - ri(2, 60 * 24 * 12) * 6e4); I.seen.push({ t: d, date: dmy(d), time: hm(d), cam: '#' + p.region + '-0' + ri(100, 899), place: pick(reg.d) + ', ' + pick(STREETS) + " ko'ch.", what: (R() < 0.75 || !I.vehicle) ? 'Yuz · moslik ' + ri(84, 98) + '%' : 'DRN qayd etildi', night: d.getHours() < 6 || d.getHours() >= 22 }); }
  I.seen.sort(function (a, b) { return b.t - a.t; });
  // oila
  I.fam = [];
  I.fam.push({ rel: fem ? 'Otasi' : 'Otasi', name: base + ' ' + pick(['Abdulla', 'Karim', 'Shavkat', 'Rustam', 'Tohir']), by: by - ri(24, 32), photo: face('oldM'), note: R() < 0.3 ? 'Vafot etgan' : pick(['Pensioner', 'Haydovchi', 'Dehqon']) });
  I.fam.push({ rel: 'Onasi', name: base + 'a ' + pick(['Mavluda', 'Saodat', 'Zulfiya', 'Gavhar', 'Dilbar']), by: by - ri(21, 28), photo: face('oldF'), note: pick(['Uy bekasi', 'Pensioner', 'Tikuvchi']) });
  if (/Uylangan|Turmushda/.test(I.marital)) I.fam.push({ rel: fem ? 'Eri' : 'Rafiqasi', name: fem ? pick(['Karimov', 'Saidov', 'Nurmatov']) + ' ' + pick(['Anvar', 'Jasur', 'Sardor']) : pick(['Karimova', 'Saidova', 'Hamidova']) + ' ' + pick(['Dilnoza', 'Malika', 'Nodira', 'Zarina']), by: by + ri(-3, 4), photo: fem ? null : face('youngF'), note: 'Birga yashaydi' });
  if (I.children) I.fam.push({ rel: 'Farzandlari', name: I.children + ' nafar', by: null, photo: null, note: 'Voyaga yetmagan', minor: true });
  if (has('Qidiruvdagi shaxs')) I.fam.push({ rel: 'Bog\'liq shaxs', name: pick(['Ortiqov', 'Boboyev', 'Zokirov']) + ' ' + pick(['Islom', 'Botir', 'Laziz']), by: by + ri(-6, 6), photo: null, note: 'Qidiruvda · ' + fv('Qidiruvdagi shaxs'), flag: 'p-red' });
  if (has('Sudlanganlar bilan')) I.links = fv('Sudlanganlar bilan');
  // tavsiya etilgan profilaktik choralar (ijobiy yondashuv)
  I.recs = [];
  if (has('Ishsizlik')) I.recs.push(['Bandlikka ko\'maklashish', 'Tuman bandlik markaziga yo\'llanma, kasb-hunar kursi', 'workflow']);
  if (has('Giyohvandlik')) I.recs.push(['Narkolog nazorati', 'Reabilitatsiya dasturiga yo\'naltirish (ixtiyoriy)', 'shield']);
  if (has('Maishiy janjal') || has('Himoya orderi')) I.recs.push(['Oilaviy profilaktika', 'Mahalla va xotin-qizlar faoli bilan birgalikda suhbat', 'users']);
  if (has('Sudlanganlar bilan') || has('Oldin sudlangan')) I.recs.push(['Profilaktik suhbat', 'Uchastka inspektori tomonidan oyiga 1 marta', 'msg']);
  if (!I.recs.length) I.recs.push(['Monitoring', 'Qo\'shimcha chora talab etilmaydi, 3 oydan keyin qayta baholash', 'eye']);
  PINFO[p.id] = I; return I;
}

/* ---------------- Vizual elementlar ---------------- */
function gauge(v) {
  var c = LVL[lvl(v)].c, r = 70, L = Math.PI * r;
  return '<svg viewBox="-6 0 192 112" style="width:186px;height:112px;display:block;overflow:visible"><path d="M20,96 A70,70 0 0 1 160,96" fill="none" stroke="var(--track)" stroke-width="14" stroke-linecap="round"/>' +
    '<path d="M20,96 A70,70 0 0 1 160,96" fill="none" stroke="' + c + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (L * v / 100).toFixed(1) + ' ' + L.toFixed(1) + '"/>' +
    [0, 33, 67, 100].map(function (t) { var a = Math.PI * (1 - t / 100), x = 90 + Math.cos(a) * 82, y = 96 - Math.sin(a) * 82; return '<text x="' + x.toFixed(0) + '" y="' + (y + 3).toFixed(0) + '" font-size="9" fill="var(--muted)" text-anchor="middle">' + t + '</text>'; }).join('') +
    '<text x="90" y="88" text-anchor="middle" font-size="36" font-weight="800" fill="' + c + '" font-family="inherit">' + v + '</text><text x="90" y="106" text-anchor="middle" font-size="11" font-weight="700" fill="var(--muted)" font-family="inherit">' + LVL[lvl(v)].t.toUpperCase() + ' XAVF</text></svg>';
}
function waterfall(p) {
  var sum = p.factors.reduce(function (a, f) { return a + f.pts; }, 0), k = sum ? (p.score - p.base) / sum : 1, run = p.base, rows = [];
  rows.push({ k: 'Bazaviy daraja', v: '(hudud, yosh guruhi)', a: 0, b: p.base, d: p.base, base: 1 });
  p.factors.forEach(function (f, i) { var d = i === p.factors.length - 1 ? p.score - run : Math.round(f.pts * k); rows.push({ k: f.k, v: f.v, src: f.src, a: run, b: run + d, d: d }); run += d; });
  rows.push({ k: 'Yakuniy xavf balli', v: '', a: 0, b: p.score, d: p.score, total: 1 });
  var col = LVL[lvl(p.score)].c;
  return '<div class="wf">' + rows.map(function (r) {
    var lo = Math.max(0, Math.min(r.a, r.b)), w = Math.max(1.2, Math.abs(r.b - r.a)), neg = r.d < 0 && !r.base && !r.total;
    var fill = r.total ? col : r.base ? '#94A3B8' : neg ? '#16A36A' : _mix(col.length === 7 ? col : '#E5484D', 0.15);
    return '<div class="wf-row' + (r.total ? ' tot' : '') + '"' + (r.src ? ' data-tip="Manba: ' + esc(r.src) + '"' : '') + '><div class="wf-k"><b>' + esc(r.k) + '</b><span>' + esc(r.v) + '</span></div><div class="wf-t">' + [25, 50, 75].map(function (g) { return '<i class="wf-g" style="left:' + g + '%"></i>'; }).join('') + '<i class="wf-b" style="left:' + lo + '%;width:' + w + '%;background:' + fill + '"></i></div><div class="wf-v ' + (neg ? 't-green' : '') + '">' + (r.base || r.total ? r.d : (r.d > 0 ? '+' : '−') + Math.abs(r.d)) + '</div></div>';
  }).join('') + '<div class="wf-axis"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div></div>';
}

/* ---------------- Yon oyna ---------------- */
GA.person = function (el) {
  var p = findObj('person', el.dataset.id); if (!p) return;
  if (S.pOpen !== p.id || !document.querySelector('#overlay .drawer-p')) { S.pOpen = p.id; S.pTab = el.dataset.tab || 'info'; addAudit("Shaxs profilini ko'rdi", p.id); }
  var I = personInfo(p), tab = S.pTab || 'info', L = LVL[lvl(p.score)], url = PFACE[p.id];
  var tabs = [['info', "Shaxsiy ma'lumotlar", 'user'], ['risk', 'Xavf tahlili', 'gauge'], ['seen', 'Harakatlar', 'route'], ['fam', 'Oila va aloqalar', 'users'], ['rev', "Ko'rib chiqish", 'check']];
  var fact = function (ic, k, v) { return '<div class="pfact"><div class="pfact-ic">' + icon(ic, 15) + '</div><div><span>' + k + '</span><b>' + v + '</b></div></div>'; };
  var body;
  if (tab === 'info') body =
    '<div class="pfacts">' + fact('calendar', "Tug'ilgan sana", I.birth + ' · ' + p.age + ' yosh') + fact('pin', "Tug'ilgan joyi", esc(I.birthPlace)) + fact('shield', 'Fuqaroligi / millati', esc(I.citizen) + ' · ' + esc(I.nat)) + fact('key', 'Pasport', esc(I.passport)) + fact('hash', 'JShShIR', p.pinfl) + fact('phone', 'Telefon', I.phone + (I.phone2 ? '<br>' + I.phone2 : '')) +
    fact('mapPin2', 'Doimiy manzil', esc(D.RG[p.region].short + ', ' + I.addr) + '<br><span class="muted small">' + esc(I.mahalla) + '</span>') + (I.temp ? fact('route', 'Vaqtincha manzil', esc(I.temp)) : '') + fact('users', 'Oilaviy holati', esc(I.marital) + (I.children ? ', ' + I.children + ' farzand' : '')) + fact('book', "Ma'lumoti", esc(I.edu)) + fact('workflow', 'Bandligi', esc(I.work)) + fact('user', 'Tashqi belgilari', I.height + ' sm · ' + I.weight + ' kg · ko\'zi ' + esc(I.eyes.toLowerCase()) + '<br><span class="muted small">' + esc(I.marks) + '</span>') + (I.vehicle ? fact('car', 'Transport vositasi', esc(I.vehicle)) : '') + '</div>' +
    '<div class="pbox"><div class="pbox-h">' + icon('shield', 15) + ' Hisob ma\'lumotlari</div><dl class="kv"><dt>Toifa</dt><dd>' + D.CATS[p.cat] + '</dd><dt>Asos</dt><dd>' + esc(I.basis) + '</dd><dt>Hisobga olingan</dt><dd>' + I.since + '</dd><dt>Uchastka inspektori</dt><dd>' + esc(I.inspector) + '</dd><dt>Yangilangan</dt><dd>' + p.updated + '</dd></dl></div>' +
    '<div class="row" style="gap:6px">' + ['Pasport (IIV)', '"Raqamli hukumat"', 'FHDYo', '"Onlayn Mahalla"', 'Profilaktika reestri'].map(SRC_TAG).join('') + '</div>';
  else if (tab === 'risk') body =
    '<div class="pbox"><div class="pbox-h">' + icon('layers', 15) + ' Ball qanday yig\'ildi <span class="muted" style="font-weight:500">· izohlanuvchi model v1.3</span></div>' + waterfall(p) + '<div class="small muted" style="margin-top:8px">Ijobiy omillar (yashil) ballni kamaytiradi. Tibbiy ma\'lumotlar hisobga olinmaydi.</div></div>' +
    '<div class="pbox"><div class="pbox-h">' + icon('activity', 15) + ' 12 oylik dinamika</div>' + lineChart({ labels: D.MLABELS, h: 170, min: 0, max: 100, threshold: 67, series: [{ name: 'Xavf balli', values: p.trend, color: L.c, dots: 1 }] }) + '</div>' +
    '<div class="pbox"><div class="pbox-h">' + icon('sparkles', 15) + ' Tavsiya etilgan profilaktik choralar</div><div class="recs">' + I.recs.map(function (r) { return '<div class="rec"><div class="a-ic green">' + icon(r[2], 15) + '</div><div><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div></div>'; }).join('') + '</div></div>' + LEGAL_NOTE;
  else if (tab === 'seen') body =
    '<div class="pbox"><div class="pbox-h">' + icon('face', 15) + ' "Xavfsiz shahar" qayd etilishlari <span class="muted" style="font-weight:500">· so\'nggi 12 kun</span></div><div class="seen">' + I.seen.map(function (x, i) { return '<div class="seen-i"><div class="seen-f">' + (/moslik/.test(x.what) ? cctvFrame(p.id + p.name, { cam: 'CAM ' + x.cam, stamp: x.date + ' ' + x.time, match: +x.what.replace(/\D/g, '') }) : '<div class="cctv-empty">' + icon('car', 24) + '<b>DRN qayd etildi</b><span>' + esc(I.vehicle ? I.vehicle.split(' · ')[1] || '' : 'Transport vositasi') + '</span></div>') + '</div><div><b>' + esc(x.place) + '</b><div class="small muted">' + x.date + ' · ' + x.time + ' · kamera ' + x.cam + '</div><div class="row" style="gap:4px;margin-top:4px"><span class="tag">' + esc(x.what) + '</span>' + (x.night ? pill('Tungi vaqt', 'p-purple') : '') + '</div></div></div>'; }).join('') + '</div></div>' +
    (p.triggers ? '<div class="pbox"><div class="pbox-h">' + icon('zap', 15) + ' Real vaqt triggerlari</div><div class="alerts">' + p.triggers.map(function (t) { return '<div class="alert"><div class="a-ic ' + t.lvl + '">' + icon('radio', 15) + '</div><div class="a-t"><b>' + esc(t.k) + '</b><p>' + esc(t.d) + '</p></div><time>' + t.t + '</time></div>'; }).join('') + '</div></div>' : '');
  else if (tab === 'fam') body =
    '<div class="pbox"><div class="pbox-h">' + icon('users', 15) + ' Oila a\'zolari ' + SRC_TAG('FHDYo') + '</div><div class="fam" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">' + I.fam.map(function (f) { return '<div class="fm">' + photoBox(f.photo, f.name, 52) + '<div style="min-width:0"><div class="small muted b">' + esc(f.rel) + '</div><b style="display:block">' + esc(f.name) + '</b><div class="small muted">' + (f.by ? f.by + '-yil · ' : '') + esc(f.note) + '</div>' + (f.flag ? pill('Diqqat', f.flag) : '') + '</div></div>'; }).join('') + '</div></div>' +
    '<div class="pbox"><div class="pbox-h">' + icon('share', 15) + ' Aloqalar</div>' + (I.links ? '<p class="small">Sudlangan shaxslar bilan aloqalar: <b>' + esc(I.links) + '</b> (aloqalar grafi asosida).</p>' : '<p class="small muted">Sudlangan shaxslar bilan aloqa aniqlanmagan.</p>') + '<button class="btn btn-sm" data-go="ocg" style="margin-top:8px">' + icon('share', 14) + ' Aloqalar grafida ko\'rish</button></div>';
  else body =
    '<div class="pbox"><div class="pbox-h">' + icon('check', 15) + " Mas'ul xodim qarori</div>" + (p.status === 'pending' ? '<p class="small muted" style="margin-bottom:12px">Natija hali ko\'rib chiqilmagan. Qaror izoh bilan qabul qilinadi va audit jurnaliga yoziladi.</p>' + (canReview() ? '<div class="row"><button class="btn btn-ok" data-act="rev" data-kind="person" data-id="' + p.id + '" data-d="approved">' + icon('check', 15) + ' Tasdiqlash</button><button class="btn btn-no" data-act="rev" data-kind="person" data-id="' + p.id + '" data-d="rejected">' + icon('x', 15) + ' Rad etish</button></div>' : '<div class="note warn">' + icon('lock', 16) + '<div>Sizning rolingizda tasdiqlash huquqi yo\'q.</div></div>') :
      '<dl class="kv"><dt>Qaror</dt><dd>' + revPill(p.status) + '</dd><dt>Xodim</dt><dd>' + esc(p.reviewer) + '</dd><dt>Sana</dt><dd>' + p.reviewedAt + '</dd><dt>Izoh</dt><dd style="font-weight:500">' + esc(p.comment) + '</dd></dl>') + '</div>' + LEGAL_NOTE +
    '<div class="small muted">Shaxs natija ustidan amaldagi qonunchilik asosida shikoyat qilishi mumkin. Asossiz yoki muddati o\'tgan yozuvlar ro\'yxatdan chiqariladi va bu haqda jurnalda yozuv qoldiriladi.</div>';
  openDrawer(
    '<div class="phero" style="--rc:' + L.c + '"><button class="icon-btn phero-x" data-act="close">' + icon('x', 18) + '</button>' +
    '<div class="phero-photo">' + (url ? '<img src="' + url + '" alt="">' : avatar(p.name, 180)) + '<span class="phero-score" style="background:' + L.c + '">' + p.score + '</span></div>' +
    '<div class="phero-main"><div class="row" style="gap:6px">' + pill(D.CATS[p.cat], 'p-navy', true) + revPill(p.status) + '</div><h2>' + esc(p.name) + '</h2><div class="phero-sub mono">' + p.id + ' · JShShIR ' + p.pinfl + '</div>' +
    '<div class="phero-stats"><div><span>Yosh</span><b>' + p.age + '</b></div><div><span>Hudud</span><b>' + esc(D.RG[p.region].short) + '</b></div><div><span>Hisobda</span><b>' + I.since.slice(-4) + '-y.dan</b></div><div><span>Oxirgi qayd</span><b>' + I.seen[0].date.slice(0, 5) + ' ' + I.seen[0].time + '</b></div></div></div>' +
    '<div class="phero-g">' + gauge(p.score) + '</div></div>' +
    '<div class="dtabs">' + tabs.map(function (t) { return '<button class="dtab ' + (tab === t[0] ? 'on' : '') + '" data-act="pTab" data-t="' + t[0] + '" data-id="' + p.id + '">' + icon(t[2], 15) + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="modal-b stack" style="gap:14px">' + body + '</div>' +
    '<div class="pfoot"><button class="btn btn-sm" data-act="export" data-f="PDF">' + icon('download', 14) + ' Profil (PDF)</button><button class="btn btn-sm" data-act="toastInfo" data-m="Kuzatuvga olish bo\'yicha taklif rahbarga yuborildi (demo)">' + icon('eye', 14) + ' Kuzatuvga olish taklifi</button><span class="sp"></span><span class="small muted">' + icon('hash', 12) + ' ko\'rish audit jurnaliga yozildi</span></div>');
  var dp = document.querySelector('.drawer-p'); if (dp) dp.classList.add('wide');
};
GA.pTab = function (el) { S.pTab = el.dataset.t; GA.person({ dataset: { id: el.dataset.id } }); var dp = document.querySelector('.drawer-p'); if (dp) dp.scrollTop = 0; };
var _close0 = GA.close; GA.close = function (el) { S.pOpen = null; _close0(el); };
