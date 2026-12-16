/* ==========================================================================
   VAZIYAT bo'limi — kreativ sahifalar: Monitoring, Hudud xavfi,
   Norozilik indeksi, Omillar tahlili (TZ 4.2.2.1–4.2.2.4).
   Katta "hero" bloklar, kartochka lentalari, radar taqqoslash, manba teglari.
   Barcha ma'lumotlar to'qima.
   ========================================================================== */
function avgOf(a) { return a.reduce(function (s, v) { return s + v; }, 0) / (a.length || 1); }
function sitHero(o) {
  // o: { rc, visual, kicker, title, sub, pills, facts:[[k,v]], side }
  return '<section class="card shero" id="sec-' + o.id + '" style="--rc:' + o.rc + '"><div class="shero-vis">' + o.visual + '</div>' +
    '<div class="whero-main"><div class="row" style="gap:6px">' + (o.pills || '') + '</div><div class="shero-kick">' + o.kicker + '</div><h2>' + o.title + '</h2><div class="small" style="color:var(--text-2);max-width:680px">' + o.sub + '</div>' +
    '<div class="wfacts" style="grid-template-columns:repeat(' + (o.cols || 3) + ',minmax(0,1fr))">' + o.facts.map(function (f) { return '<div><span>' + f[0] + '</span><b' + (f[2] ? ' class="' + f[2] + '"' : '') + '>' + f[1] + '</b></div>'; }).join('') + '</div>' + (o.extra || '') + '</div>' +
    '<div class="whero-g">' + o.side + '</div></section>';
}
function regCar(sel, valFn, subFn, attr) {
  var list = D.REGIONS.slice().sort(function (a, b) { return valFn(b) - valFn(a); });
  return '<section class="card" id="sec-rsel"><div class="wcar">' + list.map(function (r, i) {
    var v = valFn(r), c = heatColor(v);
    return '<button class="gcard rcard ' + (r.id === sel ? 'on' : '') + '" ' + attr + '="' + r.id + '" style="--gc:' + c + '"><div class="row" style="flex-wrap:nowrap"><span class="rnum">#' + (i + 1) + '</span><b>' + esc(r.short) + '</b><span class="sp"></span><span class="rval" style="color:' + c + '">' + v + '</span></div>' + subFn(r) + '</button>';
  }).join('') + '</div></section>';
}
var RECS_SIT = {
  rate: ["Patrul kuchlarini o'choqlarga qayta taqsimlash", "Eng yuqori soatlarda ekipajlar sonini oshirish", 'shield'],
  grave: ["Og'ir jinoyatlar bo'yicha maxsus tezkor guruh", "Qidiruv ishlarini ustuvor tartibda nazoratga olish", 'target'],
  recid: ['Retsidiv profilaktikasi', "Jazoni o'tab qaytganlar bilan reintegratsiya va bandlik dasturlari", 'users'],
  yoy: ["O'sish sabablarini chuqur tahlil qilish", "Analitik guruhga oylik sharh topshirig'i", 'activity'],
  suspects: ['Gumonlanuvchilar bilan ishlash', "Xavf ro'yxatidagi natijalarni ko'rib chiqishni tezlashtirish", 'eye']
};

/* ======================= KRIMINOGEN HOLAT MONITORINGI ======================= */
var HMETA = {};
function hotMeta(h, i) {
  if (HMETA[h.name]) return HMETA[h.name];
  var R = prng(hashCode('hot' + h.name)), ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); };
  var trend = [], v = Math.max(1, Math.round(h.n / 7) - 1); for (var k = 0; k < 14; k++) { v = Math.max(0, Math.round(v + (R() - .45) * 2)); trend.push(v); }
  var peak = ri(0, 1) ? [19, 23] : [10, 14]; if (h.type === 'robbery') peak = [20, 23]; if (h.type === 'theft') peak = [10, 14];
  var hours = Array.from({ length: 24 }, function (_, x) { var inP = x >= peak[0] && x <= peak[1]; return Math.round((inP ? ri(6, 12) : x < 6 ? ri(0, 2) : ri(1, 5))); });
  var M = { i: i, risk: clamp(Math.round(h.n * 2.1 + (100 - h.cover) * 0.45), 20, 97), trend: trend, hours: hours, peak: p2(peak[0]) + ':00–' + p2(peak[1]) + ':00',
    cams: ri(6, 24), camsOk: 0, patrol: ri(1, 3) + ' ekipaj · ' + ri(4, 11) + ' daq', delta: ri(-12, 48), victims: ['Bozor sotuvchilari va xaridorlar', 'Kechki yo\'lovchilar, talabalar', 'Sayyohlar va yo\'lovchilar', 'Piyodalar, bekatdagi yo\'lovchilar', 'Yoshlar (16–25)', 'Kechki savdo nuqtalari'][i % 6],
    recs: [] };
  M.camsOk = M.cams - ri(0, 3);
  if (h.cover < 50) M.recs.push(['Patrul qamrovini oshirish', '+1 ekipaj, ' + M.peak + ' oralig\'ida', 'shield']);
  M.recs.push(['Kamera tahlilini kuchaytirish', M.camsOk + '/' + M.cams + ' kamera ishlamoqda · yuz va DRN qidiruvi', 'eye']);
  M.recs.push(['Profilaktik reyd va tushuntirish', 'Mahalla, savdo nuqtalari va transport bilan birgalikda', 'megaphone']);
  HMETA[h.name] = M; return M;
}
P.monitoring = {
  g: 'situation', title: 'Kriminogen holat monitoringi', ic: 'activity',
  sub: "Jinoyat o'choqlari, anomaliyalar, vaqt-makon korrelyatsiyasi va qisqa muddatli prognoz (TZ 4.2.2.1)",
  sections: [['mhero', 'Vaziyat'], ['hsel', "O'choqlar"], ['cmap', 'Xarita'], ['hdet', "Tanlangan o'choq"], ['anom', 'Anomaliyalar'], ['heat', 'Soat × kun'], ['corr', 'Korrelyatsiya'], ['fc', 'Prognoz'], ['ai', 'SI xulosasi']],
  render: function () {
    var sel = S.f.monTypes || {}, any = Object.keys(sel).some(function (k) { return sel[k]; });
    var period = S.f.monPeriod || '7', hi = S.f.hot == null ? 1 : S.f.hot, H = D.HOT[hi], HM = hotMeta(H, hi);
    var pts = D.cityPts.filter(function (p, i) { return (!any || sel[p.type]) && i < (period === '1' ? 40 : 150); }).map(function (p) { return { x: p.x, y: p.y, color: p.color, tip: D.TY[p.type].name + '\n' + D.WDAYS[p.day] + ', ' + p.hour + ':00' }; });
    var usedTypes = ['theft', 'robbery', 'fraud', 'drugs', 'hool', 'injury', 'cyber'];
    var corr = [['Spirtli ichimlik savdo shoxobchalari (300 m)', 0.61], ['Tungi klub va kafelar', 0.58], ['Bozorlar', 0.55], ["Jamoat transporti bekatlari", 0.48], ["Yoritilmagan ko'chalar", 0.44], ['Dorixonalar', 0.22], ['Maktablar (kunduzi)', -0.12]];
    var fc = [["Sergeli dehqon bozori", "O'g'rilik", 78, '+1 piyoda patrul, 10:00–14:00'], ['Chilonzor-9 bekati atrofi', 'Talonchilik', 74, '+1 ekipaj, 20:00–23:00'], ['Chorsu – Eski shahar', "O'g'rilik", 63, 'Kamera tahlilini kuchaytirish'], ["Yashnobod, Qo'yliq bozori", 'Bezorilik', 57, 'Dam olish kunlari profilaktik reyd'], ['Uchtepa, Farhod bozori', 'Giyohvandlik', 52, "Tezkor kuzatuv, 'zakladka' nuqtalari"]];
    var TS = D.RG.TSH, day24 = TS.daily[29], cityIdx = TS.risk, lowCov = D.HOT.filter(function (h) { return h.cover < 50; }).length;
    var hero = sitHero({ id: 'mhero', rc: heatColor(cityIdx), visual: '<div class="mini-map">' + cityMap({ labels: false, hot: D.HOT, points: D.cityPts.slice(0, 60).map(function (p) { return { x: p.x, y: p.y, r: 3, color: p.color }; }) }) + '<span class="live">' + icon('radio', 12) + ' JONLI</span></div>',
      pills: pill('Toshkent sh.', 'p-navy', true) + pill(LVL[lvl(cityIdx)].t + ' xavf', LVL[lvl(cityIdx)].p) + '<span class="pill p-gray nd">yangilandi 01.12 10:39</span>',
      kicker: 'Vaziyat markazi', title: "Shahar bo'yicha kriminogen holat", sub: "Integratsiyalangan manbalardan real vaqtda yig'ilgan hodisalar, " + D.HOT.length + " ta faol o'choq va SI prognozi bir ekranda. O'choqni tanlang — xaritada va tafsilotlarda ko'rinadi.",
      facts: [["So'nggi 24 soat", fmt(day24) + ' ta hodisa'], ["Faol o'choqlar", D.HOT.length + ' ta · ' + lowCov + ' tasida qamrov <50%', lowCov ? 't-red' : ''], ['Eng xavfli vaqt', 'Ju–Sh, 19:00–23:00'], ['Anomaliyalar', D.ANOMALIES.length + ' ta (avtomatik)'], ["O'tgan oyga nisbatan", '−4.2%', 't-green'], ['Prognoz (72 soat)', '5 nuqtada ehtimol >50%']],
      side: '<div class="small muted b" style="text-align:center">SHAHAR XAVF INDEKSI</div>' + gauge(cityIdx) + '<div class="small" style="text-align:center">' + SRCS(['CDC', '"Xavfsiz shahar"']) + '</div>' });
    var car = '<section class="card" id="sec-hsel"><div class="wcar">' + D.HOT.map(function (h, i) { var m = hotMeta(h, i), T = D.TY[h.type]; return '<button class="gcard hcard ' + (i === hi ? 'on' : '') + '" data-hot="' + i + '" style="--gc:' + heatColor(m.risk) + '"><div class="row" style="flex-wrap:nowrap"><span class="pill nd" style="background:' + T.color + ';color:#fff">' + esc(T.name) + '</span><span class="sp"></span><span class="rval" style="color:' + heatColor(m.risk) + '">' + m.risk + '</span></div><b>' + esc(h.name) + '</b>' +
      '<div class="row small" style="flex-wrap:nowrap;gap:8px"><span class="muted">' + h.n + ' hodisa / 7 kun</span><span class="sp"></span><b class="' + (m.delta > 0 ? 't-red' : 't-green') + '">' + (m.delta > 0 ? '+' : '') + m.delta + '%</b></div>' + spark(m.trend, { w: 200, h: 34, color: heatColor(m.risk), fill: 'transparent', style: 'position:static;height:34px;width:100%' }) +
      '<div class="row small" style="flex-wrap:nowrap;gap:6px"><span class="muted">Patrul</span>' + bar(h.cover, 100, h.cover < 50 ? '#E5484D' : h.cover < 65 ? '#E0A21B' : '#16A36A') + '<b>' + h.cover + '%</b></div></button>'; }).join('') + '</div></section>';
    var filt = '<section class="card"><div class="filters">' + selBox('Hudud', 'monReg', [['TSH', 'Toshkent sh.']], 'TSH') + selBox('Davr', 'monPeriod', [['1', "So'nggi 24 soat"], ['7', "So'nggi 7 kun"], ['30', "So'nggi 30 kun"]], period) + '<span class="fl-label">Turlar:</span>' +
      usedTypes.map(function (t) { var T = D.TY[t]; return '<button class="chip ' + (sel[t] ? 'on' : '') + '" data-act="monType" data-t="' + t + '"><span class="dot" style="background:' + T.color + '"></span>' + T.name + '</button>'; }).join('') + '</div></section>';
    var mapCard = card({ id: 'cmap', ic: 'map', title: "Jinoyat nuqtalari va o'choqlari", sub: pts.length + ' ta hodisa', right: '<label class="check" style="padding:6px 10px"><input type="checkbox" id="monHot"' + (S.f.monHot === false ? '' : ' checked') + '> O\'choqlar</label>', body: cityMap({ points: pts, hot: S.f.monHot === false ? [] : D.HOT, marker: [H.x, H.y] }), foot: legend(usedTypes.map(function (t) { return { c: D.TY[t].color, t: D.TY[t].name }; })) + '<span class="sp"></span>Manba: jinoyatlar bazasi (CDC), "Xavfsiz shahar" GIS' });
    var det = card({ id: 'hdet', ic: 'target', title: esc(H.name), sub: "tanlangan o'choq", right: SRCS(['"Xavfsiz shahar"', 'Patrul GPS']), body:
      '<div class="row" style="gap:16px;flex-wrap:nowrap"><div class="ring" style="--v:' + HM.risk + ';--c:' + heatColor(HM.risk) + '"><div>' + HM.risk + '</div></div><div class="grow" style="min-width:0"><div class="row" style="gap:6px">' + pill(D.TY[H.type].name, 'p-gray') + pill('Eng xavfli: ' + HM.peak, 'p-red') + '</div><div class="small muted" style="margin-top:6px">Jabrlanuvchilar: <b style="color:var(--text)">' + esc(HM.victims) + '</b></div></div></div>' +
      '<div class="hstats"><div>' + icon('eye', 15) + '<b>' + HM.camsOk + '/' + HM.cams + '</b><span>kamera</span></div><div>' + icon('car', 15) + '<b>' + esc(HM.patrol.split(' · ')[0]) + '</b><span>' + esc(HM.patrol.split(' · ')[1]) + ' yetib kelish</span></div><div>' + icon('shield', 15) + '<b>' + H.cover + '%</b><span>patrul qamrovi</span></div></div>' +
      '<div class="b small" style="margin:12px 0 2px">Soatlar kesimida (7 kun)</div>' + vbars({ labels: Array.from({ length: 24 }, function (_, x) { return p2(x); }), values: HM.hours, xEvery: 4, h: 140, color: function (v) { return v >= 6 ? '#E5484D' : '#EE6A1F'; } }) +
      '<div class="stack" style="gap:8px;margin-top:8px">' + HM.recs.map(function (r) { return '<div class="rec"><div class="a-ic green">' + icon(r[2], 14) + '</div><div><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div></div>'; }).join('') + '</div>' +
      '<button class="btn btn-pri" style="width:100%;margin-top:12px;justify-content:center" data-act="hotPlan">' + icon('send', 15) + ' Tavsiyani tuman IIBga yuborish</button>' });
    var anom = card({ id: 'anom', ic: 'zap', title: 'Anomaliyalar', sub: 'avtomatik ogohlantirish', right: SRCS(['SI modeli']), body: '<div class="wtl">' + D.ANOMALIES.map(function (a) { return '<div class="wtl-i ' + a.lvl + '" data-go="' + a.go + '" style="cursor:pointer"><div class="wtl-d"></div><div class="grow"><div class="row" style="gap:6px"><b>' + esc(a.where) + ': ' + esc(a.title) + '</b><span class="sp"></span><span class="small muted">' + a.t + '</span></div><p class="small" style="color:var(--text-2)">' + esc(a.desc) + '</p></div></div>'; }).join('') + '</div>' });
    var cov = card({ ic: 'shield', title: 'Patrul qamrovi', sub: "o'choqlarga nisbatan", right: SRCS(['Patrul GPS']), body: hbars(D.HOT.map(function (h) { return { k: h.name, v: h.cover, fv: h.cover + '%', color: h.cover < 50 ? '#E5484D' : h.cover < 65 ? '#E0A21B' : '#16A36A' }; }), { max: 100 }) + '<div class="note warn" style="margin-top:12px">' + icon('info', 16) + '<div><b>' + lowCov + ' ta o\'choq</b>da qamrov 50% dan past — kuchlarni qayta taqsimlash tavsiya etiladi.</div></div>' });
    var heat = card({ id: 'heat', ic: 'clock', title: 'Soat × hafta kuni', sub: 'Toshkent sh., 30 kun', right: SRCS(['CDC']), body: heatGrid(D.heat, D.WDAYS, Array.from({ length: 24 }, function (_, i) { return p2(i); })) + '<div class="small muted" style="margin-top:10px">Eng yuqori xavf: <b>Juma–Shanba, 19:00–23:00</b>. Patrul smenalarini moslashtirish tavsiya etiladi.</div>' });
    var corrC = card({ id: 'corr', ic: 'target', title: 'Vaqt-makon korrelyatsiyasi', sub: "infratuzilma obyektlari bilan bog'liqlik (r)", right: SRCS(['GIS', 'Soliq (savdo nuqtalari)']), body: '<div class="hbars">' + corr.map(function (c) { var neg = c[1] < 0; return '<div class="hbar"><span class="nm" title="' + esc(c[0]) + '">' + esc(c[0]) + '</span>' + bar(Math.abs(c[1]) * 100, 100, neg ? '#16A36A' : c[1] > 0.5 ? '#E5484D' : '#E0A21B') + '<span class="v">' + (neg ? '−' : '') + Math.abs(c[1]).toFixed(2) + '</span></div>'; }).join('') + '</div>' });
    var fcC = card({ id: 'fc', ic: 'sparkles', title: 'Keyingi 72 soat prognozi', sub: 'ML · tarixiy + mavsumiy omillar', right: SRCS(['SI modeli (ichki server)']), body: '<div class="fcgrid">' + fc.map(function (f, i) { return '<div class="fci"><div class="fci-n">' + (i + 1) + '</div><div class="grow" style="min-width:0"><b>' + esc(f[0]) + '</b><div class="small muted">' + esc(f[1]) + ' · ' + esc(f[3]) + '</div></div><div class="ring" style="--v:' + f[2] + ';--c:' + heatColor(f[2]) + ';width:52px;height:52px"><div style="width:40px;height:40px;font-size:13px">' + f[2] + '%</div></div></div>'; }).join('') + '</div>' });
    var ai = card({ id: 'ai', ic: 'sparkles', title: 'SI xulosasi', sub: 'Noyabr, 2026', right: '<button class="btn btn-sm btn-soft" data-act="export" data-f="PDF">Oylik hisobot</button>', body: '<ul style="margin-left:18px;display:flex;flex-direction:column;gap:8px;font-size:13.5px"><li>Toshkent sh. bo\'yicha jinoyatlar oktabrga nisbatan <b>−4.2%</b>, ammo <b>Sergeli</b> va <b>Chilonzor</b>da o\'sish kuzatildi.</li><li>Talonchiliklarning <b>62%</b>i 19:00–23:00 oralig\'ida, bekatlar atrofida 300 m radiusda.</li><li>Patrul qamrovi past bo\'lgan ' + lowCov + ' ta o\'choq aniqlandi (<b>&lt;50%</b>) — kuchlarni qayta taqsimlash tavsiya etiladi.</li><li>Giyohvandlik bo\'yicha Uchtepada yangi "hot zone" shakllanmoqda.</li></ul><div class="note" style="margin-top:12px">' + icon('info', 18) + '<div>Xulosa SI tomonidan tayyorlangan, <b>tahliliy maslahat</b> xarakterida.</div></div>' });
    return pageHead(this, exportBtns()) + hero + car + filt + '<div class="g g-21">' + mapCard + det + '</div><div class="g g-11">' + anom + cov + '</div><div class="g g-11">' + heat + corrC + '</div><div class="g g-11">' + fcC + ai + '</div>';
  },
  act: function (a, el) {
    if (a === 'monType') { var s = S.f.monTypes = S.f.monTypes || {}; s[el.dataset.t] = !s[el.dataset.t]; rerender(); return true; }
    if (a === 'hotPlan') { var h = D.HOT[S.f.hot == null ? 1 : S.f.hot]; addAudit("O'choq bo'yicha tavsiya yubordi", h.name); toast(esc(h.name) + ': tavsiyalar tuman IIBga yuborildi'); return true; }
  },
  click: function (e) { var h = e.target.closest('[data-hot]'); if (h) { S.f.hot = +h.dataset.hot; rerender(); return true; } },
  change: function (el) { if (el.id === 'monHot') { S.f.monHot = el.checked; rerender(); } if (el.id === 'monPeriod') { S.f.monPeriod = el.value; rerender(); } }
};

/* ======================= HUDUDLAR XAVFSIZLIK DARAJASI ======================= */
var RDIST = {};
function districtsOf(r) {
  if (RDIST[r.id]) return RDIST[r.id];
  var R = prng(hashCode('dist' + r.id));
  RDIST[r.id] = r.d.map(function (d) { var v = clamp(Math.round(r.risk + (R() - .5) * 34), 8, 97); return { k: d, v: v, yoy: Math.round((R() - .55) * 24), cases: Math.round(r.ytd / r.d.length * (0.6 + R() * 0.8)) }; }).sort(function (a, b) { return b.v - a.v; });
  return RDIST[r.id];
}
P['region-risk'] = {
  g: 'situation', title: 'Hududlar xavfsizlik darajasi', ic: 'gauge',
  sub: "Viloyat va tumanlar kesimida kompleks xavf indeksi (0–100) va tezkor-qidiruv ustuvorligi (TZ 4.2.2.2)",
  sections: [['rsel', 'Hududlar'], ['rhero', 'Hudud profili'], ['rmap', 'Xarita'], ['rrad', 'Respublika bilan solishtirish'], ['rtr', 'Dinamika va prognoz'], ['rdis', 'Tumanlar'], ['rrate', 'Reyting']],
  render: function () {
    var rank = D.REGIONS.slice().sort(function (a, b) { return b.risk - a.risk; });
    var r = D.RG[S.selRegion] || rank[0]; S.selRegion = r.id;
    var prTone = { 'Shoshilinch': 'p-red', 'Diqqat': 'p-amber', 'Monitoring': 'p-green' }, c = heatColor(r.risk);
    var keys = ['rate', 'grave', 'recid', 'yoy', 'suspects'], names = ["Jinoyatchilik darajasi", "Og'ir jinoyatlar ulushi", 'Retsidiv', 'Dinamika (yillik)', 'Gumonlanuvchilar zichligi'], wts = [36, 20, 22, 12, 10];
    var avgP = keys.map(function (k) { return Math.round(avgOf(D.REGIONS.map(function (x) { return x.parts[k]; }))); });
    var segs = keys.map(function (k, i) { return { label: names[i] + ' (vazn ' + wts[i] + '%)', v: Math.max(1, r.parts[k] * wts[i]), color: ['#E85A17', '#E5484D', '#8B5CF6', '#E0A21B', '#2F6BF0'][i] }; });
    var top = keys.map(function (k, i) { return { k: k, d: r.parts[k] - avgP[i] }; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 3);
    var car = regCar(r.id, function (x) { return x.risk; }, function (x) { return '<div class="row small" style="flex-wrap:nowrap;gap:6px">' + pill(x.priority, prTone[x.priority]) + '<span class="sp"></span><span class="' + (x.yoy > 0 ? 't-red' : 't-green') + ' b">' + sgn(x.yoy) + '%</span></div>' + spark(x.riskTrend, { w: 200, h: 30, color: heatColor(x.risk), fill: 'transparent', style: 'position:static;height:30px;width:100%' }); }, 'data-region');
    var hero = sitHero({ id: 'rhero', rc: c, visual: donut(segs, { size: 200, th: 26, center: r.risk, sub: 'xavf indeksi' }),
      pills: pill(r.priority, prTone[r.priority]) + '<span class="pill p-gray nd">#' + (rank.indexOf(r) + 1) + ' / 14</span><span class="pill p-gray nd">' + fmt(r.pop, 2) + ' mln aholi</span>',
      kicker: 'Hudud profili', title: esc(r.name), sub: "Indeks 5 ta tarkibiy ko'rsatkichdan vaznli yig'iladi. Diagrammadagi har bir bo'lak — ko'rsatkichning indeksga qo'shgan hissasi.",
      facts: [['Jinoyatlar (yil boshidan)', fmt(r.ytd)], ['100 ming aholiga', r.rate], ["O'tgan yilga nisbatan", sgn(r.yoy) + '%', r.yoy > 0 ? 't-red' : 't-green'], ['Ochilish darajasi', r.clear + '%'], ['Faol qidiruv ishlari', fmt(r.active)], ['Profilaktik hisobda', fmt(r.prof) + ' nafar']],
      extra: '<div class="small muted b" style="margin:14px 0 6px;text-transform:uppercase;letter-spacing:.06em">Indeksni oshirayotgan omillar</div><div class="row" style="gap:6px">' + top.map(function (t) { return '<span class="tag" style="' + (t.d > 0 ? 'background:var(--red-soft);color:var(--red);border-color:transparent' : '') + '">' + icon(t.d > 0 ? 'up' : 'down', 11) + esc(names[keys.indexOf(t.k)]) + ' ' + (t.d > 0 ? '+' : '') + t.d + '</span>'; }).join('') + '</div>',
      side: '<div class="small muted b" style="text-align:center">PROGNOZ (2 OY)</div>' + gauge(r.forecast[2]) + '<div class="small" style="text-align:center">' + r.forecast.join(' → ') + '</div>' });
    var mapC = card({ id: 'rmap', ic: 'map', title: 'Xavf indeksi xaritasi', sub: "O'zbekiston viloyatlari · hududni tanlang", right: SRCS(['CDC', 'Statistika']), body: uzMap(function (x) { return x.risk; }, { sel: r.id, small: function (x) { return x.priority; }, tip: function (x) { return 'Indeks: ' + x.risk + ' · ' + x.priority; } }), foot: '<div class="scale">0 <span class="grad"></span> 100</div><span class="sp"></span>' + legend([{ c: '#E5484D', t: 'Shoshilinch ≥70' }, { c: '#E0A21B', t: 'Diqqat 45–69' }, { c: '#16A36A', t: 'Monitoring <45' }]) });
    var rad = card({ id: 'rrad', ic: 'target', title: 'Respublika bilan solishtirish', sub: "tarkibiy ko'rsatkichlar, 0–100", right: SRCS(['IIV statistikasi']), body: radarSvg(keys.map(function (k, i) { return { k: ['Daraja', "Og'irlik", 'Retsidiv', 'Dinamika', 'Gumonlanuvchilar'][i], base: avgP[i], cur: r.parts[k] }; }), c) + legend([{ c: '#94A3B8', t: "Respublika o'rtachasi", line: 1 }, { c: c, t: r.short, line: 1 }]) +
      '<div class="stack" style="gap:8px;margin-top:12px">' + top.filter(function (t) { return t.d > 0; }).slice(0, 2).map(function (t) { var x = RECS_SIT[t.k]; return '<div class="rec"><div class="a-ic green">' + icon(x[2], 14) + '</div><div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div></div>'; }).join('') + '</div>' });
    var tr = card({ id: 'rtr', ic: 'activity', title: 'Xavf indeksi dinamikasi', sub: r.short + ' · 12 oy + 2 oy prognoz (ML)', right: legend([{ c: '#EE6A1F', t: esc(r.short), line: 1 }, { c: '#94A3B8', t: "Respublika o'rtachasi", line: 1 }]), body: lineChart({ labels: D.MLABELS.concat(['Dek', 'Yan']), h: 240, forecastFrom: 11, min: 0, max: 100, series: [{ name: r.short, values: r.riskTrend.concat(r.forecast.slice(1)), color: '#EE6A1F', dots: 1 }, { name: "O'rtacha", values: D.MLABELS.map(function (_, i) { return Math.round(mean(D.REGIONS.map(function (x) { return x.riskTrend[i]; }))); }).concat([null, null]), color: '#94A3B8', dash: '5 5', width: 2 }] }) });
    var dist = districtsOf(r);
    var dis = card({ id: 'rdis', ic: 'layers', title: 'Tumanlar kesimida', sub: r.d.length + ' ta tuman/shahar', right: SRCS(['CDC']), body: '<div class="dgrid">' + dist.map(function (d) { var dc = heatColor(d.v); return '<div class="dtile" style="--gc:' + dc + '"><div class="row" style="flex-wrap:nowrap"><b>' + esc(d.k) + '</b><span class="sp"></span><span class="rval" style="color:' + dc + ';font-size:18px">' + d.v + '</span></div>' + bar(d.v, 100, dc) + '<div class="row small muted" style="flex-wrap:nowrap"><span>' + fmt(d.cases) + ' jinoyat</span><span class="sp"></span><b class="' + (d.yoy > 0 ? 't-red' : 't-green') + '">' + (d.yoy > 0 ? '+' : '') + d.yoy + '%</b></div></div>'; }).join('') + '</div>' });
    var rate = card({ id: 'rrate', ic: 'list', title: 'Hududlar reytingi', flush: 1, body: table([{ t: '#' }, { t: 'Hudud' }, { t: 'Xavf indeksi', w: '22%' }, { t: 'Ustuvorlik' }, { t: '100 ming aholiga', num: 1 }, { t: "O'zgarish", num: 1 }, { t: 'Ochilish', num: 1 }, { t: '12 oy trend' }],
      rank.map(function (x, i) { return '<tr class="click ' + (x.id === r.id ? 'sel' : '') + '" data-region="' + x.id + '"><td class="muted b">' + (i + 1) + '</td><td><b>' + esc(x.short) + '</b></td><td>' + riskBar(x.risk) + '</td><td>' + pill(x.priority, prTone[x.priority]) + '</td><td class="num">' + x.rate + '</td><td class="num ' + (x.yoy > 0 ? 't-red' : 't-green') + '">' + sgn(x.yoy) + '%</td><td class="num">' + x.clear + '%</td><td>' + inlineSpark(x.riskTrend, heatColor(x.risk)) + '</td></tr>'; })) });
    return pageHead(this, exportBtns()) + car + hero + '<div class="g g-21">' + mapC + rad + '</div><div class="g g-11">' + tr + dis + '</div>' + rate;
  },
  click: function (e) { var t = e.target.closest('[data-region]'); if (t) { S.selRegion = t.dataset.region; rerender(); return true; } }
};

/* ======================= OMMAVIY NOROZILIKLAR EHTIMOLI ======================= */
var PTOP = {};
function protestTopics(r) {
  if (PTOP[r.id]) return PTOP[r.id];
  var R = prng(hashCode('pt' + r.id)), base = [['Kommunal (gaz, elektr, suv)', 2], ['Narxlar va tariflar', 3], ['Ish va maosh', 0], ["Yo'l va transport", 4], ["Ta'lim va tibbiyot", 0]];
  PTOP[r.id] = base.map(function (b) { var lvl2 = r.pf[b[1]]; return { k: b[0], v: Math.round(lvl2 * (0.6 + R() * 0.7)), neg: clamp(Math.round(lvl2 * 0.8 + (R() - .5) * 20), 8, 92), x: (1 + R() * (lvl2 > 70 ? 8 : 2)).toFixed(1) }; }).sort(function (a, b) { return b.v - a.v; });
  return PTOP[r.id];
}
P.protest = {
  g: 'situation', title: 'Ommaviy noroziliklar ehtimoli', ic: 'megaphone',
  sub: "Ijtimoiy-iqtisodiy, kommunal va axborot signallari asosida hududiy ehtimollik indeksi (TZ 4.2.2.3)",
  sections: [['rsel', 'Hududlar'], ['phero', 'Hudud profili'], ['pmap', 'Indeks xaritasi'], ['prad', 'Omillar'], ['pdyn', 'Dinamika'], ['pflags', 'Trigger hodisalar'], ['ptop', 'Ijtimoiy kayfiyat'], ['ptbl', 'Hududlar']],
  render: function () {
    var th = S.f.pth || 65, r = D.RG[S.selPRegion || 'FAR']; S.selPRegion = r.id;
    var over = D.REGIONS.filter(function (x) { return x.protest >= th; });
    var lv = function (v) { return v >= 67 ? ['Yuqori', 'p-red'] : v >= 34 ? ["O'rta", 'p-amber'] : ['Past', 'p-green']; };
    var cols = ['#E85A17', '#8B5CF6', '#E5484D', '#E0A21B', '#2F6BF0', '#14A39A'], c = heatColor(r.protest);
    var avgPf = D.PF.map(function (_, i) { return Math.round(avgOf(D.REGIONS.map(function (x) { return x.pf[i]; }))); });
    var mi = r.pf.indexOf(Math.max.apply(0, r.pf)), flags = D.REDFLAGS.filter(function (f) { return f.r === r.id; }), others = D.REDFLAGS.filter(function (f) { return f.r !== r.id; });
    var car = regCar(r.id, function (x) { return x.protest; }, function (x) { return '<div class="row small" style="flex-wrap:nowrap;gap:6px">' + pill(lv(x.protest)[0], lv(x.protest)[1]) + '<span class="sp"></span><span class="' + (x.protest7 > 0 ? 't-red' : 't-green') + ' b">' + (x.protest7 > 0 ? '+' : '') + x.protest7 + ' / 7 kun</span></div>' + spark(x.protestW, { w: 200, h: 30, color: heatColor(x.protest), fill: 'transparent', style: 'position:static;height:30px;width:100%' }) + (x.protest >= th ? '<div class="small b t-red">' + icon('alert', 12) + ' chegaradan yuqori</div>' : ''); }, 'data-region');
    var hero = sitHero({ id: 'phero', rc: c, visual: donut(D.PF.map(function (f, i) { return { label: f.k + ' (vazn ' + f.w + ')', v: Math.max(1, r.pf[i] * f.w), color: cols[i] }; }), { size: 200, th: 26, center: r.protest, sub: 'ehtimollik indeksi' }),
      pills: pill(lv(r.protest)[0] + ' ehtimol', lv(r.protest)[1]) + (r.protest >= th ? pill('Ogohlantirish yuborilgan', 'p-red') : pill('Chegaradan past', 'p-green')) + '<span class="pill p-gray nd">Model v1.1 · AUC 0.81</span>',
      kicker: 'Hududiy signal', title: esc(r.name), sub: "Faqat hududiy, agregatsiyalangan ko'rsatkichlar. Diagrammada har bir omil guruhining indeksga hissasi ko'rsatilgan.",
      facts: [['Asosiy omil', esc(D.PF[mi].k) + ' (' + r.pf[mi] + ')', 't-red'], ["7 kunlik o'zgarish", (r.protest7 > 0 ? '+' : '') + r.protest7, r.protest7 > 0 ? 't-red' : 't-green'], ['Trigger hodisalar', flags.length + ' ta (30 kun)'], ["Respublika o'rtachasi", Math.round(avgOf(D.REGIONS.map(function (x) { return x.protest; })))], ['Ogohlantirish chegarasi', th], ['Chegaradan yuqori hududlar', over.length + ' ta', over.length ? 't-red' : '']],
      side: '<div class="small muted b" style="text-align:center">EHTIMOLLIK INDEKSI</div>' + gauge(r.protest) + '<div class="small" style="text-align:center">' + SRCS(['OSINT', 'Statistika']) + '</div>' });
    var mapC = card({ id: 'pmap', ic: 'map', title: 'Ehtimollik indeksi', sub: '0–100 · hududni tanlang', body: tileMap(function (x) { return x.protest; }, { sel: r.id, small: function (x) { return (x.protest7 >= 0 ? '+' : '') + x.protest7 + ' / 7 kun'; }, tip: function (x) { return 'Indeks: ' + x.protest + ' (' + lv(x.protest)[0] + ')'; } }), foot: '<div class="scale">Past (0–33) <span class="grad"></span> Yuqori (67–100)</div>' });
    var rad = card({ id: 'prad', ic: 'layers', title: esc(r.short) + ': omillar', sub: "respublika o'rtachasi bilan", right: SRCS(['Statistika', 'Energetika', 'OSINT']), body: radarSvg(D.PF.map(function (f, i) { return { k: ['Iqtisod', 'Kayfiyat', 'Kommunal', 'Narxlar', "Ma'muriy", 'Tarixiy'][i], base: avgPf[i], cur: r.pf[i] }; }), c) + legend([{ c: '#94A3B8', t: "Respublika o'rtachasi", line: 1 }, { c: c, t: r.short, line: 1 }]) +
      '<div style="margin-top:12px">' + hbars(D.PF.map(function (f, i) { return { k: f.k, v: r.pf[i], fv: r.pf[i] + '', sub: '×' + f.w, color: heatColor(r.pf[i]), tip: f.d }; }), { max: 100 }) + '</div>' });
    var dyn = card({ id: 'pdyn', ic: 'activity', title: 'Haftalik dinamika', sub: esc(r.short) + ' · 12 hafta', body: lineChart({ labels: Array.from({ length: 12 }, function (_, i) { return (i - 11 === 0 ? 'Joriy' : (i - 11) + ' h'); }), h: 240, min: 0, max: 100, threshold: th, series: [{ name: 'Indeks', values: r.protestW, color: '#E85A17', dots: 1 }, { name: "O'rtacha", values: D.REGIONS[0].protestW.map(function (_, i) { return Math.round(avgOf(D.REGIONS.map(function (x) { return x.protestW[i]; }))); }), color: '#94A3B8', dash: '5 5', width: 2 }] }) });
    var fl = card({ id: 'pflags', ic: 'flame', title: 'Trigger hodisalar', sub: 'red flags', right: SRCS(['Energetika', 'Narx monitoringi', 'Bandlik']), body: '<div class="wtl">' + flags.concat(others).map(function (f) { return '<div class="wtl-i ' + f.lvl + '" data-region="' + f.r + '" style="cursor:pointer;' + (f.r === r.id ? '' : 'opacity:.75') + '"><div class="wtl-d"></div><div class="grow"><div class="row" style="gap:6px"><span class="pill p-gray nd">' + esc(D.RG[f.r].short) + '</span><b>' + esc(f.title) + '</b><span class="sp"></span><span class="small muted">' + f.t + '</span></div><p class="small" style="color:var(--text-2)">' + esc(f.d) + '</p></div></div>'; }).join('') + '</div>' });
    var tp = protestTopics(r);
    var top = card({ id: 'ptop', ic: 'msg', title: 'Ijtimoiy kayfiyat', sub: 'OAV va ochiq tarmoqlardagi mavzular · agregatsiyalangan', right: SRCS(['OSINT segmenti']), body: '<div class="topics">' + tp.map(function (t) { return '<div class="topic"><div class="row small" style="flex-wrap:nowrap"><b>' + esc(t.k) + '</b><span class="sp"></span><span class="muted">tarqalish ' + t.x + '×</span></div><div class="tone"><i style="width:' + t.neg + '%;background:#E5484D"></i><i style="width:' + (100 - t.neg) + '%;background:#16A36A"></i></div><div class="row small muted" style="flex-wrap:nowrap"><span>salbiy ' + t.neg + '%</span><span class="sp"></span><span>' + fmt(t.v * 37) + ' ta xabar</span></div></div>'; }).join('') + '</div>' +
      '<div class="b small" style="margin:14px 0 8px">Tavsiya etilgan choralar</div><div class="stack" style="gap:8px">' + [['Mas\'ul idoralar bilan muvofiqlashtirish', D.PF[mi].k + ' bo\'yicha hokimlik va xizmatlar bilan', 'users'], ['Ochiq tushuntirish ishlari', 'Mahalla yig\'inlari, rasmiy kanallarda aniq ma\'lumot', 'megaphone'], ['Monitoringni kuchaytirish', '72 soat davomida kunlik sharh', 'eye']].map(function (x) { return '<div class="rec"><div class="a-ic green">' + icon(x[2], 14) + '</div><div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div></div>'; }).join('') + '</div>' });
    var tbl = card({ id: 'ptbl', ic: 'list', title: 'Hududlar kesimida', flush: 1, body: table([{ t: 'Hudud' }, { t: 'Indeks', w: '24%' }, { t: 'Daraja' }, { t: '7 kun', num: 1 }, { t: 'Asosiy omil' }, { t: '12 hafta' }, { t: 'Ogohlantirish' }],
      D.REGIONS.slice().sort(function (a, b) { return b.protest - a.protest; }).map(function (x) { var m2 = x.pf.indexOf(Math.max.apply(0, x.pf)); return '<tr class="click ' + (x.id === r.id ? 'sel' : '') + '" data-region="' + x.id + '"><td><b>' + esc(x.short) + '</b></td><td>' + riskBar(x.protest) + '</td><td>' + pill(lv(x.protest)[0], lv(x.protest)[1]) + '</td><td class="num ' + (x.protest7 > 0 ? 't-red' : 't-green') + '">' + (x.protest7 > 0 ? '+' : '') + x.protest7 + '</td><td class="small">' + esc(D.PF[m2].k) + '</td><td>' + inlineSpark(x.protestW, heatColor(x.protest)) + '</td><td>' + (x.protest >= th ? pill('Yuborildi', 'p-red') : '<span class="muted small">—</span>') + '</td></tr>'; })) });
    return pageHead(this, exportBtns()) +
      '<div class="note">' + icon('shield', 18) + '<div>Modul faqat <b>hududiy, agregatsiyalangan</b> ko\'rsatkichlar bilan ishlaydi — alohida fuqarolar profillanmaydi. Natija mas\'ul xodimlar uchun tahliliy signal hisoblanadi.</div></div>' +
      '<section class="card"><div class="filters"><span class="fl-label">Ogohlantirish chegarasi:</span><input type="range" class="range" id="pth" min="40" max="90" value="' + th + '" style="width:220px"><b id="pthV" style="min-width:28px">' + th + '</b><span class="pill ' + (over.length ? 'p-red' : 'p-green') + '">' + over.length + ' ta hudud chegaradan yuqori</span><span class="sp"></span><span class="muted small">Model: v1.1 · har chorakda qayta o\'qitiladi · AUC 0.81</span></div></section>' +
      car + hero + '<div class="g g-21">' + mapC + rad + '</div><div class="g g-11">' + dyn + fl + '</div>' + top + tbl;
  },
  input: function (el) { if (el.id === 'pth') document.getElementById('pthV').textContent = el.value; },
  change: function (el) { if (el.id === 'pth') { S.f.pth = +el.value; rerender(); } },
  click: function (e) { var t = e.target.closest('[data-region]'); if (t) { S.selPRegion = t.dataset.region; rerender(); return true; } }
};

/* ======================= OMILLAR TAHLILI ======================= */
var F_IC = ['users', 'pill', 'shield', 'route', 'grid', 'users', 'user', 'db'];
var F_SRC = ['Bandlik vazirligi', "Sog'liqni saqlash (narkologiya)", 'Profilaktika reestri', 'Migratsiya (E-mehmon)', 'Statistika', 'FHDYo (ajrim)', 'Statistika', 'Soliq / Statistika'];
var FVALS = {};
function factorVals(k) {
  if (FVALS[k]) return FVALS[k];
  var f = D.FACTORS[k], R = prng(hashCode('fv' + k)), rates = D.REGIONS.map(function (x) { return x.rate; }), m = avgOf(rates), sd = Math.sqrt(avgOf(rates.map(function (v) { return (v - m) * (v - m); }))) || 1;
  var scale = [1, 60, 2.2, 8, 140, 25, 6, 600][k], mid = [7.5, 180, 4.5, 40, 300, 160, 31, 3800][k];
  FVALS[k] = D.REGIONS.map(function (x) { var z = (x.rate - m) / sd; var v = mid + scale * (z * f.r + (R() - .5) * 2 * (1 - Math.abs(f.r))); return +(Math.max(0.1, v)).toFixed(k === 2 || k === 0 ? 1 : 0); });
  return FVALS[k];
}
P.factors = {
  g: 'situation', title: 'Jinoyat omillari tahlili', ic: 'scale',
  sub: "Korrelyatsiya va ko'p omilli regressiya: jinoyatchilikka ta'sir qiluvchi asosiy omillarni aniqlash (TZ 4.2.2.4)",
  sections: [['fhero', 'Asosiy xulosa'], ['fcards', 'Omillar'], ['corr', 'Korrelyatsiya'], ['reg', 'Regressiya modeli'], ['sc', 'Tarqalish diagrammasi'], ['wi', 'Ssenariy tahlili']],
  render: function () {
    var r = D.RG[S.f.wiReg || 'TSH'], fk = S.f.fsel == null ? 0 : S.f.fsel, F = D.FACTORS[fk];
    var sorted = D.FACTORS.slice().sort(function (a, b) { return Math.abs(b.b) - Math.abs(a.b); }), lead = sorted[0];
    var sig = function (f) { return f.p.indexOf('<') === 0 || parseFloat(f.p) < 0.05; };
    var hero = sitHero({ id: 'fhero', rc: '#8B5CF6', visual: '<div class="fbig"><div class="fbig-ic">' + icon(F_IC[D.FACTORS.indexOf(lead)], 46) + '</div><div class="fbig-v">β ' + (lead.b > 0 ? '+' : '') + lead.b.toFixed(2) + '</div><div class="fbig-l">eng kuchli omil</div></div>',
      pills: pill('Regressiya v2.3', 'p-purple') + pill(D.FACTORS.filter(sig).length + ' ta ahamiyatli omil', 'p-green') + '<span class="pill p-gray nd">14 hudud × 36 oy</span>',
      kicker: 'Asosiy xulosa', title: esc(lead.k) + ' — jinoyatchilikka eng kuchli ta\'sir', sub: "Ishsizlik 1 standart og'ishga oshsa, jinoyatchilik darajasi o'rtacha <b>" + Math.round(lead.b * 100) + "%</b> ga oshadi (boshqa omillar o'zgarmagan holda). Teskari ta'sir — o'rtacha daromad: daromad oshishi bilan jinoyatchilik kamayadi.",
      facts: [['Model aniqligi (R²)', '0.71'], ['O\'rtacha xato (MAPE)', '6.8%'], ['Kuzatuvlar', '504'], ['Ikkinchi omil', esc(sorted[1].k)], ['Teskari omil', "O'rtacha daromad (β −0.15)", 't-green'], ['Oxirgi qayta o\'qitish', '20.11.2026']],
      side: '<div class="small muted b" style="text-align:center">TUSHUNTIRILGAN DISPERSIYA</div><div class="ring" style="--v:71;--c:#8B5CF6;width:130px;height:130px;margin:6px auto"><div style="width:102px;height:102px;font-size:28px">71%</div></div><div class="small" style="text-align:center">' + SRCS(['Statistika', 'CDC']) + '</div>' });
    var cards = '<div class="fcards" id="sec-fcards">' + D.FACTORS.map(function (f, k) { var neg = f.r < 0, col = neg ? '#16A36A' : f.r > 0.5 ? '#E5484D' : '#E0A21B', vals = factorVals(k); return '<button class="fcard ' + (k === fk ? 'on' : '') + '" data-fsel="' + k + '" style="--gc:' + col + '"><div class="row" style="flex-wrap:nowrap;gap:8px"><div class="lbl-ic" style="background:color-mix(in srgb,' + col + ' 14%,transparent);color:' + col + '">' + icon(F_IC[k], 16) + '</div><b class="small" style="text-align:left">' + esc(f.k) + '</b></div>' +
      '<div class="row" style="flex-wrap:nowrap;align-items:flex-end"><div><div class="fc-v" style="color:' + col + '">' + (neg ? '−' : '+') + Math.abs(f.r).toFixed(2) + '</div><div class="small muted">korrelyatsiya r</div></div><span class="sp"></span><div style="text-align:right"><b>β ' + (f.b > 0 ? '+' : '') + f.b.toFixed(2) + '</b><div>' + (sig(f) ? pill('p ' + f.p, 'p-green') : pill('p ' + f.p, 'p-gray')) + '</div></div></div>' +
      spark(vals.slice().sort(function (a, b) { return a - b; }), { w: 200, h: 26, color: col, fill: 'transparent', style: 'position:static;height:26px;width:100%' }) + '<div class="small muted" style="text-align:left">' + icon('db', 11) + ' ' + esc(F_SRC[k]) + '</div></button>'; }).join('') + '</div>';
    var corr = card({ id: 'corr', ic: 'target', title: 'Korrelyatsiya koeffitsiyentlari', sub: "jinoyatlar (100 ming aholiga) bilan · Pearson r", body: '<div class="hbars">' + D.FACTORS.map(function (f) { var neg = f.r < 0; return '<div class="hbar" style="grid-template-columns:minmax(150px,1.4fr) minmax(0,2fr) auto"><span class="nm" title="' + esc(f.k) + '">' + esc(f.k) + '</span><div style="display:grid;grid-template-columns:1fr 1fr;gap:2px"><div class="bar" style="direction:rtl">' + (neg ? '<i style="width:' + Math.abs(f.r) * 100 + '%;background:#16A36A"></i>' : '') + '</div><div class="bar">' + (!neg ? '<i style="width:' + f.r * 100 + '%;background:' + (f.r > 0.5 ? '#E5484D' : '#E0A21B') + '"></i>' : '') + '</div></div><span class="v">' + (neg ? '−' : '+') + Math.abs(f.r).toFixed(2) + '</span></div>'; }).join('') + '</div><div class="small muted" style="margin-top:12px">Manfiy — teskari bog\'liqlik (omil oshsa, jinoyatchilik kamayadi).</div>' });
    var reg = card({ id: 'reg', ic: 'cpu', title: "Ko'p omilli regressiya", sub: 'v2.3 · 14 hudud × 36 oy', body: table([{ t: 'Omil' }, { t: 'β (standart.)', num: 1 }, { t: "Ta'sir", w: '26%' }, { t: 'p-qiymat', num: 1 }, { t: 'Ahamiyati' }], sorted.map(function (f) { var neg = f.b < 0; return '<tr class="click" data-fsel="' + D.FACTORS.indexOf(f) + '"><td>' + esc(f.k) + '</td><td class="num b">' + (f.b > 0 ? '+' : '') + f.b.toFixed(2) + '</td><td>' + bar(Math.abs(f.b) * 240, 100, neg ? '#16A36A' : '#8B5CF6') + '</td><td class="num">' + f.p + '</td><td>' + (sig(f) ? pill('Ahamiyatli', 'p-green') : pill('Ahamiyatsiz', 'p-gray')) + '</td></tr>'; })) });
    var xs = factorVals(fk);
    var sc = card({ id: 'sc', ic: 'activity', title: esc(F.k) + ' va jinoyatchilik', sub: "14 hudud · omilni yuqoridagi kartochkalardan tanlang", right: SRCS([F_SRC[fk], 'CDC']), body: scatter({ xl: F.k, yl: '100 ming aholiga jinoyat', pts: D.REGIONS.map(function (x, i) { return { x: xs[i], y: x.rate, label: x.short.replace("Qoraqalpog'iston", 'QQR'), color: heatColor(x.risk) }; }) }) });
    var wi = card({ id: 'wi', ic: 'sliders', title: '"Agar shunday bo\'lsa?" tahlili', sub: 'omil koeffitsiyentlarini o\'zgartiring', right: '<select class="inp" id="wiReg" style="width:auto;padding:6px 32px 6px 10px">' + D.REGIONS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === r.id ? ' selected' : '') + '>' + esc(x.short) + '</option>'; }).join('') + '</select>', body:
      D.FACTORS.slice(0, 5).concat([D.FACTORS[7]]).map(function (f) { var k = D.FACTORS.indexOf(f); return '<div class="field" style="margin-bottom:10px"><label style="justify-content:space-between"><span>' + icon(F_IC[k], 13) + ' ' + esc(f.k) + '</span><b id="wiv' + k + '">0%</b></label><input type="range" class="range" data-wf="' + k + '" min="-30" max="30" value="0"></div>'; }).join('') +
      '<div class="row" style="margin-top:14px;padding:14px;border-radius:14px;background:var(--card-2);border:1px solid var(--line)"><div><div class="small muted">Joriy daraja</div><div class="big-num" style="font-size:30px">' + r.rate + '</div></div>' + icon('chevR', 22, 'muted') + '<div><div class="small muted">Prognoz</div><div class="big-num" style="font-size:30px" id="wiOut">' + r.rate + '</div></div><div class="sp"></div><div style="text-align:right"><div class="small muted">Yillik ta\'sir</div><div class="b" id="wiAbs" style="font-size:18px">0 ta</div></div></div>' });
    return pageHead(this, exportBtns()) + hero + cards + '<div class="g g-11">' + corr + reg + '</div><div class="g g-11">' + sc + wi + '</div>' +
      '<div class="note">' + icon('info', 18) + '<div>Korrelyatsiya sabab-oqibatni isbotlamaydi: natijalar <b>profilaktik siyosatni rejalashtirish</b> uchun tahliliy asos, alohida shaxslarga nisbatan qo\'llanilmaydi.</div></div>';
  },
  click: function (e) { var f = e.target.closest('[data-fsel]'); if (f) { S.f.fsel = +f.dataset.fsel; rerender(); return true; } },
  input: function (el) {
    if (el.dataset.wf == null) return; var r = D.RG[S.f.wiReg || 'TSH'], tot = 0;
    document.querySelectorAll('[data-wf]').forEach(function (s) { var k = +s.dataset.wf, v = +s.value; document.getElementById('wiv' + k).textContent = (v > 0 ? '+' : '') + v + '%'; tot += D.FACTORS[k].b * v / 100; });
    var nv = Math.round(r.rate * (1 + tot)), out = document.getElementById('wiOut'); out.textContent = nv; out.style.color = nv > r.rate ? 'var(--red)' : nv < r.rate ? 'var(--green)' : '';
    var abs = Math.round((nv - r.rate) * r.pop * 10); document.getElementById('wiAbs').textContent = (abs > 0 ? '+' : '') + fmt(abs) + ' ta';
  },
  change: function (el) { if (el.id === 'wiReg') { S.f.wiReg = el.value; rerender(); } }
};
