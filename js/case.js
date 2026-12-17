/* ==========================================================================
   ISH JILDI: jinoyat ishi materiallari + har bir gumonlanuvchining
   to'liq profili (360°) + gumonlanuvchilarni solishtirish.
   Barcha ma'lumotlar to'qima (deterministik generator).
   ========================================================================== */
var PROF = {};
function prng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var STREETS = ["Bunyodkor", "Qatortol", "Amir Temur", "Navoiy", "Mustaqillik", "Bog'ishamol", "Furqat", "Chilonzor", "Lutfiy", "Sharq", "Do'stlik", "Guliston"];
var SRC_TAG = function (t) { return '<span class="tag">' + icon('db', 11) + esc(t) + '</span>'; };

function caseOf(id) { return D.CASES.filter(function (c) { return c.id === id; })[0] || (window.XCASES && XCASES[id]) || D.CASES[0]; }
function findSuspect(id) { var r; D.CASES.forEach(function (c) { c.suspects.forEach(function (s) { if (s.id === id) r = { s: s, c: c }; }); }); return r; }

function profileOf(s, c) {
  if (PROF[s.id]) return PROF[s.id];
  var R = prng(hashCode(s.id + s.name)), ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); }, pick = function (a) { return a[Math.floor(R() * a.length)]; }, p2 = function (n) { return String(n).padStart(2, '0'); };
  var reg = D.RG[c.region], female = /a$/.test(s.name.split(' ')[0]), by = 2026 - s.age, convicted = /sudlangan/i.test(s.note) || s.mo >= 0.8;
  var d = function (y0, y1) { return p2(ri(1, 28)) + '.' + p2(ri(1, 12)) + '.' + ri(y0, y1); };
  var P = {
    id: {
      birth: d(by, by), birthPlace: pick(reg.d) + ', ' + reg.short, gender: female ? 'Ayol' : 'Erkak', citizen: "O'zbekiston Respublikasi",
      passport: 'A' + pick(['A', 'B', 'C', 'D']) + ' ••• ' + ri(1000, 9999), issued: d(2017, 2024), pinfl: (female ? '4' : '3') + '••••••••••' + ri(10, 99),
      address: pick(reg.d) + ', ' + pick(STREETS) + " ko'chasi, " + ri(1, 140) + '-uy', phone: '+998 ' + pick(['90', '91', '93', '94', '97', '99']) + ' •••-••-' + ri(10, 99),
      marital: pick(['Nikohda (' + ri(2012, 2023) + ')', "Turmush qurmagan", 'Ajrashgan (' + ri(2019, 2025) + ')']), children: ri(0, 3),
      work: pick(['Rasmiy ish joyi yo\'q (' + ri(3, 18) + ' oy)', 'YaTT — savdo (' + ri(2019, 2025) + 'dan)', 'Qurilish firmasi, ishchi', 'Taksi haydovchisi (norasmiy)', 'Talaba (kontrakt)']),
      height: ri(165, 188), marks: pick(["Chap qo'lida tatuirovka", "Qoshida chandiq", "Maxsus belgilar yo'q", "O'ng bilagida chandiq"])
    },
    law: [], move: [], prop: [], devices: [], contacts: [], cases: [], requests: []
  };
  if (convicted) { var n = ri(1, 2); for (var i = 0; i < n; i++) { var y = ri(2014, 2022); P.law.push([p2(ri(1, 28)) + '.' + p2(ri(1, 12)) + '.' + y, 'Sudlanganlik', pick([c.art.split(' ')[0] + ' ' + c.art.split(' ')[1], '169-m. 2-q.', '166-m. 1-q.', '277-m. 2-q.']) + ' · ' + ri(1, 5) + ' yil ozodlikdan mahrum etish, ' + (y + ri(1, 4)) + '-yilda ozod', 'Sudlanganlik (IIV)', 'red']); } }
  if (R() < 0.55) P.law.push([d(2023, 2025), 'Profilaktik hisob', pick(["Ma'muriy nazorat ostida", 'Muqaddam sudlangan sifatida', "Maishiy huquqbuzarlik bo'yicha"]) + ' · uchastka inspektori: ' + pick(D.OFFICERS), 'Profilaktika reestri', 'amber']);
  var nf = ri(0, 4); for (var f = 0; f < nf; f++) P.law.push([d(2024, 2026), "Ma'muriy huquqbuzarlik", pick(['MJtK 183-m. mayda bezorilik', 'MJtK 128³-m. YHQ buzish', 'MJtK 187-m. jamoat joyida spirtli ichimlik', 'MJtK 56-m. shaxsiy hayot daxlsizligi']) + ' · jarima ' + fmt(ri(3, 18) * 375000) + " so'm", "Ma'muriy jarimalar", 'gray']);
  P.law.sort(function (a, b) { return b[0].split('.').reverse().join('') > a[0].split('.').reverse().join('') ? 1 : -1; });
  P.wanted = R() < 0.18 ? "Qidiruvda: alimentdan bo'yin tovlash (2025)" : "Qidiruvda emas";
  var ct = c.time.split(' '), cams = [];
  if (s.face || s.geo) cams.push([ct[0] + ' ' + (c.chrono[1] ? c.chrono[1][0] : ct[1]), c.region === 'TSH' ? 'Kamera #TSH-0412' : 'Kamera #' + c.region + '-0231', c.place.split(',')[0], s.face ? 'Yuz · moslik ' + s.face + '%' : 'Mobil qurilma hududda', 'red']);
  var nm = ri(3, 6); for (var m = 0; m < nm; m++) { var dd = ri(1, 25); cams.push([p2(dd) + '.11.2026 ' + p2(ri(7, 23)) + ':' + p2(ri(0, 59)), 'Kamera #' + c.region + '-0' + ri(100, 899), pick(reg.d) + ', ' + pick(STREETS) + " ko'ch.", pick(['Yuz · moslik ' + ri(82, 97) + '%', 'DRN qayd etildi', 'Yuz · moslik ' + ri(82, 97) + '%']), 'blue']); }
  P.move = cams.sort(function (a, b) { var k = function (x) { var q = x[0].split(' '), dt = q[0].split('.'); return dt[2] + dt[1] + dt[0] + q[1]; }; return k(b) > k(a) ? 1 : -1; });
  P.border = R() < 0.4 ? [[d(2025, 2026), pick(['"Oybek" chegara posti', '"Yallama" chegara posti', 'Toshkent xalqaro aeroporti']), pick(['Chiqish → Qozog\'iston', 'Chiqish → Rossiya', 'Kirish ← Turkiya'])]] : [];
  P.hotel = R() < 0.3 ? [[d(2026, 2026), pick(['Samarqand sh., mehmonxona', 'Buxoro sh., mehmon uyi', 'Toshkent sh., hostel']), ri(1, 4) + ' kecha']] : [];
  var nv = ri(0, 2); for (var v = 0; v < nv; v++) P.prop.push(['Transport', pick(['Chevrolet Cobalt', 'Chevrolet Gentra', 'Chevrolet Nexia 3', 'Chevrolet Damas', 'Chevrolet Spark']) + ', ' + ri(2014, 2023) + ' · DRN ' + p2(ri(1, 95)) + ' ' + pick(['A', 'B', 'K', 'Y']) + ' ••• ' + pick(['BA', 'CD', 'KA', 'YB']), "Texnik ko'rik: " + pick(['amal qiladi', "muddati o'tgan"]), 'YHXB']);
  if (R() < 0.45) P.prop.push(["Ko'chmas mulk", pick(['Kvartira, 2 xonali', 'Hovli, ' + ri(4, 8) + ' sotix', 'Garaj']) + ' · ' + pick(reg.d), 'Ulush: ' + pick(['100%', '50%', '25%']), 'Kadastr agentligi']);
  if (/YaTT/.test(P.id.work)) P.prop.push(['Tadbirkorlik', 'YaTT, STIR 5•• ••• ' + ri(100, 999), "Faol, so'nggi hisobot: 3-chorak", "Davlat soliq qo'mitasi"]);
  if (R() < 0.4) P.prop.push(['Majburiy ijro', 'Qarzdorlik: ' + fmt(ri(4, 60) * 500000) + " so'm", pick(['Aliment', 'Kredit', 'Kommunal']), 'MIB']);
  P.devices = [['IMEI 35 •••• •••• ' + ri(1000, 9999), pick(['Samsung A34', 'Redmi Note 12', 'iPhone 11', 'Tecno Spark 10']), 'Faol'], R() < 0.5 ? ['IMEI 86 •••• •••• ' + ri(1000, 9999), pick(['Nokia 105', 'Redmi 9A']), "So'nggi faollik: " + d(2026, 2026)] : null].filter(Boolean);
  c.suspects.forEach(function (o) { if (o.id !== s.id && R() < 0.6) P.contacts.push([o.name, 'Shu ishdagi gumonlanuvchi', pick(['Telefon aloqa · ' + ri(3, 40) + ' marta', 'Birga qayd etilgan (kamera)', "Avvalgi ishda birga"]), 'red']); });
  var nc = ri(2, 4); for (var k = 0; k < nc; k++) P.contacts.push([pick(['Karimov', 'Saidov', 'Ortiqov', 'Nurmatov', 'Boboyev']) + ' ' + pick(['Anvar', 'Jasur', 'Islom', 'Bekzod']), pick(['Qarindosh (aka/uka)', 'Turmush o\'rtog\'i', 'Hamkasb', 'Qo\'shni', 'Telefon aloqa']), pick(["Sudlanmagan", "Muqaddam sudlangan", "Profilaktik hisobda"]), k === 0 && convicted ? 'amber' : 'gray']);
  var no = convicted ? ri(1, 3) : ri(0, 1); for (var oc = 0; oc < no; oc++) P.cases.push(['J-' + ri(2019, 2025) + '-' + ri(10000, 99999), pick(['Gumonlanuvchi', 'Ayblanuvchi', 'Guvoh']), pick(["O'g'rilik", 'Talonchilik', 'Bezorilik', 'Firibgarlik']), pick(['Sud qarori bilan yopilgan', 'Tugatilgan', 'Arxivda'])]);
  P.requests = [["Mobil operator: hodisa vaqtidagi joylashuv", 'Ruxsatnoma №' + ri(4400, 4499), pick(['Javob kutilmoqda', 'Javob olindi'])], ['"Xavfsiz shahar": 7 kunlik yuz qayd etilishlari', 'Ichki so\'rov', 'Javob olindi']];
  P.notes = [[c.time.split(' ')[0] + ' 23:10', pick(D.OFFICERS), "Yashash manzili bo'yicha uchastka inspektori bilan aloqa qilindi, shaxs uyda bo'lmagan."]];
  PROF[s.id] = P; return P;
}

/* Profilni ochish asosi */
GA.profAsk = function (el) {
  var x = findSuspect(el.dataset.id);
  openModal(modalHead('Profilni ochish asosi', 'lock') + '<div class="modal-b stack" style="gap:14px"><div class="row">' + faceThumb(x.s, 44) + '<div><b>' + esc(x.s.name) + '</b><div class="small muted">' + x.c.id + ' · ' + esc(x.c.type) + '</div></div></div>' +
    '<div class="note">' + icon('info', 18) + "<div>Shaxs profilini ochish faqat ish doirasida mumkin. Asos, xodim, sana va vaqt audit jurnaliga yoziladi.</div></div>" +
    '<div class="field"><label>Asos <span class="req">*</span></label><select class="inp" id="profWhy"><option>Aniqlov tadbirlari (shu ish bo\'yicha)</option><option>Tezkor-qidiruv tadbiri</option><option>Tergovchi so\'rovi</option><option>Rahbar topshirig\'i</option></select></div>' +
    '<div class="field"><label>Izoh</label><input class="inp" id="profNote" placeholder="Masalan: alibini tekshirish" autofocus></div></div>' +
    '<div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="profOk" data-id="' + x.s.id + '">' + icon('eye', 15) + ' Profilni ochish</button></div>');
};
GA.profOk = function (el) {
  var why = document.getElementById('profWhy').value, note = document.getElementById('profNote').value.trim(), x = findSuspect(el.dataset.id), n = new Date();
  S.profAccess = S.profAccess || {}; S.profAccess[x.s.id] = { why: why + (note ? ' — ' + note : ''), t: D.dstr(n) + ' ' + D.tstr(n), by: me().user };
  addAudit("Shaxs profilini ochdi (asos: " + why + ')', x.s.id + ' · ' + x.c.id);
  closeOverlay(); S.selCase = x.c.id; S.caseTab = x.s.id;
  if (S.page === 'case') renderShell(); else go('case');
};
GA.openProfile = function (el) { var x = findSuspect(el.dataset.id); S.selCase = x.c.id; if (S.profAccess && S.profAccess[x.s.id]) { S.caseTab = x.s.id; go('case'); } else GA.profAsk(el); };
function openSuspectTab(id) { if (S.profAccess && S.profAccess[id]) { S.caseTab = id; return true; } GA.profAsk({ dataset: { id: id } }); return false; }

P['case'] = {
  g: 'persons', title: 'Ish jildi', ic: 'folder',
  sub: "Jinoyat ishi bo'yicha yagona jild: ish materiallari va har bir gumonlanuvchining to'liq profili (360°)",
  get sections() {
    var t = S.caseTab || 'overview';
    if (t === 'overview') return [['cinfo', 'Jinoyat ishi'], ['cvic', 'Jabrlanuvchi va zarar'], ['cev', "Dalillar va so'rovlar"], ['cchr', 'Xronologiya va topshiriqlar'], ['csus', 'Gumonlanuvchilar']];
    if (t === 'cmp') return [['ccmp', 'Solishtirish jadvali']];
    return [['p-head', 'Profil'], ['p-id', 'Shaxsga oid'], ['p-law', 'Huquqiy tarix'], ['p-move', 'Harakatlar'], ['p-prop', 'Mulk va transport'], ['p-link', 'Aloqalar'], ['p-case', "Shu ishga bog'liqlik"], ['p-notes', 'Xodim yozuvlari'], ['p-med', 'Cheklangan ma\'lumotlar']];
  },
  render: function () {
    var c = caseOf(S.selCase); S.selCase = c.id;
    var tab = S.caseTab || 'overview';
    if (tab !== 'overview' && tab !== 'cmp' && (!c.suspects.some(function (s) { return s.id === tab; }) || !(S.profAccess || {})[tab])) tab = S.caseTab = 'overview';
    var tabs = '<div class="tabs"><button class="tab ' + (tab === 'overview' ? 'on' : '') + '" data-act="caseTab" data-t="overview">' + icon('folder', 15) + ' Umumiy</button>' +
      c.suspects.map(function (s) { var open = (S.profAccess || {})[s.id]; return '<button class="tab ' + (tab === s.id ? 'on' : '') + '" data-act="caseTab" data-t="' + s.id + '">' + (open ? icon('user', 15) : icon('lock', 14)) + ' ' + esc(s.name.split(' ')[0]) + ' ' + esc((s.name.split(' ')[1] || '')[0] || '') + '. <span class="cnt" style="color:' + LVL[lvl(s.conf)].c + '">' + s.conf + '%</span></button>'; }).join('') +
      (c.suspects.length ? '<button class="tab ' + (tab === 'cmp' ? 'on' : '') + '" data-act="caseTab" data-t="cmp">' + icon('layers', 15) + ' Solishtirish</button>' : '') + '</div>';
    if (tab === 'cmp' && !c.suspects.length) tab = S.caseTab = 'overview';
    var head = this.hero(c, tab, tabs);
    var body = tab === 'overview' ? this.overview(c) : tab === 'cmp' ? this.compare(c) : this.profile(c, c.suspects.filter(function (s) { return s.id === tab; })[0]);
    return pageHead(this, (c.gen ? '<button class="btn" data-go="crimes">' + icon('chevL', 16) + ' Jinoyatlar ro\'yxati</button>' : '<button class="btn" data-go="suspects">' + icon('chevL', 16) + ' Ishlar ro\'yxati</button>') + '<select class="inp" id="caseSel" style="width:auto">' + (c.gen ? [c] : []).concat(D.CASES).map(function (x) { return '<option value="' + x.id + '"' + (x.id === c.id ? ' selected' : '') + '>' + x.id + ' · ' + esc(x.type) + '</option>'; }).join('') + '</select><button class="btn btn-pri" data-act="export" data-f="PDF">' + icon('download', 16) + ' Jildni PDF</button>') + head + body;
  },
  overview: function (c) {
    var q = inqState(c.id);
    return '<div class="note warn">' + icon('info', 18) + '<div>SI reytingi <b>ehtimoliy</b> (confidence score). Gumonlanuvchiga nisbatan har qanday chora faqat mas&#39;ul xodim qarori va qonunda belgilangan tartibda ko&#39;riladi.</div></div>' +
      card({ id: 'csus', ic: 'users', title: 'Gumonlanuvchilar reytingi', sub: 'SI tomonidan shakllantirilgan · profil asos bilan ochiladi', flush: 1, body: table([{ t: '#' }, { t: 'Shaxs' }, { t: 'Moslik', w: '16%' }, { t: 'Dalillar' }, { t: 'Holat' }, { t: 'Amal' }],
        c.suspects.map(function (s, i) { var open = (S.profAccess || {})[s.id]; return '<tr class="click" data-sus="' + s.id + '"><td class="b muted">' + (i + 1) + '</td><td><div class="lbl">' + faceThumb(s, 40) + '<div>' + esc(s.name) + '<span class="sub2">' + s.age + ' yosh · ' + esc(s.note) + '</span></div></div></td><td>' + riskBar(s.conf) + '</td><td>' + susEv(s) + '</td><td>' + revPill(s.status) + '</td><td><div class="row" style="flex-wrap:nowrap;gap:6px"><button class="btn btn-sm ' + (open ? 'btn-soft' : 'btn-dark') + '" data-act="caseTab" data-t="' + s.id + '">' + icon(open ? 'eye' : 'lock', 13) + (open ? ' Profil' : ' Asos bilan') + '</button>' + reviewBtns('suspect', s.id, s.status) + '</div></td></tr>'; })) }) +
      '<div class="g g-11" id="sec-cev">' +
      card({ ic: 'layers', title: 'Ashyoviy dalillar', sub: q.evidence.length + ' ta', flush: 1, body: table([{ t: 'Dalil' }, { t: 'Manba' }, { t: 'Holat' }], q.evidence.map(function (e) { return '<tr><td><b>' + esc(e[0]) + '</b></td><td class="muted">' + esc(e[1]) + '</td><td>' + pill(e[2], e[2] === 'Olindi' ? 'p-green' : 'p-amber') + '</td></tr>'; })) }) +
      card({ ic: 'users', title: "Ko'rsatma beruvchilar", sub: q.people.length + ' ta', flush: 1, body: table([{ t: 'F.I.Sh.' }, { t: 'Maqomi' }], q.people.map(function (p) { return '<tr><td><div class="lbl">' + avatar(p[0], 28) + esc(p[0]) + '</div></td><td>' + pill(p[1], p[1] === 'Guvoh' ? 'p-blue' : 'p-orange') + '</td></tr>'; })) }) +
      '</div><div class="g g-11" id="sec-cchr">' +
      card({ ic: 'clock', title: 'Ish xronologiyasi', body: '<div class="timeline">' + c.chrono.map(function (t) { return '<div class="tl"><time>' + t[0] + '</time><span class="dot"></span><p>' + esc(t[1]) + '</p></div>'; }).join('') + '</div><div class="small muted">' + esc(c.desc) + '</div>' }) +
      card({ ic: 'route', title: c.path ? 'Hodisa joyi' : 'Raqamli izlar', body: c.path ? cityMap({ scene: [c.x, c.y], sceneTip: c.place, routes: [{ pts: c.path, color: '#2F6BF0', tip: "Taxminiy harakat yo'nalishi" }] }) : '<div class="note">' + icon('info', 18) + '<div>Masofaviy jinoyat — joylashuv o\'rniga bank o\'tkazmalari va IMEI izlari tahlil qilinadi. Batafsil har bir gumonlanuvchi profilida.</div></div>' }) +
      '</div>';
  },
  profile: function (c, s) {
    var p = profileOf(s, c), acc = S.profAccess[s.id], reg = D.RG[c.region];
    var row = function (k, v, src) { return '<dt>' + k + '</dt><dd>' + v + (src ? ' <span class="muted small" style="font-weight:500">· ' + src + '</span>' : '') + '</dd>'; };
    var comp = [['Yuz mosligi ("Xavfsiz shahar")', s.face ? Math.round(0.38 * s.face) : 0, s.face ? s.face + '%' : "ma'lumot yo'q"], ['Hodisa vaqtida hududda', s.geo ? 18 : 0, s.geo ? 'ha' : "yo'q / noma'lum"], ["Jinoyat usuli o'xshashligi", Math.round(s.mo * 14), Math.round(s.mo * 100) + '%'], ['Aloqalar', Math.min(s.links, 4) * 3, s.links + ' ta'], ['Guvoh tavsifiga moslik', Math.round(s.wit * 10), Math.round(s.wit * 100) + '%'], ['Raqamli izlar', Math.round(s.dig * 52), s.dig ? Math.round(s.dig * 100) + '%' : '—']];
    var notes = (S.notes && S.notes[s.id] || []).concat(p.notes);
    var camE = p.move.filter(function (m) { return m[4] === 'red'; })[0], conv = p.law.some(function (l) { return l[1] === 'Sudlanganlik'; });
    var facts = [["Tug'ilgan sana", p.id.birth + ' · ' + s.age + ' yosh'], ['JShShIR', p.id.pinfl], ['Pasport', p.id.passport], ['Yashash manzili', p.id.address], ['Telefon', p.id.phone], ['Bandligi', p.id.work]];
    return '<section class="card" id="sec-p-head"><div class="dos">' +
      '<div class="dos-photo">' + portrait(s.id + s.name, { female: isFemale(s.name), age: s.age }) + '<span class="dos-cap">' + icon('shield', 11) + ' Pasport fotosi · IIV</span></div>' +
      '<div class="dos-main"><div class="row" style="gap:6px">' + revPill(s.status) + '<span class="pill ' + (/emas/.test(p.wanted) ? 'p-gray' : 'p-red') + '">' + esc(p.wanted) + '</span>' + (conv ? pill('Muqaddam sudlangan', 'p-amber') : '') + '</div>' +
        '<h2 class="dos-name">' + esc(s.name) + '</h2><div class="muted" style="font-size:13.5px">' + esc(p.id.gender) + ' · ' + esc(p.id.citizen) + ' · bo\'yi ' + p.id.height + ' sm · ' + esc(p.id.marks) + '</div>' +
        '<div class="facts">' + facts.map(function (f) { return '<div class="fact"><span>' + f[0] + '</span><b>' + esc(f[1]) + '</b></div>'; }).join('') + '</div></div>' +
      '<div class="dos-cctv"><div class="dos-lbl">' + icon('face', 14) + ' Yuz solishtirish</div><div class="cctv">' +
        (s.face && camE ? cctvFrame(s.id + s.name, { female: isFemale(s.name), age: s.age, match: s.face, cam: camE[1].replace('Kamera ', ''), stamp: camE[0] + ':' + String(hashCode(s.id) % 60).padStart(2, '0') }) : '<div class="cctv-empty">' + icon('face', 26) + '<b>Kamera kadri yo\'q</b><span>' + (s.geo ? 'Mobil qurilma hodisa hududida qayd etilgan' : s.dig ? 'Raqamli izlar asosida aniqlangan' : 'Usul va aloqalar asosida') + '</span></div>') + '</div>' +
        (s.face && camE ? '<div class="small" style="margin-top:8px"><b>' + esc(camE[1]) + '</b> · ' + esc(camE[2]) + '</div><div class="barcell" style="margin-top:6px"><div class="bar"><i style="width:' + s.face + '%;background:' + (s.face >= 85 ? '#16A34A' : '#D97706') + '"></i></div><b>' + s.face + '%</b></div>' : '') + '</div>' +
      '<div class="dos-score"><div class="small muted">Shu ishga moslik</div><div class="ring" style="--v:' + s.conf + ';--c:' + LVL[lvl(s.conf)].c + ';width:104px;height:104px"><div style="width:82px;height:82px;font-size:24px">' + s.conf + '%</div></div>' + riskPill(s.conf) +
        '<div class="stack" style="gap:8px;width:100%;margin-top:6px">' + reviewBtns('suspect', s.id, s.status) + '<button class="btn btn-sm" data-act="export" data-f="PDF">' + icon('download', 14) + ' Profil (PDF)</button></div></div>' +
      '</div><div class="card-f">' + icon('eye', 14) + ' Profil ochilgan: <b>' + esc(acc.by) + '</b> · ' + acc.t + ' · asos: ' + esc(acc.why) + '<span class="sp"></span>' + icon('hash', 13) + ' audit jurnaliga yozildi</div></section>' +
      '<section class="card chipbar"><div class="filters">' + this.sections.slice(1).map(function (x) { return '<button class="chip" data-anchor="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></section>' +
      '<div class="g g-11">' +
      card({ id: 'p-id', ic: 'user', title: 'Shaxsga oid ma\'lumotlar', right: SRC_TAG('Pasport (IIV)') + SRC_TAG('"Raqamli hukumat"') + SRC_TAG('FHDYo'), body: '<dl class="kv">' + row('Tug\'ilgan sana', p.id.birth) + row("Tug'ilgan joyi", esc(p.id.birthPlace)) + row('Fuqaroligi', p.id.citizen) + row('Pasport', p.id.passport + ', berilgan ' + p.id.issued) + row('Yashash manzili', esc(p.id.address)) + row('Telefon', p.id.phone, 'IMEI reyestri') + row('Oilaviy holati', esc(p.id.marital) + ', farzandlar: ' + p.id.children, 'FHDYo') + row('Bandligi', esc(p.id.work), 'Bandlik vazirligi') + row("Tashqi belgilari", p.id.height + ' sm · ' + esc(p.id.marks), 'Qidiruv bazasi') + '</dl>' }) +
      card({ id: 'p-law', ic: 'scale', title: 'Huquqiy tarix', sub: p.law.length + ' ta yozuv', flush: 1, body: p.law.length ? '<div class="list" style="padding:4px 16px">' + p.law.map(function (l) { return '<div class="li"><div class="a-ic ' + (l[4] === 'gray' ? 'blue' : l[4]) + '">' + icon(l[1] === 'Sudlanganlik' ? 'scale' : l[1] === 'Profilaktik hisob' ? 'shield' : 'file', 15) + '</div><div class="grow"><b>' + esc(l[1]) + ' <span class="muted small" style="font-weight:500">· ' + l[0] + '</span></b><small>' + esc(l[2]) + '</small></div>' + SRC_TAG(l[3]) + '</div>'; }).join('') + '</div>' : '<div class="card-b muted">Sudlanganlik, profilaktik hisob va ma\'muriy huquqbuzarliklar qayd etilmagan.</div>' }) +
      card({ id: 'p-move', ic: 'route', title: 'Harakatlar va qayd etilishlar', sub: "so'nggi 30 kun", right: SRC_TAG('"Xavfsiz shahar"') + SRC_TAG('DXX') + SRC_TAG('E-mehmon'), flush: 1, body: '<div class="list" style="padding:4px 16px">' + p.move.map(function (m) { return '<div class="li"><div class="a-ic ' + m[4] + '">' + icon(/DRN/.test(m[3]) ? 'car' : 'face', 15) + '</div><div class="grow"><b>' + esc(m[2]) + '</b><small>' + m[0] + ' · ' + esc(m[1]) + '</small></div><span class="tag">' + esc(m[3]) + '</span></div>'; }).join('') +
        p.border.map(function (b) { return '<div class="li"><div class="a-ic purple">' + icon('pin', 15) + '</div><div class="grow"><b>Chegarani kesib o\'tish: ' + esc(b[2]) + '</b><small>' + b[0] + ' · ' + esc(b[1]) + '</small></div></div>'; }).join('') +
        p.hotel.map(function (h) { return '<div class="li"><div class="a-ic amber">' + icon('calendar', 15) + '</div><div class="grow"><b>Mehmonxona: ' + esc(h[1]) + '</b><small>' + h[0] + ' · ' + h[2] + '</small></div></div>'; }).join('') + '</div>' }) +
      card({ id: 'p-prop', ic: 'car', title: 'Mulk, transport va moliyaviy holat', flush: 1, body: p.prop.length ? '<div class="list" style="padding:4px 16px">' + p.prop.map(function (x) { return '<div class="li"><div class="lbl-ic">' + icon(x[0] === 'Transport' ? 'car' : x[0] === 'Majburiy ijro' ? 'alert' : x[0] === 'Tadbirkorlik' ? 'file' : 'mapPin2', 15) + '</div><div class="grow"><b>' + esc(x[0]) + ': ' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></div>' + SRC_TAG(x[3]) + '</div>'; }).join('') + '</div>' : '<div class="card-b muted">Mulk, transport va qarzdorlik qayd etilmagan.</div>' }) +
      card({ id: 'p-link', ic: 'share', title: 'Aloqalar va boshqa ishlar', right: SRC_TAG('IMEI reyestri') + SRC_TAG('Aloqalar grafi'), body: '<div class="b small" style="margin-bottom:6px">Qurilmalar</div><div class="row" style="margin-bottom:12px">' + p.devices.map(function (d) { return '<span class="tag">' + icon('phone', 12) + esc(d[0]) + ' · ' + esc(d[1]) + ' · ' + esc(d[2]) + '</span>'; }).join('') + '</div>' +
        '<div class="b small" style="margin-bottom:2px">Yaqin aloqalar</div><div class="list">' + p.contacts.map(function (x) { return '<div class="li" style="padding:8px 0">' + avatar(x[0], 28) + '<div class="grow"><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></div>' + pill(x[2], x[3] === 'red' ? 'p-red' : x[3] === 'amber' ? 'p-amber' : 'p-gray') + '</div>'; }).join('') + '</div>' +
        '<div class="b small" style="margin:12px 0 6px">Boshqa jinoyat ishlaridagi ishtiroki</div>' + (p.cases.length ? table([{ t: 'Ish' }, { t: 'Roli' }, { t: 'Turi' }, { t: 'Holati' }], p.cases.map(function (x) { return '<tr><td class="mono">' + x[0] + '</td><td>' + pill(x[1], x[1] === 'Guvoh' ? 'p-blue' : 'p-amber', true) + '</td><td>' + esc(x[2]) + '</td><td class="small muted">' + esc(x[3]) + '</td></tr>'; })) : '<div class="small muted">Boshqa ishlarda qayd etilmagan.</div>') }) +
      card({ id: 'p-case', ic: 'target', title: "Shu ishga bog'liqlik", sub: 'moslik balli tarkibi', body: '<div class="hbars">' + comp.map(function (x) { return '<div class="hbar"><span class="nm">' + esc(x[0]) + '</span>' + bar(x[1], 40, x[1] ? '#2F6BF0' : '#CBD5E1') + '<span class="v">+' + x[1] + '<small>' + esc(x[2]) + '</small></span></div>'; }).join('') + '</div>' +
        '<div class="note warn" style="margin-top:12px">' + icon('info', 16) + '<div>' + esc(s.note) + '. Moslik balli ehtimoliy ko\'rsatkich — dalil emas.</div></div>' }) +
      card({ id: 'p-notes', ic: 'clip', title: 'Xodim yozuvlari va so\'rovlar', body: '<div class="b small" style="margin-bottom:6px">Yuborilgan so\'rovlar</div><div class="list">' + p.requests.map(function (r) { return '<div class="li" style="padding:8px 0"><div class="a-ic blue">' + icon('send', 14) + '</div><div class="grow"><b>' + esc(r[0]) + '</b><small>' + esc(r[1]) + '</small></div>' + pill(r[2], /olindi/.test(r[2]) ? 'p-green' : 'p-amber') + '</div>'; }).join('') + '</div>' +
        '<div class="b small" style="margin:12px 0 6px">Izohlar</div><div class="list">' + notes.map(function (n) { return '<div class="li" style="padding:8px 0;align-items:flex-start">' + avatar(n[1], 28) + '<div class="grow"><b>' + esc(n[1]) + ' <span class="muted small" style="font-weight:500">· ' + n[0] + '</span></b><small style="color:var(--text-2)">' + esc(n[2]) + '</small></div></div>'; }).join('') + '</div>' +
        '<div class="row" style="margin-top:10px;flex-wrap:nowrap"><input class="inp" id="noteTxt" placeholder="Yangi izoh yozing..."><button class="btn btn-soft" data-act="noteAdd" data-id="' + s.id + '">' + icon('plus', 15) + '</button></div>' }) +
      '</div>' +
      card({ id: 'p-med', ic: 'lock', title: "Cheklangan ma'lumotlar", sub: "SSV: psixodispanser, OITS", body: '<div class="row" style="gap:14px;flex-wrap:nowrap"><div class="a-ic red" style="width:44px;height:44px">' + icon('lock', 20) + '</div><div class="grow"><b>Tibbiy ma\'lumotlar profilga avtomatik chiqarilmaydi</b><div class="small muted">Ular faqat alohida huquqiy asos va rahbar ruxsati bilan, mazkur ish doirasida ko\'riladi. So\'rov va javob audit jurnaliga yoziladi.</div></div><button class="btn btn-sm" data-act="medReq" data-id="' + s.id + '">Ruxsat so\'rash</button></div>' });
  },
  compare: function (c) {
    var ps = c.suspects.map(function (s) { return { s: s, p: profileOf(s, c), open: !!(S.profAccess || {})[s.id] }; });
    var mx = Math.max.apply(0, c.suspects.map(function (s) { return s.conf; }));
    var rows = [
      ['Shu ishga moslik', function (x) { return riskBar(x.s.conf); }],
      ['Yoshi', function (x) { return x.s.age + ' yosh'; }],
      ['Yuz mosligi', function (x) { return x.s.face ? '<b>' + x.s.face + '%</b>' : '<span class="muted">—</span>'; }],
      ['Hodisa vaqtida hududda', function (x) { return x.s.geo ? '<span class="yes">' + icon('check', 16) + '</span>' : '<span class="no">' + icon('x', 15) + '</span>'; }],
      ["Usul o'xshashligi", function (x) { return Math.round(x.s.mo * 100) + '%'; }],
      ['Guvoh tavsifiga moslik', function (x) { return x.s.wit ? Math.round(x.s.wit * 100) + '%' : '—'; }],
      ['Sudlanganlik', function (x) { var n = x.p.law.filter(function (l) { return l[1] === 'Sudlanganlik'; }).length; return n ? pill(n + ' marta', 'p-amber') : '<span class="muted">yo\'q</span>'; }],
      ['Profilaktik hisob', function (x) { return x.p.law.some(function (l) { return l[1] === 'Profilaktik hisob'; }) ? pill('ha', 'p-amber') : '<span class="muted">yo\'q</span>'; }],
      ['Shu ishdagi boshqa gumonlanuvchilar bilan aloqa', function (x) { var n = x.p.contacts.filter(function (k) { return k[1] === 'Shu ishdagi gumonlanuvchi'; }).length; return n ? pill(n + ' ta', 'p-red') : '<span class="muted">—</span>'; }],
      ['Transport vositasi', function (x) { var v = x.p.prop.filter(function (k) { return k[0] === 'Transport'; }); return v.length ? esc(v[0][1].split(' · ')[0]) : '<span class="muted">—</span>'; }],
      ["So'nggi qayd etilgan joy", function (x) { return x.open ? '<span class="small">' + esc(x.p.move[0][2]) + '<br><span class="muted">' + x.p.move[0][0] + '</span></span>' : '<span class="muted small">' + icon('lock', 12) + ' profil yopiq</span>'; }],
      ['Holat', function (x) { return revPill(x.s.status); }]
    ];
    return '<section class="card" id="sec-ccmp"><div class="card-h tint"><div class="ch-ic">' + icon('layers', 17) + '</div><h3>Gumonlanuvchilarni solishtirish<span class="sub">yonma-yon</span></h3></div><div class="tbl-wrap"><table class="tbl matrix"><thead><tr><th>Ko\'rsatkich</th>' + ps.map(function (x) { return '<th style="' + (x.s.conf === mx ? 'background:var(--pri-soft)' : '') + '"><div class="lbl" style="flex-direction:column;gap:6px;text-transform:none;letter-spacing:0">' + faceThumb(x.s, 64) + '<span style="color:var(--text)">' + esc(x.s.name) + '</span></div></th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td>' + ps.map(function (x) { return '<td' + (x.s.conf === mx ? ' style="background:var(--pri-soft)"' : '') + '>' + r[1](x) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '<tr><td></td>' + ps.map(function (x) { return '<td><button class="btn btn-sm ' + (x.open ? 'btn-soft' : 'btn-dark') + '" data-act="caseTab" data-t="' + x.s.id + '">' + icon(x.open ? 'eye' : 'lock', 13) + ' Profil</button></td>'; }).join('') + '</tr></tbody></table></div></section>' +
      '<div class="note">' + icon('info', 18) + '<div>Jadvalda faqat ish bilan bog\'liq ko\'rsatkichlar. To\'liq ma\'lumot har bir gumonlanuvchining profilida, asos ko\'rsatilgan holda ochiladi.</div></div>';
  },
  act: function (a, el) {
    if (a === 'caseTab') { var t = el.dataset.t; if (t === 'overview' || t === 'cmp' || openSuspectTab(t)) { S.caseTab = t; renderShell(); } return true; }
    if (a === 'noteAdd') { var v = document.getElementById('noteTxt').value.trim(); if (!v) return true; S.notes = S.notes || {}; var n = new Date(); (S.notes[el.dataset.id] = S.notes[el.dataset.id] || []).unshift([D.dstr(n) + ' ' + D.tstr(n), me().user, v]); addAudit("Profilga izoh qo'shdi", el.dataset.id); rerender(); return true; }
    if (a === 'medReq') { addAudit("Tibbiy ma'lumotga ruxsat so'radi", el.dataset.id); toast("So'rov rahbarga yuborildi. Ruxsat berilgunga qadar ma'lumot yopiq.", 'info'); return true; }
  },
  click: function (e) { if (e.target.closest('button,a,[data-act]')) return; var r = e.target.closest('[data-sus]'); if (r) { GA.suspectDrawer(r.dataset.sus); return true; } },
  change: function (el) { if (el.id === 'caseSel') { S.selCase = el.value; S.caseTab = 'overview'; renderShell(); } }
};

/* ==========================================================================
   ISH JILDI — "Jinoyat ishi" asosiy bloki (hero) va kengaytirilgan Umumiy yorliq
   ========================================================================== */
var ART_TXT = {
  '164': "Bosqinchilik — hayot yoki sog'liq uchun xavfli zo'rlik ishlatib yoki shunday zo'rlik bilan qo'rqitib, o'zganing mulkini egallash maqsadida hujum qilish",
  '166': "Talonchilik — o'zganing mulkini ochiqdan-ochiq talon-toroj qilish",
  '168': "Firibgarlik — aldash yoki ishonchni suiiste'mol qilish yo'li bilan o'zganing mulkini yoki mulkiy huquqini qo'lga kiritish",
  '169': "O'g'rilik — o'zganing mulkini yashirin ravishda talon-toroj qilish"
};
var CASE_TPL = {
  '166': { modus: "Kechki vaqtda bekat yaqinida yakka yurgan fuqaroga orqadan yaqinlashib, qo'lidagi mulkni tortib olib piyoda qochish", signs: "Erkak, 20–25 yosh, bo'yi ~175 sm, qora kurtka, kapyushon, qora sport shim", tool: "Qurol ishlatilmagan, jismoniy zo'rlik yo'q",
    loss: [['Mobil telefon (iPhone 13, IMEI qayd etilgan)', 8200000], ['Ayollar sumkasi, ichida hujjatlar', 1400000]],
    vic: [['Karimova Dilnoza', '34 yosh · o\'qituvchi', 'Jabrlanuvchi']], wit: [['Yusupov Bekzod', 'Bekatda kutib turgan', 'Guvoh'], ['Abdullayeva Malika', "Do'kon sotuvchisi", 'Guvoh']],
    ev: [['Videoyozuv, kamera #TSH-0412', '"Xavfsiz shahar"', 'Olindi'], ['Videoyozuv, kamera #TSH-0398', '"Xavfsiz shahar"', 'Olindi'], ['Telefon qutisi (IMEI qayd etilgan)', 'Jabrlanuvchidan', 'Olindi'], ['Oyoq kiyimi izlari (foto)', 'Voqea joyi', 'Ekspertizada']],
    req: [['Mobil operator — IMEI va biling ma\'lumotlari', 'Ruxsatnoma №4471', 'Javob olindi'], ['"Xavfsiz shahar" — kameralar arxivi', "So'rov №TSH-118", 'Javob olindi'], ['Lombardlar — telefon sotuvi monitoringi', 'Xat №0912', 'Kutilmoqda']],
    tasks: [['Normatov Sh. ni aniqlash va tushuntirish olish', 'Bugun', 'Bajarilmoqda'], ["Jabrlanuvchiga fotojamlanma ko'rsatish", '06.12', 'Rejada'], ['IMEI bo\'yicha qurilma joylashuvini aniqlash', '07.12', 'Rejada']] },
  '169': { modus: "Tungi vaqtda turar-joy hovlisidagi to'xtash joyidan signalizatsiyani o'chirib, avtomashinani olib ketish", signs: "Kamerada 2 shaxs, yuzlari aniq emas; kulrang Nexia hamrohlik qilgan", tool: "Signalizatsiya bloklagich (taxminan)",
    loss: [['Chevrolet Cobalt, 2021-y., oq rang, DRN 01 A 777 BA', 142000000]],
    vic: [['Hamidov Sardor', '41 yosh · tadbirkor', 'Jabrlanuvchi']], wit: [['Qo\'riqchi Ergashev T.', 'Turar-joy qo\'riqchisi', 'Guvoh']],
    ev: [['Videoyozuv, kamera #TSH-0817 (DRN)', '"Xavfsiz shahar"', 'Olindi'], ["Hovli kamerasi yozuvi", 'Uy-joy shirkati', 'Olindi'], ['Barmoq izlari (eshik dastasi)', 'Voqea joyi', 'Ekspertizada']],
    req: [['DYHXX — DRN qidiruvga qo\'yish', 'Orientirovka №2207', 'Faol'], ["Chegara postlari — avtomashina harakati", "So'rov №CH-311", 'Kutilmoqda'], ['Avtoehtiyot qismlar bozori monitoringi', 'Topshiriq №55', 'Bajarilmoqda']],
    tasks: [["UJG-031 a'zolari bilan aloqalarni tekshirish", 'Bugun', 'Bajarilmoqda'], ["Halqa yo'li kameralarini ko'rib chiqish", '06.12', 'Rejada'], ['Boboyev F. alibisini tekshirish', '06.12', 'Rejada']] },
  '168': { modus: "Bank xodimi nomidan qo'ng'iroq qilib, \"kartani himoyalash\" bahonasida SMS-kodni olish va mablag'ni boshqa kartaga o'tkazish", signs: "Qo'ng'iroq +998 9x xxx 47 12 raqamidan; ovoz — erkak, 20–30 yosh", tool: "Ijtimoiy muhandislik, 3 ta \"dropper\" karta",
    loss: [["Bank kartasidan o'tkazma (asosiy murojaat)", 18400000], ["O'xshash 2 ta murojaat bo'yicha", 22800000]],
    vic: [['Nazarova Gulnora', '58 yosh · nafaqada', 'Jabrlanuvchi'], ['Rasulov Anvar', '45 yosh · haydovchi', 'Jabrlanuvchi'], ['Mirzayeva Zarina', '37 yosh · shifokor', 'Jabrlanuvchi']], wit: [],
    ev: [["Bank ko'chirmasi (o'tkazmalar zanjiri)", 'Tijorat banki', 'Olindi'], ["Qo'ng'iroqlar ro'yxati", 'Mobil operator', 'Olindi'], ['Bankomat kamerasi yozuvi', 'Tijorat banki', 'Olindi']],
    req: [["Bank — qabul qiluvchi kartalar egalari", 'Ruxsatnoma №4502', 'Javob olindi'], ['Mobil operator — qo\'ng\'iroq qilgan raqam', 'Ruxsatnoma №4503', 'Javob olindi'], ['Kiberxavfsizlik markazi — IP manzillar', "So'rov №KX-77", 'Kutilmoqda']],
    tasks: [["Hisob raqamlarni xatlash to'g'risida taqdimnoma", 'Bugun', 'Bajarilmoqda'], ["UJG-014 call-markaz bilan bog'liqlikni hujjatlash", '07.12', 'Rejada'], ['Jabrlanuvchilarni qo\'shimcha so\'roq qilish', '08.12', 'Rejada']] },
  '164': { modus: "Kechki vaqtda do'konga ikki kishi niqob bilan kirib, sotuvchiga pichoq bilan tahdid qilib kassadagi pulni olish va mototsiklda qochish", signs: "2 erkak, 25–35 yosh, qora niqob; biri ~185 sm, oq krossovka", tool: "Pichoq (tahdid), mototsikl",
    loss: [["Kassadagi naqd pul", 23700000], ['Sotuvchining mobil telefoni', 2100000]],
    vic: [["Qodirova Mohira", '29 yosh · sotuvchi', 'Jabrlanuvchi'], ['"Baraka Savdo" MChJ', "do'kon egasi", 'Jabrlanuvchi (yuridik)']], wit: [['Tursunov Ilhom', 'Xaridor', 'Guvoh'], ['Ahmedova Sevinch', "Qo'shni do'kon sotuvchisi", 'Guvoh'], ['Ismoilov Jasur', "Yo'lovchi", 'Guvoh']],
    ev: [['Videoyozuv, kamera #FAR-0231', '"Xavfsiz shahar"', 'Olindi'], ["Do'kon ichki kamerasi", "Do'kon egasi", 'Olindi'], ['Mototsikl izlari (foto)', 'Voqea joyi', 'Ekspertizada'], ['Kassa cheki va inventarizatsiya dalolatnomasi', "Do'kon egasi", 'Olindi']],
    req: [["Yo'l harakati kameralari — mototsikl yo'nalishi", "So'rov №FAR-52", 'Javob olindi'], ['Mobil operator — hududdagi qurilmalar', 'Ruxsatnoma №4488', 'Kutilmoqda']],
    tasks: [['Valiyev M. va Zokirov A. ni ushlash rejasi', 'Bugun', 'Bajarilmoqda'], ['Pichoq bo\'yicha qidiruv (yashash joyida tintuv)', '06.12', 'Rejada'], ['Guvohlarga tanib olish uchun ko\'rsatish', '07.12', 'Rejada']] }
};
function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm"; }
function caseExtra(c) {
  var code = (c.art.match(/^(\d+)/) || [])[1], T = c.gen ? caseGenTpl(c) : CASE_TPL[code] || caseGenTpl(c), h = hashCode(c.id), O = D.OFFICERS;
  var m = /(\d+)\.(\d+)\.(\d+) (\d+):(\d+)/.exec(c.time), when = m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]) : D.NOW;
  var reg = new Date(when.getTime() + (6 + h % 20) * 60000), inv = c.status === 'Tergovga uzatildi';
  var days = inv ? 60 : 10, end = new Date(reg.getTime() + days * 864e5), left = Math.max(0, Math.ceil((end - D.NOW) / 864e5));
  var p2 = function (n) { return String(n).padStart(2, '0'); }, dt = function (d) { return p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  return { T: T, artTxt: ART_TXT[code] || (c.type + ' — JK ' + c.art + ' bo\'yicha jinoyat'), reg: dt(reg), end: dt(end).slice(0, 10), days: days, left: left, inv: inv, kush: 'JXK №' + (1200 + h % 700),
    officer: c.officer || O[h % O.length], investigator: O[(h + 3) % O.length], prosecutor: ['A. Qodirov', 'M. Rasulova', 'S. Ergashev', 'D. Yo\'ldoshev'][h % 4] + ', tuman prokurori yordamchisi',
    loss: T.loss.reduce(function (a, x) { return a + x[1]; }, 0), steps: [dt(reg), inv ? dt(new Date(reg.getTime() + 2 * 864e5)) : '', '', ''] };
}
P['case'].hero = function (c, tab, tabs) {
  var X = caseExtra(c), si = CASE_STEPS.indexOf(c.status), top = c.suspects[0], urg = c.gen ? c.priv === 'Maxfiy' : !!top && lvl(top.conf) === 'high';
  var pct = Math.round((X.days - X.left) / X.days * 100), rc = X.left <= 2 ? 'var(--red,#E5484D)' : X.left <= 5 ? 'var(--amber,#E0A21B)' : 'var(--green,#16A36A)';
  var flow = '<div class="cf-flow"><div class="cf-fl-h"><span>Ish bosqichi</span><b data-notr>' + (si + 1) + ' / ' + CASE_STEPS.length + '</b></div><div class="cf-segs">' +
    CASE_STEPS.map(function (x, i) { var st = i < si ? 'done' : i === si ? 'cur' : ''; return '<div class="cf-seg ' + st + '" data-tip="' + esc(x + (i === 0 ? ' · ' + X.steps[0] : i === si ? ' · hozirgi bosqich' : i < si ? ' · ' + (X.steps[i] || 'bajarildi') : '')) + '"><i></i></div>'; }).join('') + '</div><div class="cf-fl-now"><b>' + esc(c.status) + '</b>' + (CASE_STEPS[si + 1] ? '<span><i>→</i>' + esc(CASE_STEPS[si + 1]) + '</span>' : '') + '</div></div>';
  var dl = '<div class="cf-dl" style="--c:' + rc + '"><div class="ring" style="--v:' + pct + ';--c:' + rc + ';width:58px;height:58px"><div style="width:47px;height:47px"><b>' + X.left + '</b><small>kun</small></div></div><div><b>' + (X.left <= 2 ? 'Muddat tugamoqda' : X.left <= 5 ? 'Muddat yaqin' : 'Muddat yetarli') + '</b><span>' + (X.inv ? 'Tergov' : 'Aniqlov') + ' muddati ' + X.days + ' sutka</span><small>tugashi ' + X.end + '</small></div></div>';
  var head = '<div class="cf-head"><div class="cf-ic">' + icon('folder', 24) + '</div><div class="cf-main">' +
    '<div class="cf-tags"><span class="mono b cf-id">' + c.id + '</span>' + pill(c.status, STATUS_TONE[c.status]) + '<span class="pill p-gray nd">JK ' + esc(c.art) + '</span>' + (urg ? pill(c.gen ? 'Maxfiy' : 'Ustuvor', 'p-red') : '') + (c.gen && c.priv !== 'Maxfiy' ? pill(c.priv, c.priv === 'Ochiq' ? 'p-green' : 'p-amber') : '') + '</div>' +
    '<h2 class="cf-t">' + esc(c.type) + '</h2><div class="cf-art" title="' + esc(X.artTxt) + '">' + esc(X.artTxt) + '</div>' +
    '<div class="cf-meta"><span>' + icon('pin', 13) + esc(D.RG[c.region].short + ', ' + c.district + ' · ' + c.place) + '</span><span>' + icon('clock', 13) + '<b>' + c.time + '</b></span><span>' + icon('user', 13) + esc(X.officer) + '</span><span>' + icon('hash', 13) + esc(X.kush) + '</span></div></div>' + flow + dl + '</div>';
  var strip = '';
  if (tab === 'overview') {
    var src = [['face', c.cams, 'kamera', 'cev'], ['eye', c.wit, 'guvoh', 'cvic'], ['inbox', c.appeals, 'murojaat', 'cvic'], ['users', c.suspects.length, 'gumonlanuvchi', 'csus'], ['layers', X.T.ev.length, 'ashyoviy dalil', 'cev'], ['send', X.T.req.length, "so'rov", 'cev']];
    strip = '<div class="cf-strip">' + src.map(function (x) { return '<button class="cf-src" data-anchor="' + x[3] + '"><i>' + icon(x[0], 15) + '</i><b>' + x[1] + '</b><span>' + x[2] + '</span></button>'; }).join('') + '</div>';
  }
  var bar = '<div class="cf-tabs"><div class="cf-mini">' + icon('folder', 15) + '<b class="mono">' + c.id + '</b><span>' + esc(c.type) + '</span></div>' + tabs + '</div>';
  return '<section class="card cfold' + (tab === 'overview' ? '' : ' slim') + '" id="sec-cinfo">' + head + strip + '</section>' + bar;
};
P['case'].overview = function (c) {
  var X = caseExtra(c), T = X.T, tone = function (s) { return /olindi|bajarildi/i.test(s) ? 'p-green' : /faol|bajarilmoqda/i.test(s) ? 'p-blue' : 'p-amber'; };
  var people = T.vic.concat(T.wit);
  var map = c.x != null && !c.path ? cityMap({ scene: [c.x, c.y], sceneTip: c.place, routes: [] }) : c.gen ? '<div class="note">' + icon('info', 18) + '<div>Hodisa joyi koordinatalari kiritilmagan. Geolokatsiya Dastlabki ma&#39;lumot shaklida GPS orqali qo&#39;shiladi.</div></div>' : c.path ? cityMap({ scene: [c.x, c.y], sceneTip: c.place, routes: [{ pts: c.path, color: '#2F6BF0', tip: "Taxminiy harakat yo'nalishi" }] }) :
    '<div class="chtrace">' + [['Jabrlanuvchiga qo\'ng\'iroq', 'phone', 'Mobil operator'], ["Kartadan o'tkazma", 'send', 'Bank'], ['"Dropper" kartalar (3)', 'layers', 'Bank'], ['Bankomatdan naqd yechish', 'face', 'Bankomat kamerasi']].map(function (x, i) { return '<div class="chtr"><i>' + icon(x[1], 15) + '</i><div><b>' + x[0] + '</b><small>' + x[2] + '</small></div></div>' + (i < 3 ? '<span class="chtr-a">' + icon('chevD', 14) + '</span>' : ''); }).join('') + '</div>';
  var facts = [["Ro'yxatga olingan", X.reg, 'calendar'], ['Zarar miqdori', X.loss ? '<b class="cf-loss">' + money(X.loss) + '</b>' : '<span class="muted">aniqlanmoqda</span>', 'alert'], ['Tezkor xodim', esc(X.officer), 'user'], ['Tergovchi / surishtiruvchi', esc(X.investigator), 'file'], ['Nazorat (prokuratura)', esc(X.prosecutor), 'scale']];
  var minis = [['Usul', T.modus, 'route'], ['Shaxs alomatlari', T.signs, 'face'], ['Qurol / vosita', T.tool, 'target']];
  var sumCard = card({ id: 'cfab', ic: 'book', title: 'Ish mazmuni', sub: "fabula, mas'ullar va hodisa joyi", flush: 1, body: '<div class="cf-body">' +
    '<div class="cf-col"><p class="chero-fab">' + esc(c.desc) + '</p><div class="cf-minis">' + minis.map(function (m) { return '<div class="cf-mn"><i>' + icon(m[2], 13) + '</i><div><span>' + m[0] + '</span><p>' + esc(m[1]) + '</p></div></div>'; }).join('') + '</div></div>' +
    '<div class="cf-col"><div class="cf-facts">' + facts.map(function (f) { return '<div class="cf-fact"><i>' + icon(f[2], 13) + '</i><div><span>' + f[0] + '</span><b>' + f[1] + '</b></div></div>'; }).join('') + '</div></div>' +
    '<div class="cf-col cf-map"><div class="cf-map-h">' + icon(c.path || c.gen || c.x != null ? 'route' : 'zap', 14) + (c.path || c.gen || c.x != null ? ' Hodisa joyi va yo\'nalish' : ' Raqamli izlar zanjiri') + '</div>' + map + '</div></div>' });
  var susCard = !c.suspects.length ? card({ id: 'csus', ic: 'users', title: 'Gumonlanuvchilar reytingi', sub: 'SI tahlili', body: '<div class="note">' + icon('sparkles', 18) + '<div>Gumonlanuvchilar reytingi hali shakllantirilmagan: kamera yozuvlari, guvoh ko&#39;rsatmalari va Aniqlov ma&#39;lumotlari to&#39;plangach SI nomzodlarni taklif qiladi. <a class="b" data-act="inqOpen" data-id="' + c.id + '" style="cursor:pointer">Aniqlov ma&#39;lumotlarini kiritish →</a></div></div>' }) :
    card({ id: 'csus', ic: 'users', title: 'Gumonlanuvchilar reytingi', sub: 'SI tomonidan shakllantirilgan · profil asos bilan ochiladi', flush: 1, foot: icon('info', 14) + '<span>SI reytingi <b>ehtimoliy</b> (confidence score). Gumonlanuvchiga nisbatan har qanday chora faqat mas&#39;ul xodim qarori va qonunda belgilangan tartibda ko&#39;riladi.</span>', body: table([{ t: '#' }, { t: 'Shaxs' }, { t: 'Moslik', w: '16%' }, { t: 'Dalillar' }, { t: 'Holat' }, { t: 'Amal' }],
      c.suspects.map(function (s, i) { var open = (S.profAccess || {})[s.id]; return '<tr class="click" data-sus="' + s.id + '"><td class="b muted">' + (i + 1) + '</td><td><div class="lbl">' + faceThumb(s, 40) + '<div>' + esc(s.name) + '<span class="sub2">' + s.age + ' yosh · ' + esc(s.note) + '</span></div></div></td><td>' + riskBar(s.conf) + '</td><td>' + susEv(s) + '</td><td>' + revPill(s.status) + '</td><td><div class="row" style="flex-wrap:nowrap;gap:6px"><button class="btn btn-sm ' + (open ? 'btn-soft' : 'btn-dark') + '" data-act="caseTab" data-t="' + s.id + '">' + icon(open ? 'eye' : 'lock', 13) + (open ? ' Profil' : ' Asos bilan') + '</button>' + reviewBtns('suspect', s.id, s.status) + '</div></td></tr>'; })) });
  return sumCard + susCard + '<div class="g g-11" id="sec-cvic">' +
    card({ ic: 'user', title: 'Jabrlanuvchi va zarar', sub: T.vic.length + ' nafar · jami ' + (X.loss ? money(X.loss) : 'aniqlanmoqda'), right: SRC_TAG('Ariza / 102') + SRC_TAG('Baholash'), body:
      '<div class="stack" style="gap:8px">' + T.vic.map(function (v) { return '<div class="chperson">' + avatar(v[0], 36) + '<div class="grow"><b>' + esc(v[0]) + '</b><small>' + esc(v[1]) + '</small></div>' + pill(v[2], 'p-orange') + '</div>'; }).join('') + '</div>' +
      (T.loss.length ? '<div class="chloss">' : '<div class="chloss" style="display:none">') + T.loss.map(function (l) { return '<div><span>' + esc(l[0]) + '</span><b>' + money(l[1]) + '</b></div>'; }).join('') + '<div class="tot"><span>Jami zarar</span><b>' + money(X.loss) + '</b></div></div>' }) +
    card({ ic: 'users', title: "Ko'rsatma beruvchilar", sub: people.length + ' nafar', right: SRC_TAG("So'roq bayonnomalari"), flush: 1, body: people.length ? table([{ t: 'F.I.Sh.' }, { t: 'Izoh' }, { t: 'Maqomi' }], people.map(function (p) { return '<tr><td><div class="lbl">' + avatar(p[0], 28) + esc(p[0]) + '</div></td><td class="muted small">' + esc(p[1]) + '</td><td>' + pill(p[2], /Guvoh/.test(p[2]) ? 'p-blue' : 'p-orange') + '</td></tr>'; })) : '<div class="card-b muted">Guvohlar yo\'q — masofaviy jinoyat.</div>' }) +
    '</div><div class="g g-11" id="sec-cev">' +
    card({ ic: 'layers', title: 'Ashyoviy dalillar', sub: T.ev.length + ' ta', flush: 1, body: table([{ t: 'Dalil' }, { t: 'Manba' }, { t: 'Holat' }], T.ev.map(function (e) { return '<tr><td><b>' + esc(e[0]) + '</b></td><td class="muted">' + esc(e[1]) + '</td><td>' + pill(e[2], tone(e[2])) + '</td></tr>'; })) }) +
    card({ ic: 'send', title: "So'rovlar va ruxsatnomalar", sub: T.req.length + ' ta · audit jurnalida', flush: 1, body: table([{ t: "So'rov" }, { t: 'Asos' }, { t: 'Holat' }], T.req.map(function (e) { return '<tr><td><b>' + esc(e[0]) + '</b></td><td class="muted mono small">' + esc(e[1]) + '</td><td>' + pill(e[2], tone(e[2])) + '</td></tr>'; })) }) +
    '</div><div class="g g-11" id="sec-cchr">' +
    card({ ic: 'clock', title: 'Ish xronologiyasi', sub: c.chrono.length + ' ta qayd', body: '<div class="timeline">' + c.chrono.map(function (t) { return '<div class="tl"><time>' + t[0] + '</time><span class="dot"></span><p>' + esc(t[1]) + '</p></div>'; }).join('') + '</div>' }) +
    card({ ic: 'check', title: 'Keyingi topshiriqlar', sub: "mas'ul: " + X.officer, body: '<div class="stack" style="gap:8px">' + T.tasks.map(function (t, i) { return '<div class="chtask"><i>' + (i + 1) + '</i><div class="grow"><b>' + esc(t[0]) + '</b><small>' + icon('calendar', 12) + ' muddat: ' + esc(t[1]) + '</small></div>' + pill(t[2], tone(t[2])) + '</div>'; }).join('') + '</div>' }) +
    '</div>';
};
/* Yorliqlar paneli yopishganda (sticky) ish raqamini ko'rsatish */
window.addEventListener('scroll', function () { var t = document.querySelector('.cf-tabs'); if (t) t.classList.toggle('stuck', t.getBoundingClientRect().top <= 90); }, { passive: true });
function caseGenTpl(c) {
  return { modus: "Aniqlanmoqda — voqea joyi ko'zdan kechirilmoqda, ma'lumotlar to'planmoqda", signs: "Guvoh ko'rsatmalari va kamera yozuvlari asosida aniqlanadi", tool: "Ma'lumot yo'q",
    loss: [], vic: [['Jabrlanuvchi', "shaxsi ariza bo'yicha aniqlangan", 'Jabrlanuvchi']], wit: [],
    ev: [["Voqea joyini ko'zdan kechirish bayonnomasi", 'Tezkor guruh', 'Rasmiylashtirilmoqda'], ['Fotosuratlar (voqea joyi)', 'Tezkor guruh', 'Olindi']],
    req: [['"Xavfsiz shahar" — hudud kameralari arxivi', "So'rov yuborildi", 'Kutilmoqda']],
    tasks: [['Jabrlanuvchi va guvohlardan tushuntirish olish', 'Bugun', 'Bajarilmoqda'], ["Hudud kameralarini ko'rib chiqish", 'Ertaga', 'Rejada'], ["Aniqlov ma'lumotlarini tizimga kiritish", 'Ertaga', 'Rejada']] };
}
GA.inqOpen = function (el) { S.inqCase = el.dataset.id; go('inquiry'); };
