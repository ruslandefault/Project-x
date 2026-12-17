/* ==========================================================================
   Profil kengaytmasi: SI yuzlari (real bo'lmagan odamlar), oila a'zolari,
   chegara va ichki safarlar (poyezd/avia), kadastr, nomidagi bizneslar,
   telefon aloqalari (qo'ng'iroq, SMS matni, ovozli xabar pleyeri).
   Barcha shaxsiy ma'lumotlar to'qima.
   ========================================================================== */
var FACE = {};
var FPOOL = { oldM: ['o01', 'o02', 'o03'], oldF: ['o04', 'o05', 'w13', 'w14'], youngF: ['w01', 'w02', 'w03', 'w04', 'w05', 'w06', 'w07', 'w08', 'w09', 'w10', 'w11', 'w12', 'w15', 'w16', 'w17', 'w18', 'w19', 'w20'] };
(function () { // gumonlanuvchilarga yosh bo'yicha mos SI yuzi biriktiriladi
  var ph = [['m04', 24], ['m05', 26], ['m06', 27], ['m01', 30], ['m02', 36], ['m03', 38], ['m07', 40], ['m08', 40], ['m11', 45], ['m09', 46], ['m10', 46], ['m12', 46], ['m13', 50]];
  var sus = []; D.CASES.forEach(function (c) { c.suspects.forEach(function (s) { sus.push(s); }); });
  sus.slice().sort(function (a, b) { return a.age - b.age; }).forEach(function (s, i) { var p = ph[i % ph.length]; s.age = p[1]; FACE[s.id + s.name] = 'assets/faces/' + p[0] + '.jpg'; });
})();

/* Portret va kamera kadri — SI yuzi bo'lsa, rasm ishlatiladi */
var _portrait0 = portrait, _cctv0 = cctvFrame;
portrait = function (key, o) { var u = FACE[key] || (o && o.photo); return u ? '<img src="' + u + '" alt="" loading="lazy" style="display:block;width:100%;height:100%;object-fit:cover">' : _portrait0(key, o); };
cctvFrame = function (key, o) {
  var u = FACE[key]; if (!u) return _cctv0(key, o); o = o || {}; var id = 'cc' + (++_pid), ok = o.match >= 85;
  return '<svg viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%"><defs>' +
    '<filter id="' + id + 'f"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.3" intercept="-.1"/><feFuncG type="linear" slope="1.3" intercept="-.1"/><feFuncB type="linear" slope="1.3" intercept="-.1"/></feComponentTransfer><feGaussianBlur stdDeviation=".7"/></filter>' +
    '<filter id="' + id + 'n"><feTurbulence baseFrequency=".9" numOctaves="2" seed="' + (hashCode(key) % 97) + '"/><feColorMatrix type="saturate" values="0"/></filter>' +
    '<pattern id="' + id + 's" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.3" fill="#000" opacity=".3"/></pattern></defs>' +
    '<rect width="300" height="240" fill="#3A3F45"/><g filter="url(#' + id + 'f)"><image href="' + u + '" x="40" y="-30" width="220" height="275" preserveAspectRatio="xMidYMid slice"/></g>' +
    '<rect width="300" height="240" filter="url(#' + id + 'n)" opacity=".15"/><rect width="300" height="240" fill="url(#' + id + 's)"/>' +
    '<g stroke="' + (ok ? '#22C55E' : '#F59E0B') + '" stroke-width="3" fill="none"><path d="M100,32 h-12 v12 M200,32 h12 v12 M100,178 h-12 v-12 M200,178 h12 v-12"/></g>' +
    '<rect x="0" y="0" width="300" height="20" fill="rgba(0,0,0,.55)"/><text x="8" y="14" fill="#E5E7EB" font-size="11" font-family="Consolas,monospace">' + esc(o.cam || 'CAM') + '  ● REC</text>' +
    '<rect x="0" y="220" width="300" height="20" fill="rgba(0,0,0,.55)"/><text x="8" y="234" fill="#E5E7EB" font-size="11" font-family="Consolas,monospace">' + esc(o.stamp || '') + '</text>' +
    (o.match ? '<rect x="216" y="30" width="62" height="20" rx="4" fill="' + (ok ? '#16A34A' : '#D97706') + '"/><text x="247" y="44" fill="#fff" font-size="12" font-weight="700" text-anchor="middle" font-family="Consolas,monospace">' + o.match + '%</text>' : '') + '</svg>';
};
function photoBox(url, name, w) { w = w || 56; return '<div class="face-thumb" style="width:' + w + 'px;height:' + Math.round(w * 1.25) + 'px">' + (url ? '<img src="' + url + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block">' : '<div style="width:100%;height:100%;display:grid;place-items:center;background:var(--card-2);color:var(--muted)">' + icon('user', Math.round(w * .45)) + '</div>') + '</div>'; }

/* ---------------- Kengaytirilgan ma'lumotlar generatori ---------------- */
var CITY = { TSH: 'Toshkent', TSV: 'Toshkent', SAM: 'Samarqand', BUX: 'Buxoro', FAR: "Qo'qon", AND: 'Andijon', NAM: 'Namangan', QAS: 'Qarshi', SUR: 'Termiz', NAV: 'Navoiy', JIZ: 'Jizzax', SIR: 'Guliston', XOR: 'Urganch', QQR: 'Nukus' };
var CLIPS = [{ src: 'assets/audio/voice1.ogg', s: 12, e: 26 }, { src: 'assets/audio/voice1.ogg', s: 41, e: 50 }, { src: 'assets/audio/voice2.ogg', s: 5, e: 23 }, { src: 'assets/audio/voice2.ogg', s: 60, e: 71 }, { src: 'assets/audio/voice3.ogg', s: 8, e: 34 }, { src: 'assets/audio/voice3.ogg', s: 90, e: 102 }];
var SMS_POOL = ["Qayerdasan? Kechqurun ko'rishamiz", 'Mashinani garajga qo\'ydim', 'Pulni ertaga beraman, xavotir olma', "Telefonni o'chirib qo'y", 'Onam kasal, bugun kech qolaman', "Yangi raqamimni hech kimga berma", 'Soat 9 da bekatda kut', 'Hammasi joyida', "Ertaga Samarqandga ketyapman", 'Kalitni qo\'shnida qoldirdim', 'Qo\'ng\'iroq qilma, yozib qo\'y', 'Narxini kelishdik, ertaga olib kel'];
var p2 = function (n) { return String(n).padStart(2, '0'); };
var dmy = function (dt) { return p2(dt.getDate()) + '.' + p2(dt.getMonth() + 1) + '.' + dt.getFullYear(); };
var hm = function (dt) { return p2(dt.getHours()) + ':' + p2(dt.getMinutes()); };
var mmss = function (sec) { return Math.floor(sec / 60) + ':' + p2(Math.round(sec % 60)); };

function genExt(s, c, P) {
  var R = prng(hashCode('ext' + s.id)), ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); }, pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var sur = s.name.split(' ')[0], surF = sur + 'a', by = 2026 - s.age, reg = D.RG[c.region], used = {};
  var face = function (pool) { var o = FPOOL[pool].filter(function (x) { return !used[x]; }); var f = o[Math.floor(R() * o.length)]; used[f] = 1; return 'assets/faces/' + f + '.jpg'; };
  var mob = function () { return '+998 ' + pick(['90', '91', '93', '94', '97', '99', '88', '33']) + ' •••-••-' + ri(10, 99); };
  var X = {};
  // Oila a'zolari (FHDYo, "Onlayn Mahalla")
  var fam = [];
  var dad = R() < 0.82;
  fam.push({ rel: 'Otasi', name: sur + ' ' + pick(['Abdulla', 'Rustam', 'Karim', 'Shavkat', 'Bahodir', 'Ravshan', 'Tohir']), by: by - ri(24, 32), photo: face('oldM'), st: dad ? pick(['Pensioner', 'Tadbirkor', 'Haydovchi', 'Bozor savdogari']) : 'Vafot etgan (' + ri(2015, 2024) + ')', flags: [], addr: R() < 0.6 ? 'Birga yashaydi' : pick(reg.d), phone: dad ? mob() : '—' });
  fam.push({ rel: 'Onasi', name: surF + ' ' + pick(['Mavluda', 'Saodat', 'Muhabbat', 'Zulfiya', 'Gavhar', 'Dilbar']), by: by - ri(21, 28), photo: face('oldF'), st: pick(['Uy bekasi', "O'qituvchi (pensiyada)", 'Tibbiyot hamshirasi']), flags: [], addr: 'Birga yashaydi', phone: mob() });
  if (/Nikoh/.test(P.id.marital)) fam.push({ rel: "Turmush o'rtog'i", name: pick(['Karimova', 'Saidova', 'Rahimova', 'Yusupova', 'Hamidova']) + ' ' + pick(['Dilnoza', 'Malika', 'Nodira', 'Mohira', 'Sevara', 'Zarina']), by: by + ri(-1, 5), photo: face('youngF'), st: pick(['Uy bekasi', 'Bank xodimi', 'Tikuvchi', 'Bog\'cha tarbiyachisi']), flags: [], addr: 'Birga yashaydi', phone: mob(), since: P.id.marital.replace(/\D/g, '') });
  if (/Ajrash/.test(P.id.marital)) fam.push({ rel: 'Sobiq turmush o\'rtog\'i', name: pick(['Ismoilova', 'Normatova', 'Sobirova']) + ' ' + pick(['Gulnora', 'Shahnoza', 'Madina']), by: by + ri(0, 4), photo: face('youngF'), st: 'Alohida yashaydi', flags: [['Himoya orderi (2024)', 'p-amber']], addr: pick(reg.d), phone: mob() });
  for (var k = 0; k < P.id.children; k++) fam.push({ rel: k % 2 ? 'Qizi' : "O'g'li", name: (k % 2 ? surF : sur) + ' ' + (k % 2 ? pick(['Oysha', 'Zahro', 'Mubina', 'Soliha']) : pick(['Muhammad', 'Abdulloh', 'Umar', 'Yusuf'])), by: Math.min(2025, by + ri(22, 28) + k * 2), photo: null, st: 'Voyaga yetmagan', flags: [], addr: 'Birga yashaydi', phone: '—', minor: true });
  var nsib = ri(1, 3);
  for (var b = 0; b < nsib; b++) {
    var bro = R() < 0.55, fl = [];
    if (R() < 0.3) fl.push(['Muqaddam sudlangan', 'p-red']); else if (R() < 0.3) fl.push(['Chet elda (' + pick(['Rossiya', 'Qozog\'iston', 'Turkiya']) + ', ' + ri(2022, 2025) + 'dan)', 'p-blue']); else if (R() < 0.2) fl.push(['Profilaktik hisobda', 'p-amber']);
    fam.push({ rel: bro ? (by - 0 > 0 && R() < 0.5 ? 'Akasi' : 'Ukasi') : (R() < 0.5 ? 'Opasi' : 'Singlisi'), name: (bro ? sur : surF) + ' ' + (bro ? pick(['Jasur', 'Sardor', 'Bekzod', 'Aziz', 'Diyor', 'Javohir']) : pick(['Nigora', 'Feruza', 'Kamola', 'Lola'])), by: by + ri(-8, 8), photo: bro ? null : face('youngF'), st: bro ? pick(['Haydovchi', 'Ishsiz', 'Qurilishda ishlaydi', 'Talaba']) : pick(['Uy bekasi', 'Sotuvchi', 'Talaba']), flags: fl, addr: pick(reg.d), phone: mob() });
  }
  X.fam = fam;

  // Chegarani kesib o'tish (DXX)
  var posts = [['Toshkent xalqaro aeroporti', 'Avia'], ['"Oybek" chegara posti', 'Avtomobil'], ['"Yallama" chegara posti', 'Avtomobil'], ['"G\'ishtko\'prik" posti', 'Piyoda'], ['Samarqand xalqaro aeroporti', 'Avia']];
  var dest = [["Qozog'iston", 'Ish'], ['Rossiya', 'Ish'], ['Turkiya', 'Turizm'], ['BAA', 'Savdo'], ["Qirg'iziston", "Qarindoshlarni ko'rish"], ['Tojikiston', "Qarindoshlarni ko'rish"]];
  X.border = []; var nt = ri(0, 3);
  for (var t = 0; t < nt; t++) {
    var pst = pick(posts), ds = pick(dest), out = new Date(ri(2024, 2026), ri(0, 10), ri(1, 27)), stay = ri(4, 60), back = new Date(out.getTime() + stay * 864e5);
    if (back > D.NOW) back = null;
    var tr = pst[1] === 'Avia' ? 'Reys HY-' + ri(601, 799) : pst[1] === 'Avtomobil' ? 'DRN ' + p2(ri(1, 95)) + ' ' + pick(['A', 'K', 'Y']) + ' ••• ' + pick(['BA', 'KA', 'YB']) : '—';
    X.border.push({ d: out, date: dmy(out), time: p2(ri(5, 23)) + ':' + p2(ri(0, 59)), dir: 'Chiqish', country: ds[0], post: pst[0], tr: pst[1] + (tr !== '—' ? ' · ' + tr : ''), purpose: ds[1], doc: 'Pasport AA ••• ' + ri(1000, 9999) });
    if (back) X.border.push({ d: back, date: dmy(back), time: p2(ri(5, 23)) + ':' + p2(ri(0, 59)), dir: 'Kirish', country: ds[0], post: pst[0], tr: pst[1] + (tr !== '—' ? ' · ' + tr : ''), purpose: stay + ' kundan keyin qaytgan', doc: 'Pasport AA ••• ' + ri(1000, 9999) });
  }
  X.border.sort(function (a, b) { return b.d - a.d; });

  // Ichki safarlar: poyezd (O'zbekiston temir yo'llari) va ichki avia
  var home = CITY[c.region], cities = ['Toshkent', 'Samarqand', 'Buxoro', 'Qarshi', 'Termiz', 'Andijon', "Qo'qon", 'Namangan', 'Urganch', 'Nukus', 'Navoiy', 'Jizzax'].filter(function (x) { return x !== home; });
  var trains = [['Afrosiyob', '76' + ri(0, 9) + 'F'], ['Sharq', '71' + ri(0, 9) + 'F'], ['Nasaf', '1' + ri(0, 9)], ["O'zbekiston", '5' + ri(0, 9)], ['Registon', '0' + ri(10, 99) + 'F']];
  X.trips = []; var ntr = ri(2, 6), caseDay = c.time.split(' ')[0].split('.');
  var caseDate = new Date(+caseDay[2], +caseDay[1] - 1, +caseDay[0]);
  for (var q = 0; q < ntr; q++) {
    var dd = new Date(2026, ri(5, 10), ri(1, 28)), other = pick(cities), there = R() < 0.5, trn = pick(trains), dep = ri(6, 19), dur = ri(2, 9);
    X.trips.push({ d: dd, date: dmy(dd), kind: 'Poyezd', route: there ? home + ' → ' + other : other + ' → ' + home, carrier: trn[0] + ' ' + trn[1], times: p2(dep) + ':' + p2(ri(0, 5) * 10) + ' – ' + p2((dep + dur) % 24) + ':' + p2(ri(0, 5) * 10), seat: ri(1, 12) + '-vagon, ' + ri(1, 64) + '-joy', pay: R() < 0.7 ? 'Onlayn · karta •••• ' + ri(1000, 9999) : 'Kassa · naqd' });
  }
  if (R() < 0.65) { var pre = new Date(caseDate.getTime() - ri(1, 2) * 864e5), oc = pick(cities); X.trips.push({ d: pre, date: dmy(pre), kind: 'Poyezd', route: oc + ' → ' + home, carrier: 'Afrosiyob 76' + ri(0, 9) + 'F', times: '17:' + p2(ri(0, 5) * 10) + ' – 19:' + p2(ri(0, 5) * 10), seat: ri(1, 8) + '-vagon, ' + ri(1, 48) + '-joy', pay: 'Onlayn · karta •••• ' + ri(1000, 9999), flag: 'Hodisadan ' + Math.round((caseDate - pre) / 864e5) + ' kun oldin' }); }
  if (R() < 0.4) { var ad = new Date(2026, ri(3, 10), ri(1, 28)); X.trips.push({ d: ad, date: dmy(ad), kind: 'Avia (ichki)', route: 'Toshkent → ' + pick(['Nukus', 'Termiz', 'Urganch', 'Buxoro']), carrier: 'Uzbekistan Airways HY-' + ri(51, 99), times: p2(ri(6, 20)) + ':' + p2(ri(0, 5) * 10), seat: ri(2, 30) + pick(['A', 'C', 'D', 'F']), pay: 'Onlayn · karta •••• ' + ri(1000, 9999) }); }
  X.trips.sort(function (a, b) { return b.d - a.d; });

  // Kadastr
  var ktypes = [['Kvartira', function () { return ri(2, 4) + ' xonali, ' + ri(48, 96) + ' m²'; }], ['Hovli (yer uchastkasi bilan)', function () { return ri(4, 10) + ' sotix, uy ' + ri(90, 220) + ' m²'; }], ["Noturar joy (do'kon)", function () { return ri(18, 70) + ' m²'; }], ['Garaj', function () { return ri(18, 30) + ' m²'; }], ['Yer uchastkasi', function () { return ri(3, 12) + ' sotix'; }]];
  X.kad = []; var nk = ri(0, 3);
  for (var kk = 0; kk < nk; kk++) {
    var kt = pick(ktypes), share = pick(['100%', '50%', '33%']), co = share !== '100%' ? pick(fam.filter(function (f) { return !f.minor; })) : null;
    X.kad.push({ type: kt[0], area: kt[1](), addr: pick(reg.d) + ', ' + pick(STREETS) + " ko'ch., " + ri(1, 140) + (kt[0] === 'Kvartira' ? '-uy, ' + ri(1, 80) + '-xonadon' : '-uy'), no: [p2(ri(1, 14)), p2(ri(1, 20)), p2(ri(1, 30)), p2(ri(1, 9)), p2(ri(1, 20)), String(ri(1, 9999)).padStart(4, '0')].join(':'), share: share + (co ? ' (qolgan ulush: ' + co.rel.toLowerCase() + ')' : ''), date: dmy(new Date(ri(2012, 2026), ri(0, 11), ri(1, 28))), basis: pick(['Oldi-sotdi shartnomasi', 'Meros', 'Hadya shartnomasi', 'Xususiylashtirish', 'Ipoteka']), value: ri(120, 1800), lim: pick(["Cheklov yo'q", "Cheklov yo'q", 'MIB taqiqi (2025)', 'Ipoteka garovi (bank)']) });
  }

  // Nomidagi bizneslar (Soliq qo'mitasi)
  var oked = [['47.11', 'Chakana savdo (oziq-ovqat)'], ['49.32', 'Taksi xizmati'], ['45.20', 'Avtomobillarga texnik xizmat'], ['41.20', 'Qurilish ishlari'], ['56.10', 'Umumiy ovqatlanish'], ['47.42', 'Telefon va aksessuarlar savdosi']];
  X.biz = []; var nb = /YaTT/.test(P.id.work) ? ri(1, 2) : (R() < 0.45 ? ri(1, 2) : 0);
  for (var bz = 0; bz < nb; bz++) {
    var ok = pick(oked), yatt = bz === 0 && /YaTT/.test(P.id.work) || R() < 0.4, st = pick(['Faol', 'Faol', "Faoliyati to'xtatilgan", 'Tugatilgan']);
    X.biz.push({ name: yatt ? 'YaTT ' + sur + ' ' + s.name.split(' ')[1][0] + '.' : '«' + pick(['Nurli', 'Barakali', 'Oltin', 'Yangi', 'Sharq']) + ' ' + pick(['Savdo', 'Servis', 'Qurilish', 'Trans']) + '» MChJ', form: yatt ? 'YaTT' : 'MChJ', stir: (yatt ? '5' : '3') + ri(10, 99) + ' ••• ' + ri(100, 999), oked: ok[0] + ' — ' + ok[1], role: yatt ? 'Egasi' : pick(["Ta'sischi (" + pick(['50', '60', '100']) + '%)', 'Direktor', "Ta'sischi va direktor"]), reg: dmy(new Date(ri(2016, 2025), ri(0, 11), ri(1, 28))), st: st, turn: st === 'Faol' ? ri(80, 4200) : 0, emp: yatt ? 0 : ri(1, 14), debt: R() < 0.3 ? ri(2, 90) : 0, acc: ri(1, 3) });
  }

  // Telefon aloqalari (billing + qurilma ekspertizasi)
  var who = [];
  c.suspects.forEach(function (o) { if (o.id !== s.id && P.contacts.some(function (k) { return k[0] === o.name; })) who.push({ name: o.name, rel: 'Shu ishdagi gumonlanuvchi', tone: 'p-red', num: mob(), photo: FACE[o.id + o.name], w: 5 }); });
  fam.filter(function (f) { return f.phone !== '—'; }).slice(0, 4).forEach(function (f) { who.push({ name: f.name, rel: f.rel, tone: 'p-blue', num: f.phone, photo: f.photo, w: f.rel === "Turmush o'rtog'i" || f.rel === 'Onasi' ? 6 : 2 }); });
  P.contacts.filter(function (k) { return k[1] !== 'Shu ishdagi gumonlanuvchi'; }).slice(0, 2).forEach(function (k) { who.push({ name: k[0], rel: k[1], tone: k[3] === 'amber' ? 'p-amber' : 'p-gray', num: mob(), photo: null, w: 3 }); });
  for (var u = 0; u < 2; u++) who.push({ name: null, rel: "Noma'lum raqam (ro'yxatdan o'tmagan SIM)", tone: 'p-amber', num: mob(), photo: null, w: 2 });
  who.push({ name: 'Bank (HUMO)', rel: 'Xizmat raqami', tone: 'p-gray', num: '3300', photo: null, w: 2, bank: true });
  var tot = who.reduce(function (a, x) { return a + x.w; }, 0), wpick = function () { var r = R() * tot; for (var i = 0; i < who.length; i++) { r -= who[i].w; if (r <= 0) return i; } return 0; };
  var ev = [], base = new Date(2026, 10, 17).getTime(), endT = D.NOW.getTime();
  var n = ri(28, 40);
  for (var e = 0; e < n; e++) {
    var wi = wpick(), W = who[wi], at = new Date(base + R() * (endT - base)); at.setHours(R() < 0.25 ? ri(0, 4) : ri(8, 23), ri(0, 59));
    var r = R(), type = W.bank ? 'sms' : r < 0.58 ? 'call' : r < 0.82 ? 'sms' : 'voice', dir = W.bank ? 'in' : R() < 0.5 ? 'in' : 'out';
    var o = { t: at, w: wi, type: type, dir: dir };
    if (type === 'call') { o.missed = R() < 0.15; o.dur = o.missed ? 0 : ri(8, 540); o.bs = 'BS #' + c.region + '-' + ri(1000, 1999) + ' · ' + pick(reg.d); }
    if (type === 'sms') o.text = W.bank ? 'HUMO: karta *' + ri(1000, 9999) + (R() < 0.5 ? ' dan ' : ' ga ') + fmt(ri(5, 400) * 10000) + " so'm. Balans: " + fmt(ri(10, 900) * 10000) + " so'm" : pick(SMS_POOL);
    if (type === 'voice') { o.clip = ri(0, CLIPS.length - 1); o.app = pick(['Telegram', 'WhatsApp']); }
    ev.push(o);
  }
  // hodisa atrofidagi muhim aloqalar
  var ct = c.time.split(' ')[1].split(':'), cT = new Date(caseDate.getTime()); cT.setHours(+ct[0], +ct[1]);
  var co = who.findIndex(function (x) { return x.rel === 'Shu ishdagi gumonlanuvchi'; });
  if (co < 0) co = who.findIndex(function (x) { return !x.name; });
  ev.push({ t: new Date(cT.getTime() - 22 * 6e4), w: co, type: 'call', dir: 'out', dur: 47, bs: 'BS #' + c.region + '-1' + ri(100, 999) + ' · ' + c.district, key: 1 });
  ev.push({ t: new Date(cT.getTime() + 14 * 6e4), w: co, type: 'sms', dir: 'in', text: "Telefonni o'chirib qo'y. Ertaga gaplashamiz", key: 1 });
  ev.push({ t: new Date(cT.getTime() + 31 * 6e4), w: co, type: 'voice', dir: 'out', clip: ri(0, CLIPS.length - 1), app: 'Telegram', key: 1 });
  ev.sort(function (a, b) { return b.t - a.t; });
  ev.forEach(function (x, i) { x.id = s.id + '-e' + i; });
  X.comm = { ops: pick(['Ucell', 'Beeline', 'Mobiuz', 'Uzmobile']), sanc: 'Prokuror sanksiyasi №' + ri(110, 980) + '/26 · 25.11.2026–25.12.2026', nums: [P.id.phone].concat(P.devices.length > 1 ? [mob()] : []), who: who, ev: ev };
  return X;
}
var _po0 = profileOf;
profileOf = function (s, c) {
  var P = _po0(s, c);
  if (!P.ext) { P.ext = genExt(s, c, P); P.border = []; P.hotel = []; P.prop = P.prop.filter(function (x) { return x[0] === 'Transport' || x[0] === 'Majburiy ijro'; }); }
  return P;
};

/* ---------------- Bloklar ---------------- */
var NOT_IN_TZ = function (t) { return '<span class="tag" style="background:var(--amber-soft);color:var(--amber-t);border-color:transparent" data-tip="Bu manba TZ 1-ilovasida yo\'q — qo\'shish taklif etiladi">' + icon('alert', 11) + esc(t) + '</span>'; };
/* Shaxsga oid ma'lumotlar: hujjat kartasi + ma'lumot plitkalari (kartaning butun maydonini to'ldiradi) */
function idCard(s, c, P) {
  var I = P.id, nm = s.name.split(' '), mrzN = (nm[0] + '<<' + (nm[1] || '')).toUpperCase().replace(/[^A-Z<]/g, '');
  var tile = function (ic, k, v, src, wide, tone) { return '<div class="pid-t' + (wide ? ' wide' : '') + (tone ? ' ' + tone : '') + '"><i>' + icon(ic, 15) + '</i><div><div class="pid-k"><span>' + k + '</span>' + (src ? '<small>' + src + '</small>' : '') + '</div><b>' + v + '</b></div></div>'; };
  var doc = '<div class="pid-doc"><div class="pid-ph">' + portrait(s.id + s.name, { female: isFemale(s.name), age: s.age }) + '</div><div class="pid-dm">' +
    '<div class="pid-dk">' + icon('shield', 11) + "O'zbekiston Respublikasi · ID-karta</div><b class=\"pid-nm\">" + esc(s.name) + '</b>' +
    '<div class="pid-dg"><div><span>Hujjat raqami</span><b class="mono">' + I.passport + '</b></div><div><span>Berilgan</span><b>' + I.issued + '</b></div><div><span>JShShIR</span><b class="mono">' + I.pinfl + '</b></div><div><span>Jinsi</span><b>' + esc(I.gender) + '</b></div></div>' +
    '<div class="pid-mrz mono" data-notr>IDUZB' + I.passport.replace(/\s/g, '') + '&lt;&lt;&lt;&lt;' + I.pinfl.slice(-2) + '<br>' + esc(mrzN) + '&lt;&lt;&lt;&lt;&lt;&lt;</div></div></div>';
  var tiles = tile('calendar', "Tug'ilgan sana", I.birth + ' · ' + s.age + ' yosh', 'Pasport (IIV)') + tile('pin', "Tug'ilgan joyi", esc(I.birthPlace), 'FHDYo') +
    tile('mapPin2', 'Yashash manzili', esc(I.address), '"Raqamli hukumat"', 1) +
    tile('phone', 'Telefon', I.phone, 'IMEI reyestri') + tile('globe', 'Fuqaroligi', esc(I.citizen), 'Pasport (IIV)') +
    tile('users', 'Oilaviy holati', esc(I.marital) + (I.children ? ' · <span>' + I.children + ' farzand</span>' : ''), 'FHDYo') + tile('workflow', 'Bandligi', esc(I.work), 'Bandlik vazirligi') +
    tile('user', 'Tashqi belgilari', I.height + ' sm · ' + esc(I.marks), 'Qidiruv bazasi') + tile('search', 'Qidiruv holati', esc(P.wanted), 'IIV', 0, /emas/.test(P.wanted) ? '' : 'warn');
  return card({ id: 'p-id', ic: 'user', title: 'Shaxsga oid ma\'lumotlar', sub: '10 ta maydon · 7 manba', right: SRC_TAG('Pasport (IIV)') + SRC_TAG('"Raqamli hukumat"') + SRC_TAG('FHDYo'), flush: 1, body: '<div class="pid">' + doc + '<div class="pid-g">' + tiles + '</div></div>' });
}
function lawCard(P) {
  var L = P.law, by = function (t) { return L.filter(function (l) { return l[1] === t; }); };
  var conv = by('Sudlanganlik'), prof = by('Profilaktik hisob'), adm = by("Ma'muriy huquqbuzarlik"), wanted = !/emas/.test(P.wanted);
  var yr = function (dt) { var q = dt.split('.'); return +q[2] + (+q[1] - 1) / 12 + (+q[0] - 1) / 365; };
  var fine = adm.reduce(function (a, l) { var m = l[2].match(/jarima ([\d\s]+) so'm/); return a + (m ? +m[1].replace(/\D/g, '') : 0); }, 0);
  var risk = conv.length ? ['yuqori', 'p-red'] : prof.length || adm.length >= 2 || wanted ? ["o'rta", 'p-amber'] : ['past', 'p-green'];
  var tile = function (on, tone, ic, k, v, sub) { return '<div class="lh-k ' + (on ? tone : 'ok') + '"><i>' + icon(on ? ic : 'check', 15) + '</i><div><span>' + k + '</span><b>' + v + '</b><small>' + sub + '</small></div></div>'; };
  var tiles = '<div class="lh-ks">' +
    tile(conv.length, 'red', 'scale', 'Sudlanganlik', conv.length ? conv.length + ' marta' : "Yo'q", conv.length ? "so'nggisi: " + conv[0][0].slice(-4) : 'qayd etilmagan') +
    tile(wanted, 'red', 'search', 'Qidiruv holati', wanted ? 'Qidiruvda' : "Yo'q", wanted ? esc(P.wanted.replace(/^Qidiruvda:\s*/, '')) : 'qidiruvda emas') +
    tile(prof.length, 'amber', 'shield', 'Profilaktika', prof.length ? 'Hisobda' : "Yo'q", prof.length ? "qo'yilgan: " + prof[0][0].slice(-4) : 'hisobda turmaydi') +
    tile(adm.length, 'blue', 'file', "Ma'muriy", adm.length ? adm.length + ' ta' : "Yo'q", adm.length ? 'jarima ' + fmt(fine) + " so'm" : 'qayd etilmagan') + '</div>';
  var row = function (l) {
    var tone = l[4] === 'gray' ? 'blue' : l[4], q = l[2].split(' · '), head = q[0], tail = q[1] || '', chip = '', txt = '', sm = '';
    if (l[1] === 'Sudlanganlik') { var t = tail.match(/^(.*?),\s*(\d{4})-yilda ozod$/); chip = head; txt = t ? t[1] : tail; sm = t ? '<span>ozod etilgan:</span> <b>' + t[2] + '</b>' : ''; }
    else if (l[1] === 'Profilaktik hisob') { txt = head; var ins = tail.split(': '); sm = icon('user', 11) + '<span>' + esc(ins[0]) + ':</span> <b>' + esc(ins[1] || '') + '</b>'; }
    else { var m = head.match(/^(MJtK \S+)\s+(.*)$/); chip = m ? m[1] : ''; txt = m ? m[2] : head; sm = tail.replace(/^jarima /, '') ? '<span>jarima</span> <b>' + esc(tail.replace(/^jarima /, '')) + '</b>' : ''; }
    return '<div class="lh-it ' + tone + '"><div class="lh-dt"><b>' + l[0].slice(0, 5) + '</b><small>' + l[0].slice(-4) + '</small></div><div class="lh-dot"></div>' +
      '<div class="lh-c"><div class="lh-h"><b>' + esc(l[1]) + '</b>' + (chip ? '<span class="lh-chip mono">' + esc(chip) + '</span>' : '') + '</div><div class="lh-tx">' + esc(txt) + (sm ? '<span class="lh-sm">' + sm + '</span>' : '') + '</div></div>' + SRC_TAG(l[3]) + '</div>';
  };
  var list = L.length ? '<div class="lh-tl">' + L.map(row).join('') + '</div>' :
    '<div class="lh-none' + (wanted ? ' warn' : '') + '"><i>' + icon(wanted ? 'search' : 'check', 22) + '</i><b>' + (wanted ? "Yozuvlar yo'q, lekin shaxs qidiruvda" : 'Huquqiy tarix toza') + '</b><span>Sudlanganlik, profilaktik hisob va ma\'muriy huquqbuzarliklar qayd etilmagan.</span></div>';
  var y0 = Math.min(2014, Math.floor(Math.min.apply(null, L.map(function (l) { return yr(l[0]); }).concat([2026])))), y1 = 2027, X = function (y) { return ((Math.max(y0, Math.min(y1, y)) - y0) / (y1 - y0) * 100).toFixed(2) + '%'; };
  var dot = function (l) { var t = l[4] === 'gray' ? 'blue' : l[4]; return '<i class="lh-pt ' + t + '" style="left:' + X(yr(l[0])) + '" data-tip="' + esc(l[0] + ' · ' + l[1]) + '"></i>'; };
  var band = function (a, b, t, tip) { return '<em class="' + t + '" style="left:' + X(a) + ';width:calc(' + X(b) + ' - ' + X(a) + ')" data-tip="' + tip + '"></em>'; };
  var bands = conv.map(function (l) { var r = l[2].match(/(\d{4})-yilda ozod/), a = yr(l[0]); return band(a, r ? +r[1] + 0.5 : a, 'red', 'ozodlikdan mahrum etish'); }).join('') + (prof.length ? band(yr(prof[0][0]), 2026.95, 'amber', 'Profilaktik hisob') : '');
  var ticks = ''; for (var y = y0; y <= 2024; y += 2) ticks += '<span style="left:' + X(y) + '">' + y + '</span>';
  var lg = function (t, k) { return '<span><i class="' + t + '"></i>' + k + '</span>'; };
  var scale = '<div class="lh-sc"><div class="lh-sch"><b>Yillar kesimida</b><div class="lh-lg">' + lg('red', 'Sudlanganlik') + lg('amber', 'Profilaktika') + lg('blue', "Ma'muriy") + '</div></div>' +
    '<div class="lh-tr">' + bands + L.map(dot).join('') + '</div><div class="lh-ax">' + ticks + '<b style="left:' + X(2026.95) + '">Bugun</b></div></div>';
  return card({ id: 'p-law', ic: 'scale', title: 'Huquqiy tarix', sub: L.length + ' ta yozuv', right: '<span class="muted small">Retsidiv xavfi</span>' + pill(risk[0], risk[1]), flush: 1, body: '<div class="lh">' + tiles + list + scale + '</div>' });
}
function famCard(X) {
  return card({ id: 'p-fam', ic: 'users', title: "Oila a'zolari", sub: X.fam.length + ' nafar', right: SRC_TAG('FHDYo') + SRC_TAG('"Onlayn Mahalla"'), body: '<div class="fam">' + X.fam.map(function (f) {
    return '<div class="fm">' + photoBox(f.photo, f.name, 58) + '<div style="min-width:0"><div class="small muted b">' + esc(f.rel) + '</div><b style="display:block">' + (f.minor ? esc(f.name.split(' ')[1]) + ' <span class="muted small">(voyaga yetmagan)</span>' : esc(f.name)) + '</b><div class="small muted">' + f.by + '-yil · ' + esc(f.st) + '</div><div class="small muted">' + icon('pin', 11) + ' ' + esc(f.addr) + (f.phone !== '—' && !f.minor ? ' · ' + f.phone : '') + '</div>' + (f.flags.length ? '<div class="row" style="gap:4px;margin-top:4px">' + f.flags.map(function (x) { return pill(x[0], x[1]); }).join('') + '</div>' : '') + '</div></div>';
  }).join('') + '</div>' });
}
function tripCard(X) {
  var bt = X.border.length ? table([{ t: 'Sana' }, { t: "Yo'nalish" }, { t: 'Davlat' }, { t: 'Post / transport' }, { t: 'Maqsad' }], X.border.map(function (b) { return '<tr><td class="nowrap"><b>' + b.date + '</b><span class="sub2 muted small">' + b.time + '</span></td><td>' + pill(b.dir, b.dir === 'Chiqish' ? 'p-orange' : 'p-green') + '</td><td><b>' + esc(b.country) + '</b></td><td class="small">' + esc(b.post) + '<span class="sub2 muted">' + esc(b.tr) + '</span></td><td class="small">' + esc(b.purpose) + '</td></tr>'; })) : '<div class="muted small" style="padding:14px">So\'nggi 3 yilda chegarani kesib o\'tmagan.</div>';
  var tt = table([{ t: 'Sana' }, { t: 'Marshrut' }, { t: 'Poyezd / reys' }, { t: 'Joy' }, { t: 'Chipta' }], X.trips.map(function (r) { return '<tr' + (r.flag ? ' style="background:var(--red-soft)"' : '') + '><td class="nowrap"><b>' + r.date + '</b><span class="sub2 muted small">' + esc(r.times) + '</span></td><td><b>' + esc(r.route) + '</b>' + (r.flag ? '<div>' + pill(r.flag, 'p-red') + '</div>' : '') + '</td><td class="small">' + icon(r.kind === 'Poyezd' ? 'route' : 'send', 12) + ' ' + esc(r.carrier) + '<span class="sub2 muted">' + esc(r.kind) + '</span></td><td class="small">' + esc(r.seat) + '</td><td class="small muted">' + esc(r.pay) + '</td></tr>'; }));
  return card({ id: 'p-trip', ic: 'route', title: 'Chegara va safarlar', sub: X.border.length + ' ta chegara, ' + X.trips.length + ' ta ichki safar', body: '<div class="stack" style="gap:18px"><div><div class="row" style="margin-bottom:8px"><b>Chegarani kesib o\'tish</b><span class="sp"></span>' + SRC_TAG('DXX') + '</div><div class="card" style="box-shadow:none">' + bt + '</div></div><div><div class="row" style="margin-bottom:8px"><b>Ichki safarlar (poyezd, avia)</b><span class="sp"></span>' + NOT_IN_TZ("O'zbekiston temir yo'llari") + '</div><div class="card" style="box-shadow:none">' + tt + '</div></div></div>' });
}
function kadCard(X) {
  return card({ id: 'p-kad', ic: 'mapPin2', title: "Ko'chmas mulk (kadastr)", sub: X.kad.length + ' ta obyekt', right: SRC_TAG('Kadastr agentligi'), body: X.kad.length ? '<div class="stack" style="gap:10px">' + X.kad.map(function (k) {
    return '<div class="asset"><div class="row"><div class="lbl-ic">' + icon(/Kvartira|Hovli/.test(k.type) ? 'grid' : /Garaj/.test(k.type) ? 'car' : 'mapPin2', 15) + '</div><b>' + esc(k.type) + '</b><span class="muted small">· ' + esc(k.area) + '</span><span class="sp"></span>' + pill(k.lim, /yo'q/.test(k.lim) ? 'p-green' : 'p-red') + '</div><div class="asset-g"><div><span>Manzil</span><b>' + esc(k.addr) + '</b></div><div><span>Kadastr raqami</span><b class="mono">' + k.no + '</b></div><div><span>Ulush</span><b>' + esc(k.share) + '</b></div><div><span>Ro\'yxatga olingan</span><b>' + k.date + ' · ' + esc(k.basis) + '</b></div><div><span>Baholangan qiymati</span><b>' + fmt(k.value) + " mln so'm</b></div></div></div>";
  }).join('') + '</div>' : '<div class="muted">Nomida ko\'chmas mulk qayd etilmagan.</div>' });
}
function bizCard(X) {
  return card({ id: 'p-biz', ic: 'file', title: 'Nomidagi bizneslar', sub: X.biz.length + ' ta', right: SRC_TAG("Davlat soliq qo'mitasi"), body: X.biz.length ? '<div class="stack" style="gap:10px">' + X.biz.map(function (b) {
    return '<div class="asset"><div class="row"><div class="lbl-ic">' + icon('file', 15) + '</div><b>' + esc(b.name) + '</b><span class="sp"></span>' + pill(b.st, b.st === 'Faol' ? 'p-green' : 'p-gray') + '</div><div class="asset-g"><div><span>STIR</span><b class="mono">' + b.stir + '</b></div><div><span>Roli</span><b>' + esc(b.role) + '</b></div><div><span>Faoliyat (OKED)</span><b>' + esc(b.oked) + '</b></div><div><span>Ro\'yxatdan o\'tgan</span><b>' + b.reg + '</b></div><div><span>Aylanma (2025)</span><b>' + (b.turn ? fmt(b.turn) + " mln so'm" : '—') + '</b></div><div><span>Xodimlar · hisoblar</span><b>' + b.emp + ' nafar · ' + b.acc + ' ta bank hisobi</b></div>' + (b.debt ? '<div><span>Soliq qarzi</span><b class="t-red">' + fmt(b.debt) + " mln so'm</b></div>" : '') + '</div></div>';
  }).join('') + '</div>' : '<div class="muted">Yuridik shaxs yoki YaTT sifatida ro\'yxatdan o\'tmagan.</div>' });
}
function wave(id, nbars) { var R = prng(hashCode(id)), h = ''; for (var i = 0; i < nbars; i++) h += '<i style="height:' + Math.round(20 + R() * 80) + '%"></i>'; return h; }
function commCard(s, X) {
  var C = X.comm, F = (S.commF = S.commF || {})[s.id] = (S.commF[s.id] || { type: 'all', who: -1 });
  var calls = C.ev.filter(function (e) { return e.type === 'call'; }), sms = C.ev.filter(function (e) { return e.type === 'sms'; }), voice = C.ev.filter(function (e) { return e.type === 'voice'; });
  var night = Math.round(C.ev.filter(function (e) { return e.t.getHours() < 6; }).length / C.ev.length * 100), unk = C.who.filter(function (w) { return !w.name; }).length;
  var cnt = C.who.map(function (w, i) { return { i: i, n: C.ev.filter(function (e) { return e.w === i; }).length }; }).sort(function (a, b) { return b.n - a.n; });
  var days = []; for (var d = 13; d >= 0; d--) { var dt = new Date(D.NOW.getTime() - d * 864e5); days.push(dt); }
  var per = days.map(function (dt) { return C.ev.filter(function (e) { return e.t.toDateString() === dt.toDateString(); }).length; });
  var list = C.ev.filter(function (e) { return (F.type === 'all' || e.type === F.type) && (F.who < 0 || e.w === F.who); });
  var whoLbl = function (W) { return (W.photo ? photoBox(W.photo, W.name, 30) : '<div class="avatar" style="width:30px;height:38px;border-radius:9px;background:' + (W.name ? AV_GRAD[hashCode(W.name) % AV_GRAD.length] : 'var(--muted-2)') + ';font-size:11px">' + (W.name ? esc(W.name.split(' ')[1] ? W.name.split(' ')[1][0] + W.name[0] : W.name[0]) : '?') + '</div>'); };
  var row = function (e) {
    var W = C.who[e.w], ic, tone, body;
    if (e.type === 'call') { ic = e.missed ? 'x' : 'phone'; tone = e.missed ? 'red' : e.dir === 'in' ? 'green' : 'blue'; body = '<div class="small"><b>' + (e.missed ? "Javobsiz qo'ng'iroq" : (e.dir === 'in' ? 'Kiruvchi' : 'Chiquvchi') + " qo'ng'iroq · " + mmss(e.dur)) + '</b> <span class="muted">· ' + esc(e.bs) + '</span></div>'; }
    else if (e.type === 'sms') { ic = 'msg'; tone = 'amber'; body = '<div class="bubble ' + (e.dir === 'out' ? 'out' : '') + '">' + esc(e.text) + '</div>'; }
    else { ic = 'radio'; tone = 'purple'; var cl = CLIPS[e.clip], len = cl.e - cl.s; body = '<div class="vmsg" data-vk="' + e.id + '"><button class="vplay" data-act="vplay" data-k="' + e.id + '" data-src="' + cl.src + '" data-s="' + cl.s + '" data-e="' + cl.e + '" data-sid="' + s.id + '" aria-label="Ijro etish">' + icon('chevR', 16) + '</button><div class="wave">' + wave(e.id, 42) + '</div><span class="vtime">0:00 / ' + mmss(len) + '</span></div><div class="small muted" style="margin-top:3px">Ovozli xabar · ' + esc(e.app) + ' · qurilma ekspertizasi</div>'; }
    return '<div class="cev' + (e.key ? ' key' : '') + '"><div class="cev-t"><span>' + dmy(e.t).slice(0, 5) + '</span><b>' + hm(e.t) + '</b></div><div class="a-ic ' + tone + '" style="width:30px;height:30px">' + icon(ic, 14) + '</div><div class="grow" style="min-width:0"><div class="row" style="gap:6px;margin-bottom:4px">' + whoLbl(W) + '<div style="min-width:0"><b class="small">' + (e.dir === 'in' ? '← ' : '→ ') + esc(W.name || W.num) + '</b><div class="small muted">' + (W.name ? W.num + ' · ' : '') + esc(W.rel) + '</div></div>' + (e.key ? '<span class="sp"></span>' + pill('Hodisa vaqtiga yaqin', 'p-red') : '') + '</div>' + body + '</div></div>';
  };
  return card({ id: 'p-comm', ic: 'phone', title: 'Telefon aloqalari', sub: "so'nggi 14 kun · " + C.ev.length + ' ta hodisa', right: SRC_TAG(C.ops + ' (billing)') + SRC_TAG('Qurilma ekspertizasi') + NOT_IN_TZ('Mobil operatorlar'), body:
    '<div class="note" style="margin-bottom:14px">' + icon('lock', 18) + '<div><b>' + esc(C.sanc) + '.</b> Aloqa mazmuni (SMS matni, ovozli xabarlar) faqat sanksiya muddati ichida ko\'rsatiladi; har bir tinglash va ko\'rish audit jurnaliga yoziladi. Abonent raqamlari: ' + C.nums.join(', ') + '</div></div>' +
    '<div class="mini-kpis" style="grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:16px">' + miniKpi('phone', calls.length, "qo'ng'iroq", 'blue') + miniKpi('msg', sms.length, 'SMS', 'amber') + miniKpi('radio', voice.length, 'ovozli xabar', 'purple') + miniKpi('alert', unk, "noma'lum raqam", 'red') + miniKpi('clock', night + '%', 'tungi faollik (00–06)', 'teal') + '</div>' +
    '<div class="g g-side" style="grid-template-columns:minmax(260px,330px) minmax(0,1fr)"><div class="stack" style="gap:14px"><div><div class="b small" style="margin-bottom:8px">Eng ko\'p aloqa qilganlar <span class="muted">(bosib filtrlang)</span></div><div class="stack" style="gap:6px">' +
    cnt.filter(function (x) { return x.n; }).map(function (x) { var W = C.who[x.i]; return '<div class="topc' + (F.who === x.i ? ' on' : '') + '" data-act="commWho" data-w="' + x.i + '" data-sid="' + s.id + '">' + whoLbl(W) + '<div style="min-width:0;flex:1"><b class="small" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(W.name || W.num) + '</b><div class="row" style="gap:6px;flex-wrap:nowrap">' + bar(x.n, cnt[0].n, '#E85A17') + '<b class="small">' + x.n + '</b></div></div></div>'; }).join('') + '</div></div>' +
    '<div><div class="b small" style="margin-bottom:4px">Kunlik faollik</div>' + vbars({ labels: days.map(function (dt) { return p2(dt.getDate()) + '.' + p2(dt.getMonth() + 1); }), values: per, h: 170, w: 360, xEvery: 3, color: function (v, i) { return i === 11 ? '#E5484D' : '#2F6BF0'; } }) + '</div></div>' +
    '<div><div class="row" style="margin-bottom:10px">' + [['all', 'Barchasi'], ['call', "Qo'ng'iroqlar"], ['sms', 'SMS'], ['voice', 'Ovozli xabarlar']].map(function (t) { return '<button class="chip ' + (F.type === t[0] ? 'on' : '') + '" data-act="commType" data-t="' + t[0] + '" data-sid="' + s.id + '">' + t[1] + '</button>'; }).join('') + (F.who >= 0 ? '<button class="chip" data-act="commWho" data-w="-1" data-sid="' + s.id + '">' + icon('x', 12) + ' ' + esc(C.who[F.who].name || C.who[F.who].num) + '</button>' : '') + '<span class="sp"></span><span class="muted small">' + list.length + ' ta</span></div>' +
    '<div class="clist">' + (list.map(row).join('') || '<div class="muted" style="padding:20px">Tanlangan filtr bo\'yicha yozuv yo\'q</div>') + '</div></div></div>' });
}

/* ---------------- Sahifaga ulash ---------------- */
Object.defineProperty(P['case'], 'sections', {
  configurable: true, get: function () {
    var t = S.caseTab || 'overview';
    if (t === 'overview') return [['cinfo', 'Jinoyat ishi'], ['cfab', 'Ish mazmuni'], ['csus', 'Gumonlanuvchilar'], ['cvic', 'Jabrlanuvchi va zarar'], ['cev', "Dalillar va so'rovlar"], ['cchr', 'Xronologiya va topshiriqlar']];
    if (t === 'cmp') return [['ccmp', 'Solishtirish jadvali']];
    return [['p-head', 'Profil'], ['p-id', 'Shaxsga oid'], ['p-fam', "Oila a'zolari"], ['p-law', 'Huquqiy tarix'], ['p-move', 'Harakatlar'], ['p-comm', 'Telefon aloqalari'], ['p-trip', 'Chegara va safarlar'], ['p-kad', "Ko'chmas mulk"], ['p-biz', 'Bizneslar'], ['p-prop', 'Transport va qarzlar'], ['p-link', 'Aloqalar'], ['p-case', "Shu ishga bog'liqlik"], ['p-notes', 'Xodim yozuvlari'], ['p-med', 'Cheklangan']];
  }
});
var _profR0 = P['case'].profile;
P['case'].profile = function (c, s) {
  var html = _profR0.call(this, c, s), parts = {};
  html.replace(/<section class="card[^"]*" id="sec-(p-[a-z]+)">[\s\S]*?<\/section>/g, function (m, id) { parts[id] = m; return m; });
  var X = profileOf(s, c).ext;
  parts['p-prop'] = (parts['p-prop'] || '').replace('Mulk, transport va moliyaviy holat', 'Transport va majburiy ijro').replace('Mulk, transport va qarzdorlik qayd etilmagan.', 'Transport va qarzdorlik qayd etilmagan.');
  parts['p-id'] = idCard(s, c, profileOf(s, c)); parts['p-law'] = lawCard(profileOf(s, c)); parts['p-fam'] = famCard(X); parts['p-trip'] = tripCard(X); parts['p-kad'] = kadCard(X); parts['p-biz'] = bizCard(X); parts['p-comm'] = commCard(s, X);
  var chips = '<section class="card chipbar"><div class="filters">' + this.sections.slice(1).map(function (x) { return '<button class="chip" data-anchor="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></section>';
  var g = function (a, b) { return '<div class="g g-11">' + (parts[a] || '') + (parts[b] || '') + '</div>'; };
  return parts['p-head'] + chips + g('p-id', 'p-fam') + g('p-law', 'p-move') + parts['p-comm'] + parts['p-trip'] + g('p-kad', 'p-biz') + g('p-prop', 'p-link') + g('p-case', 'p-notes') + parts['p-med'];
};

/* ---------------- Aloqalar filtri va audio pleyer ---------------- */
GA.commType = function (el) { S.commF[el.dataset.sid].type = el.dataset.t; rerender(); };
GA.commWho = function (el) { var f = S.commF[el.dataset.sid], w = +el.dataset.w; f.who = f.who === w ? -1 : w; rerender(); };
var AUD = { el: null, k: null, s: 0, e: 0, heard: {} };
function vUI() {
  var box = AUD.k && document.querySelector('[data-vk="' + AUD.k + '"]'); if (!box) return;
  var a = AUD.el, pos = Math.max(0, a.currentTime - AUD.s), len = AUD.e - AUD.s, pct = Math.min(1, pos / len), bars = box.querySelectorAll('.wave i');
  bars.forEach(function (b, i) { b.classList.toggle('on', i / bars.length < pct); });
  box.querySelector('.vtime').textContent = mmss(pos) + ' / ' + mmss(len);
  box.querySelector('.vplay').innerHTML = a.paused ? icon('chevR', 16) : '<svg class="i" viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>';
  box.classList.toggle('playing', !a.paused);
}
function vStop() { if (AUD.el) { AUD.el.pause(); vUI(); } }
GA.vplay = function (el) {
  var k = el.dataset.k;
  if (!AUD.el) { AUD.el = new Audio(); AUD.el.preload = 'auto'; AUD.el.addEventListener('timeupdate', function () { if (AUD.el.currentTime >= AUD.e) { AUD.el.pause(); AUD.el.currentTime = AUD.s; } vUI(); }); AUD.el.addEventListener('pause', vUI); AUD.el.addEventListener('play', vUI); AUD.el.addEventListener('error', function () { toast("Audio faylni o'qib bo'lmadi", 'err'); }); }
  if (AUD.k === k && !AUD.el.paused) { AUD.el.pause(); return; }
  if (AUD.k && AUD.k !== k) { AUD.el.pause(); var old = document.querySelector('[data-vk="' + AUD.k + '"]'); if (old) { old.classList.remove('playing'); old.querySelectorAll('.wave i').forEach(function (b) { b.classList.remove('on'); }); old.querySelector('.vplay').innerHTML = icon('chevR', 16); old.querySelector('.vtime').textContent = '0:00 / ' + mmss(AUD.e - AUD.s); } }
  var src = el.dataset.src, s = +el.dataset.s, e = +el.dataset.e, fresh = AUD.k !== k;
  AUD.k = k; AUD.s = s; AUD.e = e;
  var go = function () { if (fresh || AUD.el.currentTime < s || AUD.el.currentTime >= e) AUD.el.currentTime = s; AUD.el.play().catch(function () { toast('Brauzer audio ijrosini blokladi', 'err'); }); };
  // Faylni xotiraga (blob) yuklaymiz: oddiy lokal serverlar Range so'rovini qo'llamaydi va bo'lak boshiga o'tib bo'lmaydi
  var load = function (url) { AUD.cur = src; AUD.el.src = url; AUD.el.addEventListener('loadedmetadata', function once() { AUD.el.removeEventListener('loadedmetadata', once); go(); }); AUD.el.load(); };
  if (AUD.cur !== src) {
    AUD.blobs = AUD.blobs || {};
    if (AUD.blobs[src]) load(AUD.blobs[src]);
    else fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { AUD.blobs[src] = URL.createObjectURL(b); load(AUD.blobs[src]); }).catch(function () { load(src); });
  } else go();
  if (!AUD.heard[k]) { AUD.heard[k] = 1; addAudit('Ovozli xabarni tingladi (sanksiya asosida)', el.dataset.sid + ' · ' + k.split('-').pop()); }
};
window.addEventListener('hashchange', vStop);
