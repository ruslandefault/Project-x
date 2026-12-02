/* ==========================================================================
   Vulqon — DEMO ma'lumotlar.
   Barcha shaxslar, hodisalar va raqamlar TO'QIMA (fiktiv) bo'lib, faqat
   prototipni namoyish qilish uchun deterministik generator orqali yaratilgan.
   ========================================================================== */
window.D = (function () {
  'use strict';
  var seed = 20261201;
  function R() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); };
  var rf = function (a, b, d) { return +(a + R() * (b - a)).toFixed(d == null ? 1 : d); };
  var pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var gauss = function () { var u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  function wpick(items, wkey) { var tot = items.reduce(function (a, x) { return a + x[wkey]; }, 0), r = R() * tot; for (var i = 0; i < items.length; i++) { r -= items[i][wkey]; if (r <= 0) return items[i]; } return items[items.length - 1]; }

  var NOW = new Date(2026, 11, 1, 10, 40);
  var dstr = function (d) { return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); };
  var tstr = function (d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var ago = function (min) { return new Date(NOW.getTime() - min * 60000); };
  var MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

  /* ---------------- Hududlar ---------------- */
  // c, r — plitkali xarita (tile map) dagi joylashuv, g'arbdan sharqqa
  var REGIONS = [
    { id: 'QQR', name: "Qoraqalpog'iston Respublikasi", short: "Qoraqalpog'iston", pop: 2.0, c: 1, r: 1, d: ['Nukus', "Xo'jayli", 'Beruniy', "To'rtko'l", "Qo'ng'irot"] },
    { id: 'XOR', name: 'Xorazm viloyati', short: 'Xorazm', pop: 1.95, c: 1, r: 2, d: ['Urganch', 'Xiva', 'Xonqa', 'Hazorasp', 'Gurlan'] },
    { id: 'NAV', name: 'Navoiy viloyati', short: 'Navoiy', pop: 1.05, c: 2, r: 1, d: ['Navoiy sh.', 'Zarafshon', 'Karmana', 'Nurota', 'Uchquduq'] },
    { id: 'BUX', name: 'Buxoro viloyati', short: 'Buxoro', pop: 2.0, c: 2, r: 2, d: ['Buxoro sh.', 'Kogon', "G'ijduvon", 'Vobkent', "Qorako'l"] },
    { id: 'SAM', name: 'Samarqand viloyati', short: 'Samarqand', pop: 4.2, c: 3, r: 2, d: ['Samarqand sh.', "Kattaqo'rg'on", 'Urgut', 'Payariq', "Pastdarg'om"] },
    { id: 'QAS', name: 'Qashqadaryo viloyati', short: 'Qashqadaryo', pop: 3.55, c: 3, r: 3, d: ['Qarshi', 'Shahrisabz', 'Kitob', "G'uzor", 'Koson'] },
    { id: 'SUR', name: 'Surxondaryo viloyati', short: 'Surxondaryo', pop: 2.9, c: 4, r: 3, d: ['Termiz', 'Denov', 'Sherobod', "Sho'rchi", 'Boysun'] },
    { id: 'JIZ', name: 'Jizzax viloyati', short: 'Jizzax', pop: 1.5, c: 4, r: 2, d: ['Jizzax sh.', 'Zomin', "G'allaorol", "Do'stlik", 'Paxtakor'] },
    { id: 'SIR', name: 'Sirdaryo viloyati', short: 'Sirdaryo', pop: 0.9, c: 5, r: 2, d: ['Guliston', 'Yangiyer', 'Shirin', 'Sirdaryo t.', 'Boyovut'] },
    { id: 'TSV', name: 'Toshkent viloyati', short: 'Toshkent v.', pop: 3.0, c: 5, r: 1, d: ['Chirchiq', 'Olmaliq', 'Angren', 'Bekobod', 'Zangiota', 'Qibray'] },
    { id: 'TSH', name: 'Toshkent shahri', short: 'Toshkent sh.', pop: 3.05, c: 6, r: 1, d: ['Chilonzor', 'Yunusobod', "Mirzo Ulug'bek", 'Yakkasaroy', 'Shayxontohur', 'Olmazor', 'Sergeli', 'Uchtepa', 'Yashnobod', 'Mirobod', 'Bektemir', 'Yangihayot'] },
    { id: 'NAM', name: 'Namangan viloyati', short: 'Namangan', pop: 3.0, c: 7, r: 1, d: ['Namangan sh.', 'Chust', 'Pop', 'Kosonsoy', "Uchqo'rg'on"] },
    { id: 'FAR', name: "Farg'ona viloyati", short: "Farg'ona", pop: 4.0, c: 7, r: 2, d: ["Farg'ona sh.", "Qo'qon", "Marg'ilon", 'Quva', 'Rishton'] },
    { id: 'AND', name: 'Andijon viloyati', short: 'Andijon', pop: 3.4, c: 8, r: 2, d: ['Andijon sh.', 'Asaka', 'Xonobod', 'Shahrixon', "Qo'rg'ontepa"] }
  ];
  var RG = {}; REGIONS.forEach(function (r) { RG[r.id] = r; });

  /* ---------------- Jinoyat turlari (JK moddalari) ---------------- */
  var TYPES = [
    { id: 'theft', name: "O'g'rilik", art: '169-m.', w: 30, color: '#2F6BF0' },
    { id: 'fraud', name: 'Firibgarlik', art: '168-m.', w: 21, color: '#8B5CF6' },
    { id: 'cyber', name: 'Kiberjinoyat', art: '278¹–278⁷-m.', w: 10, color: '#14A39A' },
    { id: 'drugs', name: 'Giyohvandlik vositalari', art: '273-m.', w: 9, color: '#E8467C' },
    { id: 'hool', name: 'Bezorilik', art: '277-m.', w: 8, color: '#E0A21B' },
    { id: 'injury', name: 'Badanga shikast yetkazish', art: '104–109-m.', w: 7, color: '#F97316' },
    { id: 'robbery', name: 'Talonchilik', art: '166-m.', w: 6, color: '#E5484D' },
    { id: 'bribe', name: "Poraxo'rlik", art: '210-m.', w: 3, color: '#64748B' },
    { id: 'assault', name: 'Bosqinchilik', art: '164-m.', w: 2, color: '#B91C1C' },
    { id: 'traffic', name: 'Harakat xavfsizligi (og\'ir oqibat)', art: '266-m.', w: 2, color: '#0EA5E9' },
    { id: 'murder', name: "Qasddan odam o'ldirish", art: '97-m.', w: 1, color: '#7F1D1D' }
  ];
  var TY = {}; TYPES.forEach(function (t) { TY[t.id] = t; });

  /* ---------------- Hudud statistikasi ---------------- */
  var BASE_RATE = { TSH: 395, TSV: 268, AND: 241, FAR: 256, NAM: 219, SAM: 247, BUX: 232, NAV: 214, QAS: 208, SUR: 226, JIZ: 251, SIR: 279, XOR: 221, QQR: 238 };
  var MLABELS = ['Dek'].concat(MONTHS.slice(0, 11)); // Dek 2025 — Noy 2026
  REGIONS.forEach(function (r) {
    r.rate = BASE_RATE[r.id] + ri(-6, 6);              // 100 ming aholiga, yillik
    r.ytd = Math.round(r.pop * 10 * r.rate * 11 / 12);   // yil boshidan
    r.yoy = rf(-11, 7);                                  // o'tgan yilga nisbatan, %
    r.clear = rf(66, 87);                                // ochilish darajasi, %
    r.grave = rf(9, 19);                                 // og'ir jinoyatlar ulushi, %
    r.recid = rf(14, 31);                                // retsidiv, %
    r.prof = Math.round(r.pop * 1000 * rf(1.1, 2.4));    // profilaktik hisobdagilar
    r.active = Math.round(r.ytd * rf(0.03, 0.05, 3));       // faol qidiruv ishlari
    var m = r.ytd / 11;
    r.monthly = MLABELS.map(function (_, i) { var season = 1 + 0.11 * Math.sin((i + 3) / 12 * 2 * Math.PI); return Math.round(m * season * rf(0.93, 1.07, 3)); });
    var dd = m / 30;
    r.daily = []; for (var i = 0; i < 30; i++) { var wd = (NOW.getDay() - (29 - i) + 70) % 7; r.daily.push(Math.round(dd * (wd === 6 || wd === 0 ? 1.12 : 0.97) * rf(0.8, 1.2, 3))); }
    r.unemp = rf(5.2, 10.8);
    r.youth = rf(22, 31);
  });
  // Komposit xavf indeksi (0–100): darajasi, og'irligi, retsidiv, dinamika
  (function () {
    function norm(key) { var vs = REGIONS.map(function (r) { return r[key]; }), mn = Math.min.apply(0, vs), mx = Math.max.apply(0, vs); return function (v) { return (v - mn) / (mx - mn || 1); }; }
    var nR = norm('rate'), nG = norm('grave'), nC = norm('recid'), nY = norm('yoy');
    REGIONS.forEach(function (r) {
      r.parts = { rate: Math.round(nR(r.rate) * 100), grave: Math.round(nG(r.grave) * 100), recid: Math.round(nC(r.recid) * 100), yoy: Math.round(nY(r.yoy) * 100), suspects: ri(20, 85) };
      r.riskRaw = 0.36 * nR(r.rate) + 0.2 * nG(r.grave) + 0.22 * nC(r.recid) + 0.12 * nY(r.yoy) + 0.1 * r.parts.suspects / 100;
    });
    var raws = REGIONS.map(function (r) { return r.riskRaw; }), mnR = Math.min.apply(0, raws), mxR = Math.max.apply(0, raws);
    REGIONS.forEach(function (r) {
      r.risk = Math.round(24 + 62 * (r.riskRaw - mnR) / (mxR - mnR));
      r.riskTrend = []; var v = r.risk + ri(-8, 8); for (var i = 0; i < 12; i++) { v = clamp(v + gauss() * 2.6, 10, 98); r.riskTrend.push(Math.round(v)); } r.riskTrend[11] = r.risk;
      r.forecast = [r.risk, clamp(r.risk + ri(-4, 6), 5, 99), clamp(r.risk + ri(-5, 8), 5, 99)];
      r.priority = r.risk >= 70 ? 'Shoshilinch' : r.risk >= 45 ? 'Diqqat' : 'Monitoring';
      r.ocgRisk = clamp(Math.round(r.risk * rf(0.6, 1.1)), 8, 95);
    });
  })();

  var totals = {
    ytd: REGIONS.reduce(function (a, r) { return a + r.ytd; }, 0),
    active: REGIONS.reduce(function (a, r) { return a + r.active; }, 0),
    prof: REGIONS.reduce(function (a, r) { return a + r.prof; }, 0),
    daily: [], dailyLY: [], dailyClr: []
  };
  for (var di = 0; di < 30; di++) {
    var sum = REGIONS.reduce(function (a, r) { return a + r.daily[di]; }, 0);
    totals.daily.push(sum); totals.dailyLY.push(Math.round(sum * rf(1.0, 1.12, 3))); totals.dailyClr.push(Math.round(sum * rf(0.72, 0.82, 3)));
  }
  totals.clear = +(REGIONS.reduce(function (a, r) { return a + r.clear * r.ytd; }, 0) / totals.ytd).toFixed(1);
  totals.byType = TYPES.map(function (t) { return { id: t.id, name: t.name, art: t.art, color: t.color, n: Math.round(totals.ytd * t.w / 99 * rf(0.94, 1.06, 3)) }; }).sort(function (a, b) { return b.n - a.n; });
  var DAYLABELS = []; for (var dl = 29; dl >= 0; dl--) { var dd2 = ago(dl * 1440); DAYLABELS.push(pad(dd2.getDate()) + '.' + pad(dd2.getMonth() + 1)); }

  /* ---------------- Ismlar (to'qima) ---------------- */
  var FN_M = ['Akmal', 'Bekzod', 'Dilshod', 'Eldor', 'Farrux', "G'ayrat", 'Jasur', 'Jahongir', 'Laziz', 'Mirjalol', 'Nodir', 'Otabek', 'Rustam', 'Sardor', 'Sherzod', 'Temur', "Ulug'bek", 'Xurshid', 'Shoxrux', 'Botir', 'Anvar', 'Javlon', 'Islom', 'Muzaffar', 'Sanjar', 'Doniyor'];
  var FN_F = ['Dilnoza', 'Gulnora', 'Madina', 'Nigora', 'Sevara', 'Zarina', 'Malika', 'Shahnoza'];
  var LN = ['Karimov', 'Rahimov', 'Yusupov', 'Toshmatov', 'Qodirov', 'Normatov', 'Hamidov', 'Mirzayev', 'Abdullayev', 'Ismoilov', 'Xolmatov', "Jo'rayev", 'Saidov', "Turg'unov", 'Usmonov', 'Valiyev', 'Zokirov', 'Boboyev', 'Sharipov', 'Ortiqov', 'Nurmatov', "Sobirov", 'Tojiyev', 'Aliyev'];
  function mkName(g) { var l = pick(LN); return g === 'F' ? l + 'a ' + pick(FN_F) : l + ' ' + pick(FN_M); }
  var OFFICERS = ['k-t D. Nurmatov', 'l-t S. Aliyev', 'k-t O. Tojiyev', 'm-r B. Sharipov', 'k-t A. Boboyev', 'l-t J. Nazarov', 'k-t U. Sobirov'];

  /* ---------------- So'nggi hodisalar ---------------- */
  var STATUSES = ['Ro\'yxatga olindi', 'Aniqlov', 'Tergovga uzatildi', 'Ochildi'];
  var PRIV = ['Ochiq', 'Faqat xizmat uchun', 'Maxfiy'];
  var TSH_D = { 'Olmazor': [215, 115], 'Yunusobod': [360, 78], "Mirzo Ulug'bek": [470, 130], 'Shayxontohur': [285, 170], 'Uchtepa': [115, 205], 'Chilonzor': [200, 255], 'Yakkasaroy': [330, 235], 'Mirobod': [395, 195], 'Yashnobod': [490, 235], 'Sergeli': [300, 330], 'Yangihayot': [175, 335], 'Bektemir': [545, 305] };
  var crimes = [];
  for (var ci = 0; ci < 64; ci++) {
    var reg = wpick(REGIONS, 'pop'), ty = wpick(TYPES, 'w'), mins = Math.round(Math.pow(R(), 1.25) * 2880);
    var st = mins < 140 ? STATUSES[0] : (R() < 0.33 ? 'Ochildi' : pick(STATUSES.slice(1, 3)));
    var dist = pick(reg.d), when = ago(mins);
    var c = { id: 'J-2026-' + (118790 - ci * 3 - ri(0, 2)), when: when, date: dstr(when), time: tstr(when), mins: mins, region: reg.id, district: dist, type: ty.id, status: st, officer: pick(OFFICERS), priv: R() < 0.62 ? PRIV[0] : R() < 0.7 ? PRIV[1] : PRIV[2] };
    if (reg.id === 'TSH' && TSH_D[dist]) { c.x = TSH_D[dist][0] + gauss() * 22; c.y = TSH_D[dist][1] + gauss() * 18; }
    crimes.push(c);
  }
  crimes.sort(function (a, b) { return a.mins - b.mins; });
  crimes.forEach(function (c, i) { c.id = 'J-2026-' + (118790 - i * 3); });

  /* ---------------- Toshkent sh. xaritasi: nuqtalar, o'choqlar ---------------- */
  var HOT = [
    { name: "Chilonzor-9 bekati atrofi", x: 192, y: 262, r: 46, n: 23, type: 'robbery', cover: 46 },
    { name: "Sergeli dehqon bozori", x: 305, y: 322, r: 52, n: 29, type: 'theft', cover: 38 },
    { name: "Shimoliy vokzal hududi", x: 352, y: 92, r: 36, n: 14, type: 'theft', cover: 71 },
    { name: "Chorsu – Eski shahar", x: 270, y: 160, r: 40, n: 18, type: 'theft', cover: 64 },
    { name: "Yashnobod, 'Qo'yliq' bozori", x: 500, y: 250, r: 34, n: 12, type: 'hool', cover: 55 },
    { name: "Uchtepa, Farhod bozori", x: 125, y: 200, r: 30, n: 10, type: 'drugs', cover: 49 }
  ];
  var cityPts = [];
  for (var pi = 0; pi < 150; pi++) {
    var useHot = R() < 0.55, h = pick(HOT), dn = pick(Object.keys(TSH_D)), base = useHot ? [h.x, h.y] : TSH_D[dn];
    var tyy = useHot && R() < 0.5 ? TY[h.type] : wpick(TYPES, 'w');
    cityPts.push({ x: clamp(base[0] + gauss() * (useHot ? 16 : 30), 14, 626), y: clamp(base[1] + gauss() * (useHot ? 14 : 24), 14, 386), type: tyy.id, color: tyy.color, hour: ri(0, 23), day: ri(0, 6) });
  }
  // Soat × hafta kuni matritsasi (Toshkent sh., 30 kun)
  var WDAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
  var heat = WDAYS.map(function (_, d) { return Array.from({ length: 24 }, function (_, h) { var e = Math.exp(-Math.pow((h - 20) / 3.2, 2)) * 22 + Math.exp(-Math.pow((h - 13) / 3, 2)) * 9 + 2; if (d >= 4) e *= 1.25; return Math.round(e * rf(0.75, 1.25, 2)); }); });

  var ANOMALIES = [
    { t: '08:12', where: 'Sergeli t.', title: "O'g'riliklar me'yordan 2.4× yuqori", desc: "So'nggi 72 soat: 19 ta (o'rtacha 8). Asosan bozor va bekatlarda cho'ntak o'g'riligi.", lvl: 'red', go: 'monitoring' },
    { t: '07:40', where: 'Chilonzor t.', title: 'Talonchilik: kechki soatlarda klaster', desc: '20:00–23:00 oralig\'ida 6 ta holat, 400 m radiusda. Patrul qamrovi 46%.', lvl: 'red', go: 'monitoring' },
    { t: '06:05', where: 'Yashnobod t.', title: 'Bezorilik holatlari o\'sishi', desc: '7 kunlik o\'sish +38%. Dam olish kunlari bilan bog\'liqlik yuqori.', lvl: 'amber', go: 'monitoring' },
    { t: 'Kecha', where: 'Uchtepa t.', title: "Giyohvandlik: yangi 'hot zone' shakllanmoqda", desc: "Farhod bozori atrofida 4 ta 'zakladka' nuqtasi aniqlandi.", lvl: 'amber', go: 'drugs' }
  ];

  /* ---------------- Shaxslar (to'qima) — xavf balli izohlanadigan omillar ---------------- */
  var FACT = [
    { k: 'Oldin sudlangan', v: function () { return ri(1, 3) + ' marta'; }, p: [12, 22], src: 'Sudlanganlik (IIV)' },
    { k: 'Profilaktik hisobda', v: function () { return ri(1, 6) + ' yil'; }, p: [6, 13], src: 'Profilaktika reestri' },
    { k: "Ma'muriy huquqbuzarliklar (12 oy)", v: function () { return ri(2, 6) + ' ta'; }, p: [5, 11], src: "Ma'muriy jarimalar" },
    { k: 'Sudlanganlar bilan aloqalar', v: function () { return ri(2, 7) + ' ta'; }, p: [6, 15], src: 'Aloqalar grafi' },
    { k: 'Giyohvandlik bo\'yicha hisobda', v: function () { return 'ha'; }, p: [8, 14], src: 'Profilaktika reestri' },
    { k: 'Ishsizlik', v: function () { return ri(3, 14) + ' oy'; }, p: [3, 7], src: 'Bandlik vazirligi' },
    { k: 'Maishiy janjal murojaatlari', v: function () { return ri(1, 4) + ' ta'; }, p: [4, 10], src: 'Huquqbuzarliklar profilaktikasi' },
    { k: 'Himoya orderi mavjud', v: function () { return 'faol'; }, p: [6, 12], src: 'Himoya orderlari' },
    { k: "Qidiruvdagi shaxs bilan bog'liqlik", v: function () { return pick(['qarindosh', 'birga yashaydi', 'telefon aloqa']); }, p: [5, 10], src: 'Qidiruvdagi shaxslar' },
    { k: "Tungi ko'chishlar faolligi", v: function () { return '+' + ri(40, 180) + '%'; }, p: [3, 9], src: '"Xavfsiz shahar"' }
  ];
  var FACT_NEG = [
    { k: 'Doimiy ish joyi', v: function () { return ri(1, 9) + ' yil'; }, p: [-10, -4], src: 'Bandlik vazirligi' },
    { k: 'Oila bilan yashaydi', v: function () { return 'ha'; }, p: [-6, -2], src: '"Onlayn Mahalla"' },
    { k: 'Oxirgi 24 oyda huquqbuzarlik yo\'q', v: function () { return 'tasdiqlangan'; }, p: [-9, -4], src: "Ma'muriy jarimalar" }
  ];
  var CATS = { prof: 'Profilaktik hisob', watch: 'Kuzatuvdagi shaxs', pop: 'Aholi (model signali)' };
  var persons = [];
  for (var p = 0; p < 58; p++) {
    var g = R() < 0.86 ? 'M' : 'F', cat = p < 26 ? 'prof' : p < 38 ? 'watch' : 'pop';
    var rgn = p % 4 === 0 ? RG.TSH : wpick(REGIONS, 'pop');
    var nf = cat === 'pop' ? ri(2, 3) : ri(3, 5), used = {}, factors = [];
    for (var f = 0; f < nf; f++) { var F = pick(FACT); if (used[F.k]) continue; used[F.k] = 1; factors.push({ k: F.k, v: F.v(), pts: ri(F.p[0], F.p[1]), src: F.src }); }
    if (R() < 0.6) { var N = pick(FACT_NEG); factors.push({ k: N.k, v: N.v(), pts: ri(N.p[0], N.p[1]), src: N.src, neg: true }); }
    var base = ri(10, 22), score = clamp(Math.round(base + factors.reduce(function (a, x) { return a + x.pts; }, 0) * 1.3 + (cat === 'watch' ? ri(6, 14) : 0)), 6, 96);
    factors.sort(function (a, b) { return b.pts - a.pts; });
    var trend = [], tv = clamp(score - ri(-6, 18), 4, 99);
    for (var tt = 0; tt < 12; tt++) { tv = clamp(tv + (score - tv) * 0.25 + gauss() * 3, 3, 99); trend.push(Math.round(tv)); } trend[11] = score;
    var stR = R(), status = score >= 60 ? (stR < 0.55 ? 'pending' : stR < 0.85 ? 'approved' : 'rejected') : (stR < 0.25 ? 'pending' : stR < 0.75 ? 'approved' : 'rejected');
    var upd = ago(ri(30, 60 * 24 * 9));
    persons.push({
      id: 'P-' + (40210 + p * 7), name: mkName(g), g: g, age: ri(19, 58), region: rgn.id, district: pick(rgn.d), cat: cat,
      pinfl: (g === 'M' ? '3' : '4') + '••••••••••' + pad(ri(10, 99)), score: score, base: base, factors: factors, trend: trend, status: status,
      reviewer: status === 'pending' ? null : pick(['B. Sultonov', 'Sh. Hamidov', "M. Jo'rayev"]), reviewedAt: status === 'pending' ? null : dstr(upd), updated: dstr(upd) + ' ' + tstr(upd),
      comment: status === 'approved' ? 'Profilaktik suhbat rejalashtirildi, uchastka inspektoriga topshirildi.' : status === 'rejected' ? "Omillar eskirgan: shaxs 2025-yildan doimiy ishda, hisobdan chiqarish tavsiya etildi." : null
    });
  }
  persons.sort(function (a, b) { return b.score - a.score; });

  // Kuzatuvdagi shaxslar uchun triggerlar
  var TRIG = [
    ['Yangi aloqa', "Qidiruvdagi shaxs bilan 2 marta telefon aloqasi (so'rov-javob)", 'red'],
    ['Hudud', 'Odatiy hududdan tashqarida: Sirdaryo v., 3 soat', 'amber'],
    ['Faollik', "Tungi soatlarda ko'chishlar 2.1× oshdi", 'amber'],
    ['Aloqa uzilishi', "48 soat davomida mobil aloqa faolligi yo'q", 'red'],
    ['Transport', "DRN qayd etildi: Toshkent halqa yo'li, kamera #TSH-0817", 'blue'],
    ['Ijtimoiy tarmoq', "OSINT segmenti: yopiq guruhga qo'shilgani aniqlangan", 'amber']
  ];
  persons.filter(function (x) { return x.cat === 'watch'; }).forEach(function (x) {
    x.triggers = []; var n = ri(2, 5);
    for (var i = 0; i < n; i++) { var tg = pick(TRIG), w = ago(ri(15, 4000)); x.triggers.push({ t: dstr(w) + ' ' + tstr(w), k: tg[0], d: tg[1], lvl: tg[2], m: w.getTime() }); }
    x.triggers.sort(function (a, b) { return b.m - a.m; });
    x.activity = Array.from({ length: 24 }, function (_, h) { return Math.round((Math.exp(-Math.pow((h - 15) / 4, 2)) * 10 + Math.exp(-Math.pow((h - 23) / 2.2, 2)) * (6 + R() * 6) + 1) * rf(0.7, 1.3, 2)); });
    x.newContacts = ri(1, 6); x.newPlaces = ri(2, 9); x.scenario = [{ k: 'Xatti-harakat barqaror', p: ri(40, 62) }, { k: 'Faollik oshishi', p: ri(20, 35) }, { k: 'Huquqbuzarlik ehtimoli', p: ri(6, 18) }];
  });

  /* ---------------- Gumonlanuvchilarni aniqlash — ishlar ---------------- */
  function sus(name, age, face, geo, mo, links, wit, note, dig) {
    var conf = Math.round(clamp(0.38 * (face || 0) + (geo ? 18 : 0) + mo * 14 + Math.min(links, 4) * 3 + wit * 10 + (dig || 0) * 52, 5, 97));
    return { name: name, age: age, face: face, geo: geo, mo: mo, links: links, wit: wit, dig: dig || 0, conf: conf, note: note, status: 'pending', id: 'S-' + ri(1000, 9999) };
  }
  var CASES = [
    {
      id: 'J-2026-118734', type: 'Talonchilik', art: '166-m. 2-q. «a»', region: 'TSH', district: 'Chilonzor', place: "Bunyodkor shoh ko'chasi, Chilonzor-9 bekati yaqini", time: '30.11.2026 21:40', status: 'Aniqlov', cams: 7, wit: 2, appeals: 1, x: 196, y: 258,
      desc: "Fuqaroning mobil telefoni va sumkasi tortib olingan. Gumonlanuvchi piyoda Qatortol ko'chasi tomon qochgan. Guvoh: bo'yi ~175 sm, qora kurtka, kapyushon.",
      suspects: [sus('Normatov Sherzod', 24, 91, true, 0.8, 3, 0.8, 'Kamera #TSH-0412 (21:44) yuz mosligi 91%'), sus("Turg'unov Javlon", 27, 74, true, 0.6, 2, 0.5, 'Hududda bo\'lgan (21:20–22:05)'), sus('Xolmatov Islom', 31, null, true, 0.7, 4, 0.3, 'Shu usulda 2 marta sudlangan'), sus('Saidov Doniyor', 22, 58, false, 0.4, 1, 0.4, 'Yuz mosligi o\'rtacha, alibi tekshirilmoqda')],
      path: [[196, 258], [214, 246], [232, 240], [250, 222], [262, 206]],
      chrono: [['21:40', 'Hodisa sodir bo\'ldi (102 ga murojaat 21:47)'], ['21:44', "Kamera #TSH-0412: yuz qayd etildi (moslik 91%)"], ['21:52', "Kamera #TSH-0398: shu shaxs Qatortol ko'chasida"], ['22:05', 'Mobil operator so\'rovi yuborildi (ruxsatnoma №4471)'], ['22:31', 'Tezkor guruh hududni tekshirdi']]
    },
    {
      id: 'J-2026-118702', type: "O'g'rilik (avtotransport)", art: '169-m. 3-q.', region: 'TSH', district: 'Yunusobod', place: "Yunusobod-11 mavzesi, 24-uy oldidagi to'xtash joyi", time: '30.11.2026 03:15', status: 'Aniqlov', cams: 4, wit: 0, appeals: 1, x: 362, y: 80,
      desc: "Chevrolet Cobalt rusumli avtomashina o'g'irlangan. DRN qidiruvga qo'yildi. Signalizatsiya o'chirilgan.",
      suspects: [sus('Ortiqov Sanjar', 29, 66, true, 0.9, 5, 0, "UJG-031 a'zosi bilan aloqa; o'xshash usul"), sus('Boboyev Farrux', 34, null, true, 0.8, 3, 0, "DRN: hodisadan 40 daq keyin halqa yo'lida"), sus('Aliyev Botir', 26, 52, false, 0.5, 2, 0, 'Oldin shu turdagi jinoyat bo\'yicha guvoh')],
      path: [[362, 80], [400, 70], [450, 60], [520, 48], [600, 40]],
      chrono: [['03:15', "Avtomashina to'xtash joyidan olib ketildi"], ['03:22', 'Kamera #TSH-0817: DRN qayd etildi'], ['03:55', "Halqa yo'li, Qibray yo'nalishi"], ['08:10', 'Egasi murojaat qildi']]
    },
    {
      id: 'J-2026-118655', type: 'Firibgarlik (kiber)', art: '168-m. 4-q.', region: 'SAM', district: 'Samarqand sh.', place: "Masofaviy — bank kartasidan o'tkazma", time: '29.11.2026 14:05', status: 'Tergovga uzatildi', cams: 0, wit: 0, appeals: 3,
      desc: "Bank xodimi nomidan qo'ng'iroq qilinib, SMS-kod olingan va 18,4 mln so'm boshqa kartaga o'tkazilgan. 3 ta o'xshash murojaat.",
      suspects: [sus('Rahimov Otabek', 23, null, false, 0.9, 6, 0, "Qabul qiluvchi karta egasi; IMEI UJG-014 bilan umumiy", 0.95), sus('Yusupov Laziz', 21, 63, false, 0.7, 3, 0, 'Pul yechib olingan bankomat kamerasida qayd etilgan', 0.6), sus('Sharipov Eldor', 25, null, false, 0.6, 2, 0, "Qo'ng'iroq qilingan raqam egasining yaqini", 0.45)],
      chrono: [['14:05', "Jabrlanuvchiga qo'ng'iroq"], ['14:11', "18,4 mln so'm o'tkazildi"], ['14:40', 'Bankomatdan naqd yechildi (Samarqand sh.)'], ['16:02', 'Murojaat ro\'yxatga olindi']]
    },
    {
      id: 'J-2026-118610', type: 'Bosqinchilik', art: '164-m. 2-q.', region: 'FAR', district: "Qo'qon", place: "Qo'qon sh., Turkiston ko'chasi, savdo do'koni", time: '28.11.2026 22:50', status: 'Aniqlov', cams: 3, wit: 3, appeals: 1,
      desc: "Ikki nafar niqobli shaxs do'kon sotuvchisiga pichoq bilan tahdid qilib, kassadagi pulni olib ketgan.",
      suspects: [sus('Valiyev Muzaffar', 28, 69, true, 0.8, 4, 0.7, 'Guvohlar tavsifiga mos; oldin 164-m. bo\'yicha sudlangan'), sus('Zokirov Akmal', 30, 61, true, 0.6, 4, 0.6, 'Valiyev M. bilan birga qayd etilgan'), sus('Tojiyev Rustam', 35, null, false, 0.5, 1, 0.2, 'Transport vositasi egasi')],
      chrono: [['22:50', 'Hodisa sodir bo\'ldi'], ['22:58', 'Kamera #FAR-0231: 2 shaxs, mototsikl'], ['23:20', 'Tezkor guruh hududda'], ['01:15', 'Guvohlar so\'roq qilindi']]
    }
  ];
  CASES.forEach(function (c) { c.suspects.sort(function (a, b) { return b.conf - a.conf; }); });

  /* ---------------- Uyushgan guruhlar: graf ---------------- */
  var GROUPS = [
    { id: 'UJG-014', title: "Kiberfiribgarlik (call-markaz sxemasi)", region: 'TSH', color: '#8B5CF6', n: 11, crimes: 37, risk: 82, since: '2025-yil mart' },
    { id: 'UJG-022', title: "Giyohvand vositalar savdosi ('zakladka')", region: 'TSH', color: '#E8467C', n: 10, crimes: 24, risk: 76, since: '2025-yil oktabr' },
    { id: 'UJG-031', title: "Avtotransport o'g'irligi", region: 'FAR', color: '#2F6BF0', n: 9, crimes: 19, risk: 61, since: '2026-yil yanvar' }
  ];
  var ETYPES = { co: 'Birga jinoyat', ph: 'Telefon aloqa', kin: 'Qarindoshlik', fin: "Moliyaviy o'tkazma" };
  var nodes = [], edges = [];
  GROUPS.forEach(function (G, gi) {
    var ids = [];
    for (var i = 0; i < G.n; i++) { var nm = mkName(R() < 0.9 ? 'M' : 'F'); var id = G.id + '-' + i; ids.push(id); nodes.push({ id: id, g: G.id, name: nm, short: nm.split(' ')[1].charAt(0) + '. ' + nm.split(' ')[0], age: ri(20, 49), crimes: ri(0, 6) }); }
    // markaziy shaxs (yashirin rahbar) va bir nechta "ko'prik"
    for (var a = 1; a < G.n; a++) { if (a <= 4 || R() < 0.2) edges.push({ s: ids[0], t: ids[a], type: pick(['ph', 'ph', 'fin', 'co']) }); }
    for (var a2 = 1; a2 < G.n; a2++) for (var b = a2 + 1; b < G.n; b++) if (R() < 0.2) edges.push({ s: ids[a2], t: ids[b], type: pick(['co', 'ph', 'kin']) });
    for (var a3 = 5; a3 < G.n; a3++) { if (!edges.some(function (e) { return e.s === ids[a3] || e.t === ids[a3]; })) edges.push({ s: ids[ri(1, 4)], t: ids[a3], type: 'co' }); }
  });
  edges.push({ s: 'UJG-014-3', t: 'UJG-022-2', type: 'fin' }, { s: 'UJG-022-5', t: 'UJG-031-1', type: 'ph' }, { s: 'UJG-014-7', t: 'UJG-031-4', type: 'kin' });
  // Brandes betweenness
  (function () {
    var idx = {}; nodes.forEach(function (n, i) { idx[n.id] = i; n.deg = 0; n.bc = 0; });
    var adj = nodes.map(function () { return []; });
    edges.forEach(function (e) { adj[idx[e.s]].push(idx[e.t]); adj[idx[e.t]].push(idx[e.s]); nodes[idx[e.s]].deg++; nodes[idx[e.t]].deg++; });
    var N = nodes.length, CB = new Array(N).fill(0);
    for (var s = 0; s < N; s++) {
      var S = [], P = nodes.map(function () { return []; }), sigma = new Array(N).fill(0), dist = new Array(N).fill(-1), Q = [s];
      sigma[s] = 1; dist[s] = 0;
      while (Q.length) { var v = Q.shift(); S.push(v); adj[v].forEach(function (w) { if (dist[w] < 0) { Q.push(w); dist[w] = dist[v] + 1; } if (dist[w] === dist[v] + 1) { sigma[w] += sigma[v]; P[w].push(v); } }); }
      var delta = new Array(N).fill(0);
      while (S.length) { var w = S.pop(); P[w].forEach(function (v) { delta[v] += sigma[v] / sigma[w] * (1 + delta[w]); }); if (w !== s) CB[w] += delta[w]; }
    }
    var mx = Math.max.apply(0, CB);
    nodes.forEach(function (n, i) { n.bc = +(CB[i] / 2).toFixed(1); n.bcN = CB[i] / mx; });
    GROUPS.forEach(function (G) { var mem = nodes.filter(function (n) { return n.g === G.id; }).sort(function (a, b) { return b.bc - a.bc; }); mem[0].leader = true; G.leader = mem[0]; mem.forEach(function (n, k) { n.role = k === 0 ? 'Rahbar ehtimoli' : (n.bcN > 0.2 || n.deg >= 4) ? "Faol a'zo" : "A'zo"; n.risk = clamp(Math.round(30 + n.bcN * 45 + n.deg * 3 + n.crimes * 3), 10, 97); }); });
  })();
  // Kuchlar asosidagi joylashuv (deterministik)
  (function () {
    var W = 760, H = 460, centers = { 'UJG-014': [210, 170], 'UJG-022': [520, 160], 'UJG-031': [380, 340] };
    nodes.forEach(function (n) { var c = centers[n.g]; n.x = c[0] + gauss() * 40; n.y = c[1] + gauss() * 40; });
    var idx = {}; nodes.forEach(function (n, i) { idx[n.id] = n; });
    for (var it = 0; it < 360; it++) {
      var temp = 6 * (1 - it / 360) + 0.4;
      nodes.forEach(function (a) { a.fx = 0; a.fy = 0; });
      for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
        var a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + 0.01, d = Math.sqrt(d2), f = 1400 / d2;
        a.fx += dx / d * f; a.fy += dy / d * f; b.fx -= dx / d * f; b.fy -= dy / d * f;
      }
      edges.forEach(function (e) { var a = idx[e.s], b = idx[e.t], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) + 0.01, f = (d - 62) * 0.04; a.fx += dx / d * f; a.fy += dy / d * f; b.fx -= dx / d * f; b.fy -= dy / d * f; });
      nodes.forEach(function (n) { var c = centers[n.g]; n.fx += (c[0] - n.x) * 0.012; n.fy += (c[1] - n.y) * 0.012; var m = Math.sqrt(n.fx * n.fx + n.fy * n.fy) || 1, s = Math.min(m, temp); n.x = clamp(n.x + n.fx / m * s, 30, W - 30); n.y = clamp(n.y + n.fy / m * s, 30, H - 30); });
    }
  })();

  /* ---------------- "Zakladchik"lar ---------------- */
  var DZONES = [{ name: 'Uchtepa, Farhod bozori atrofi', x: 128, y: 205, r: 34, n: 11 }, { name: 'Sergeli, 7-mavze garajlari', x: 318, y: 345, r: 30, n: 9 }, { name: 'Yangihayot, Qo\'yliq sanoat zonasi', x: 182, y: 330, r: 28, n: 7 }, { name: "Yunusobod, Bodomzor parki", x: 388, y: 92, r: 24, n: 5 }];
  var DOBJ = [];
  for (var oi = 0; oi < 9; oi++) {
    var z = DZONES[oi % 4]; var idx2 = clamp(Math.round(48 + R() * 46), 20, 96);
    var pts = []; var sx = z.x + gauss() * 30, sy = z.y + gauss() * 24; for (var k = 0; k < 6; k++) { sx += gauss() * 16; sy += gauss() * 14; pts.push([clamp(sx, 20, 620), clamp(sy, 20, 380)]); }
    DOBJ.push({ id: 'OB-' + (112 + oi * 3), zone: z.name, visits: ri(6, 21), stops: ri(9, 34), night: ri(38, 82), linear: ri(20, 70), idx: idx2, route: pts, status: idx2 >= 75 ? 'pending' : pick(['pending', 'checked', 'checked']) });
  }
  DOBJ.sort(function (a, b) { return b.idx - a.idx; });
  var DPOINTS = []; DZONES.forEach(function (z) { for (var k = 0; k < z.n; k++) DPOINTS.push({ x: z.x + gauss() * z.r * 0.6, y: z.y + gauss() * z.r * 0.5, conf: ri(55, 96), date: dstr(ago(ri(60, 60 * 24 * 20))) }); });

  /* ---------------- Ommaviy noroziliklar ehtimoli (faqat hududiy, agregatsiyalangan) ---------------- */
  var PF = [
    { k: 'Ijtimoiy-iqtisodiy', w: 0.25, d: 'Ishsizlik, inflyatsiya, daromad, kambag\'allik' },
    { k: 'Ijtimoiy kayfiyat (OAV/tarmoq)', w: 0.20, d: 'Mavzular tonalligi, tarqalish tezligi (OSINT)' },
    { k: 'Kommunal xizmatlar', w: 0.20, d: 'Elektr/gaz/suv uzilishlari chastotasi' },
    { k: 'Narx shoklari', w: 0.15, d: 'Asosiy mahsulotlar, tarif, yo\'l kira' },
    { k: "Ma'muriy omillar", w: 0.10, d: 'Yangi talablar, tarif islohotlari' },
    { k: 'Tarixiy / geo omillar', w: 0.10, d: 'Avvalgi holatlar, aholi zichligi, yoshlar ulushi' }
  ];
  var PBIAS = { FAR: 22, QQR: 14, AND: 9, NAM: 6, SUR: 8, TSH: 4 };
  REGIONS.forEach(function (r) {
    var b = PBIAS[r.id] || 0;
    r.pf = PF.map(function () { return clamp(ri(18, 62) + b + ri(-6, 10), 5, 96); });
    r.protest = Math.round(r.pf.reduce(function (a, v, i) { return a + v * PF[i].w; }, 0));
    r.protestW = []; var v = r.protest - ri(4, 14); for (var i = 0; i < 12; i++) { v = clamp(v + (r.protest - v) * 0.2 + gauss() * 2.4, 4, 98); r.protestW.push(Math.round(v)); } r.protestW[11] = r.protest;
    r.protest7 = r.protestW[11] - r.protestW[10];
  });
  RG.FAR.pf[2] = 88; RG.FAR.protest = Math.round(RG.FAR.pf.reduce(function (a, v, i) { return a + v * PF[i].w; }, 0)); RG.FAR.protestW[11] = RG.FAR.protest;
  var REDFLAGS = [
    { t: '01.12 07:30', r: 'FAR', title: "Qo'qon sh.: gaz ta'minotida 3 kunlik uzilish", d: "Mahalla murojaatlari 4.6× oshgan, 12 mahalla qamrab olingan.", lvl: 'red' },
    { t: '30.11 18:20', r: 'FAR', title: 'Ijtimoiy tarmoqda tez tarqalayotgan mavzu', d: "Mintaqaviy kanallarda 'gaz' mavzusidagi postlar 24 soatda 9.2×.", lvl: 'red' },
    { t: '30.11 11:05', r: 'QQR', title: "Nukus: non narxi +18% (7 kun)", d: "Narx monitoringi ma'lumotlari, 3 ta bozor.", lvl: 'amber' },
    { t: '29.11 16:40', r: 'AND', title: 'Asaka: korxonada ommaviy ishdan bo\'shatish', d: '~320 xodim, bandlik vazirligi ma\'lumoti.', lvl: 'amber' },
    { t: '28.11 09:15', r: 'SUR', title: "Termiz: elektr uzilishlari chastotasi oshgan", d: 'Haftasiga 6 marta, o\'rtacha 3.5 soat.', lvl: 'amber' }
  ];

  /* ---------------- Omillar tahlili ---------------- */
  var FACTORS = [
    { k: 'Ishsizlik darajasi', u: '%', r: 0.68, b: 0.41, p: '<0.01' },
    { k: 'Giyohvandlik hisobidagilar (100 ming aholiga)', u: '', r: 0.61, b: 0.29, p: '<0.01' },
    { k: 'Profilaktik hisobdagilar ulushi', u: '%', r: 0.57, b: 0.22, p: '0.01' },
    { k: 'Ichki migratsiya oqimi', u: '', r: 0.47, b: 0.18, p: '0.03' },
    { k: 'Aholi zichligi', u: '', r: 0.44, b: 0.09, p: '0.08' },
    { k: 'Ajrimlar soni (1000 nikohga)', u: '', r: 0.39, b: 0.12, p: '0.04' },
    { k: 'Yoshlar ulushi (18–30)', u: '%', r: 0.21, b: 0.05, p: '0.31' },
    { k: "O'rtacha daromad", u: '', r: -0.36, b: -0.15, p: '0.02' }
  ];

  /* ---------------- Integratsiya manbalari (TZ 1-ilova, 36 ta) ---------------- */
  var SRC = [
    ["Jinoyatlar: dastlabki va aniqlov ma'lumotlari", 'IIV', 'i', 'CDC', 'real vaqt'],
    ['Qidiruvdagi shaxslar', 'IIV', 'i', 'CDC', 'real vaqt'],
    ['Jazoni ijro etish', 'IIV JIEB', 'i', 'REST', '1 soat'],
    ['Profilaktika nazoratidagi shaxslar reestri', 'IIV', 'i', 'CDC', '15 daq'],
    ["Pasport ma'lumotlari", 'IIV', 'i', 'REST', "so'rov-javob"],
    ["Ma'muriy jarimalar", 'IIV', 'i', 'Kafka', 'real vaqt'],
    ['Migratsiya (E-mehmon)', 'IIV MFRBB', 'i', 'REST', '15 daq'],
    ['Huquqbuzarliklar profilaktikasi', 'IIV', 'i', 'CDC', '1 soat'],
    ['Himoya orderlari', 'IIV', 'i', 'REST', '1 soat'],
    ['Voyaga yetmaganlar va nazoratsizlar', 'IIV', 'i', 'SFTP', '1 sutka'],
    ['Sudlanganlik', 'IIV', 'i', 'REST', '1 soat'],
    ["Yo'l-transport hodisalari", 'IIV YHXB', 'i', 'Kafka', 'real vaqt'],
    ['YHQ buzilishi jarimalari', 'IIV YHXB', 'i', 'Kafka', 'real vaqt'],
    ["Texnik ko'rik", 'IIV YHXB', 'i', 'SFTP', '1 sutka'],
    ['"Xavfsiz shahar" APK (yuz, DRN, GIS)', 'IIV', 'i', 'Kafka', 'real vaqt'],
    ['Yuridik shaxslar', "Davlat soliq qo'mitasi", 't', 'REST', '1 sutka'],
    ['Jismoniy shaxslar', '"Raqamli hukumat" IIP', 't', 'REST', "so'rov-javob"],
    ['Majburiy ijro byurosi', 'Bosh prokuratura MIB', 't', 'REST', '1 sutka'],
    ['IMEI reyestri', 'Raqamli texnologiyalar vazirligi', 't', 'REST', '1 soat'],
    ['Kadastr', 'Kadastr agentligi', 't', 'SFTP', '1 sutka'],
    ["Chegarani kesib o'tish", 'DXX', 't', 'REST', '15 daq'],
    ['SSV: tibbiy tashkilotlar', "Sog'liqni saqlash vazirligi", 't', 'SFTP', '1 sutka'],
    ['SSV: bemorlar', "Sog'liqni saqlash vazirligi", 't', 'REST', "so'rov-javob"],
    ["SSV: yangi tug'ilganlar", "Sog'liqni saqlash vazirligi", 't', 'SFTP', '1 sutka'],
    ['SSV: vafot etganlar', "Sog'liqni saqlash vazirligi", 't', 'SFTP', '1 sutka'],
    ["SSV: perinatal o'lim", "Sog'liqni saqlash vazirligi", 't', 'SFTP', '1 sutka'],
    ['SSV: psixodispanser hisobi', "Sog'liqni saqlash vazirligi", 't', 'REST', "so'rov-javob", 1],
    ["SSV: OITS ma'lumotlari", "Sog'liqni saqlash vazirligi", 't', 'REST', "so'rov-javob", 1],
    ['"Onlayn Mahalla" platformasi', 'Mahalla va oila vazirligi', 't', 'REST', '1 soat'],
    ["FHDYo: tug'ilish", 'Adliya vazirligi', 't', 'REST', '1 sutka'],
    ['FHDYo: nikoh', 'Adliya vazirligi', 't', 'REST', '1 sutka'],
    ['FHDYo: ajrim', 'Adliya vazirligi', 't', 'REST', '1 sutka'],
    ["FHDYo: o'lim", 'Adliya vazirligi', 't', 'REST', '1 sutka'],
    ['Bandlik holati', 'Bandlik vazirligi', 't', 'REST', '1 sutka'],
    ['Xonadon va ijtimoiy holat', 'Mahalla va oila vazirligi', 't', 'REST', '1 sutka'],
    ['Ijtimoiy himoya daftarlari', 'Ijtimoiy himoya milliy agentligi', 't', 'SFTP', '1 sutka']
  ];
  var SOURCES = SRC.map(function (s, i) {
    var regMin = { 'real vaqt': 1, '15 daq': 15, '1 soat': 60, '1 sutka': 1440, "so'rov-javob": 5 }[s[4]];
    var last = Math.max(0, Math.round(regMin * R() * 0.9));
    var o = { id: 'SRC-' + pad(i + 1), name: s[0], owner: s[1], kind: s[2] === 'i' ? 'Ichki' : 'Tashqi', proto: s[3], reg: s[4], restricted: !!s[5], lastMin: last, delay: 0, status: 'ok', rec: Math.round((s[4] === 'real vaqt' ? rf(400, 9000) : rf(4, 400)) * 1000), err: rf(0.02, 0.6, 2) };
    if (s[3] === 'Kafka') o.lag = rf(0.4, 2.6);
    return o;
  });
  SOURCES[19].status = 'delay'; SOURCES[19].delay = 72; SOURCES[19].lastMin = 1512;
  SOURCES[35].status = 'delay'; SOURCES[35].delay = 38; SOURCES[35].lastMin = 1478;
  SOURCES[17].status = 'down'; SOURCES[17].delay = 186; SOURCES[17].lastMin = 186 + 1440; SOURCES[17].retry = '4/5'; SOURCES[17].rec = 0;
  SOURCES[12].err = 1.84;
  var ERRLOG = [
    ['10:31', 'YHQ buzilishi jarimalari', 'Format', 'pinfl', "JShShIR uzunligi 13 belgi (14 kerak)", 412, 'Karantin'],
    ['10:12', 'Yuridik shaxslar', 'Format', 'stir', 'STIR (INN) formati noto\'g\'ri', 37, 'Karantin'],
    ['09:58', '"Onlayn Mahalla" platformasi', 'Semantik', 'mahalla_kodi', 'Hudud kodi mos emas (soato ↔ mahalla)', 128, 'Tuzatildi'],
    ['09:40', "Ma'muriy jarimalar", 'Diapazon', 'sana', "Sana diapazondan tashqari (2062-yil)", 9, 'Tuzatildi'],
    ['09:05', 'Migratsiya (E-mehmon)', 'Dublikat', 'pasport', 'Takroriy yozuv (bir xil pasport + sana)', 1204, 'Birlashtirildi'],
    ['08:47', "Pasport ma'lumotlari", 'Majburiy maydon', 'pinfl', "Majburiy maydon bo'sh", 3, 'Karantin'],
    ['08:20', 'Kadastr', 'Kechikish', '—', 'Reglament: 1 sutka · 72 daq kechikish', 1, 'Ogohlantirildi'],
    ['07:55', 'Majburiy ijro byurosi', 'Ulanish', '—', 'HTTP 503 · qayta urinish 4/5', 1, 'Eskalatsiya'],
    ['07:31', 'Sudlanganlik', 'Anomaliya', 'jazo_muddati', "Jazo muddati 480 oy (mantiqan mos emas)", 2, 'Karantin'],
    ['06:58', "Yo'l-transport hodisalari", 'Format', 'gps', 'GPS koordinata hudud chegarasidan tashqarida', 16, 'Tuzatildi']
  ];
  var errDaily = Array.from({ length: 14 }, function () { return rf(0.18, 0.62, 2); }); errDaily[13] = 0.42;

  /* ---------------- Foydalanuvchilar, audit, hujjatlar, tizim ---------------- */
  var USERS = [
    ['A. Qodirov', 'Tizim administratori', 'admin', 'Respublika', 'faol', '01.12 10:02'],
    ['B. Sultonov', 'Rahbar', 'rahbar', 'Respublika', 'faol', '01.12 09:41'],
    ['Sh. Hamidov', 'Rahbar', 'rahbar', 'Toshkent sh.', 'faol', '01.12 08:55'],
    ['D. Rahimova', 'Analitik', 'analitik', 'Toshkent sh.', 'faol', '01.12 10:20'],
    ['N. Usmonova', 'Analitik', 'analitik', "Farg'ona v.", 'faol', '01.12 09:12'],
    ['J. Nazarov', 'Tezkor qidiruv xodimi', 'tezkor', 'Chilonzor t.', 'faol', '01.12 10:35'],
    ['O. Tojiyev', 'Tezkor qidiruv xodimi', 'tezkor', 'Yunusobod t.', 'faol', '01.12 07:48'],
    ['S. Aliyev', 'Tezkor qidiruv xodimi', 'tezkor', 'Sergeli t.', 'faol', '30.11 23:10'],
    ['U. Sobirov', 'Tezkor qidiruv xodimi', 'tezkor', "Qo'qon sh.", 'bloklangan', '29.11 18:02'],
    ['M. Jo\'rayev', 'Rahbar', 'rahbar', 'Samarqand v.', 'faol', '01.12 08:30'],
    ['K. Ismoilov', 'Kuzatuvchi', 'viewer', 'Andijon v.', 'faol', '30.11 16:44'],
    ['F. Saidova', 'Tizim administratori (hududiy)', 'admin', "Farg'ona v.", 'vaqtincha (31.01.2027 gacha)', '01.12 09:58']
  ];
  var ACTS = [
    ['Kirish (login/parol)', 'Tizim', 'ok'], ['Kirish (USB-token)', 'Tizim', 'ok'], ["Shaxs profilini ko'rdi", 'P-40266', 'ok'], ['Qidiruv: DRN', '01 A •••• BC', 'ok'], ['Qidiruv: IMEI', '35 •••• •••• 2291', 'ok'],
    ['Hisobot eksporti (PDF)', 'Hudud xavfi · Noyabr', 'ok'], ['Xavf natijasini tasdiqladi', 'P-40217', 'ok'], ['Xavf natijasini rad etdi', 'P-40350', 'ok'], ['Hodisa kiritdi', 'J-2026-118781', 'ok'],
    ['Aniqlov ma\'lumotini tahrirladi', 'J-2026-118734', 'ok'], ["Rolni o'zgartirdi", 'F. Saidova → hududiy admin', 'ok'], ["Muvaffaqiyatsiz kirish (3/3) — 15 daq bloklandi", 'Tizim', 'fail'], ['Ruxsatsiz qurilmadan kirish urinishi', '10.12.44.208', 'fail'], ["Ma'lumotnoma versiyasini o'zgartirdi", 'Jinoyat turlari v3.2', 'ok']
  ];
  var AUDIT = [];
  for (var ai = 0; ai < 46; ai++) {
    var u = pick(USERS), ac = pick(ACTS), w2 = ago(ai * ri(9, 41) + ri(0, 8));
    AUDIT.push({ t: dstr(w2) + ' ' + tstr(w2) + ':' + pad(ri(0, 59)), user: u[0], role: u[1], act: ac[0], obj: ac[1], ip: '10.12.' + ri(10, 60) + '.' + ri(2, 250), res: ac[2], hash: Array.from({ length: 8 }, function () { return '0123456789abcdef'[ri(0, 15)]; }).join('') });
  }
  var DOCS = {
    doc: [['Chiquvchi', 'ICh-14/2291', "Farg'ona v. IIBga: norozilik indeksi bo'yicha tahliliy ma'lumot", '01.12.2026', 'Yuborildi'], ['Kiruvchi', 'K-5512', "Bosh prokuraturadan: MIB integratsiyasi bo'yicha xat", '30.11.2026', "Ko'rib chiqilmoqda"], ['Ichki', 'I-0874', 'Noyabr oyi kriminogen vaziyat sharhi (SI xulosasi bilan)', '30.11.2026', 'Imzolandi'], ['Kiruvchi', 'K-5498', "Toshkent sh. IIBB: UJG-022 bo'yicha qo'shimcha ma'lumot", '29.11.2026', 'Ijroda'], ['Chiquvchi', 'ICh-14/2270', 'Raqamli texnologiyalar vazirligiga: IMEI reyestri yangilanishi', '28.11.2026', 'Yuborildi']],
    task: [["Qo'qon sh. bo'yicha profilaktik tadbirlar rejasini kiritish", "N. Usmonova", '03.12.2026', 'Ijroda', 62], ['UJG-014: yangi aloqalarni tekshirish', 'J. Nazarov', '02.12.2026', 'Ijroda', 40], ["Sergeli t. patrul qamrovini qayta taqsimlash", 'Sh. Hamidov', '01.12.2026', 'Muddati bugun', 85], ["Kadastr integratsiyasi kechikishini bartaraf etish", 'A. Qodirov', '02.12.2026', 'Ijroda', 30], ['Xavf ro\'yxatidagi 14 ta natijani ko\'rib chiqish', 'B. Sultonov', '05.12.2026', 'Yangi', 0]],
    reg: [['Kiruvchi hujjatlar jurnali', 1284, '2026'], ['Chiquvchi hujjatlar jurnali', 973, '2026'], ['Ichki hujjatlar jurnali', 412, '2026'], ['Ijro nazorati', 57, 'faol'], ['Arxivga topshirish (5 yil)', 2140, '2021']]
  };
  var SERVERS = [
    ['DB-01', "Ma'lumotlar bazasi (PostgreSQL, master)", 41, 62, 'ok', '0 ms'], ['DB-02', "Ma'lumotlar bazasi (replika)", 37, 58, 'ok', '18 ms'], ['DB-03', "Ma'lumotlar bazasi (replika)", 35, 57, 'ok', '22 ms'], ['DB-04', "Ma'lumotlar bazasi (replika, zaxira DC)", 22, 49, 'ok', '140 ms'],
    ['CH-01', 'ClickHouse (analitika)', 58, 71, 'ok', '—'], ['ES-01', 'Elasticsearch (qidiruv)', 46, 68, 'ok', '—'], ['KF-01', 'Kafka (stream)', 33, 44, 'ok', '—'],
    ['APP-01…06', 'Ilova serverlari (Kubernetes)', 52, 61, 'ok', '—'], ['AI-GPU-01', 'SI serveri (inferens)', 74, 66, 'ok', '—'], ['AI-GPU-02', "SI serveri (o'qitish)", 91, 83, 'warn', '—'], ['SEC-01', 'Axborot xavfsizligi (SIEM)', 29, 40, 'ok', '—'], ['GW-01', "Bir tomonlama shlyuz (OSINT → yopiq kontur)", 12, 21, 'ok', '—']
  ];
  var MODELS = [
    ['Yuz identifikatsiyasi (Xavfsiz shahar natijalarini solishtirish)', 'v2.4', 'Precision 96.1% · Recall 91.8%', '≥95% / ≥90%', true, '14.11.2026'],
    ['Matn tahlili (bayonnoma, OAV)', 'v1.7', 'F1 0.87', '≥0.85', true, '02.11.2026'],
    ['Hudud xavf prognozi', 'v3.1', 'AUC-ROC 0.83', '≥0.80', true, '20.11.2026'],
    ['Shaxs xavf balli (izohlanuvchi)', 'v1.3', 'AUC-ROC 0.79', '≥0.80', false, '05.10.2026'],
    ['Norozilik indeksi (hududiy)', 'v1.1', 'AUC-ROC 0.81', '≥0.80', true, '01.10.2026'],
    ["Guruhlarni aniqlash (Louvain + centrality)", 'v2.0', 'Modularity 0.64', '—', true, '12.11.2026']
  ];

  return {
    NOW: NOW, dstr: dstr, tstr: tstr, MONTHS: MONTHS, MLABELS: MLABELS, DAYLABELS: DAYLABELS,
    REGIONS: REGIONS, RG: RG, TYPES: TYPES, TY: TY, totals: totals, crimes: crimes, OFFICERS: OFFICERS, PRIV: PRIV,
    TSH_D: TSH_D, HOT: HOT, cityPts: cityPts, WDAYS: WDAYS, heat: heat, ANOMALIES: ANOMALIES,
    persons: persons, CATS: CATS, CASES: CASES, GROUPS: GROUPS, nodes: nodes, edges: edges, ETYPES: ETYPES,
    DZONES: DZONES, DOBJ: DOBJ, DPOINTS: DPOINTS, PF: PF, REDFLAGS: REDFLAGS, FACTORS: FACTORS,
    SOURCES: SOURCES, ERRLOG: ERRLOG, errDaily: errDaily, USERS: USERS, AUDIT: AUDIT, DOCS: DOCS, SERVERS: SERVERS, MODELS: MODELS
  };
})();
