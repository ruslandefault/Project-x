/* ==========================================================================
   Sahifalar (1-qism): Bosh sahifa, Kiritish, Kriminogen vaziyat
   ========================================================================== */
var P = window.P = window.P || {};
var mean = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; };
var STATUS_TONE = { "Ro'yxatga olindi": 'p-blue', 'Aniqlov': 'p-amber', 'Tergovga uzatildi': 'p-purple', 'Ochildi': 'p-green' };
var PRIV_TONE = { 'Ochiq': 'p-gray', 'Faqat xizmat uchun': 'p-amber', 'Maxfiy': 'p-red' };
function regOpts(all) { return (all ? [['ALL', 'Respublika']] : []).concat(D.REGIONS.map(function (r) { return [r.id, r.short]; })); }
function exportBtns() { return '<button class="btn" data-act="export" data-f="Excel">' + icon('download', 16) + ' Excel</button><button class="btn btn-pri" data-act="export" data-f="PDF">' + icon('download', 16) + ' Eksport</button>'; }
function crimeRow(c, hl) {
  var t = D.TY[c.type];
  var acc = crimeAccess(c);
  return '<tr class="click' + (hl ? ' sel' : '') + (acc.ok ? '' : ' locked') + '" data-crime="' + c.id + '"' + (acc.ok ? ' data-tip="Ish jildini ochish"' : ' data-tip="' + esc(acc.why) + '"') + '><td><span class="mono">' + (acc.ok ? '' : icon('lock', 12) + ' ') + c.id + '</span></td><td class="nowrap">' + c.date + ' <b>' + c.time + '</b></td><td>' + esc(D.RG[c.region].short) + '<span class="muted small"> · ' + esc(c.district) + '</span></td>' +
    '<td><span class="row" style="gap:8px;flex-wrap:nowrap"><i style="width:8px;height:8px;border-radius:50%;background:' + t.color + ';flex:none"></i>' + esc(t.name) + ' <span class="muted small">' + t.art + '</span></span></td><td>' + pill(c.status, STATUS_TONE[c.status]) + '</td><td>' + pill(c.priv, PRIV_TONE[c.priv], true) + '</td><td class="muted small nowrap">' + esc(c.officer) + '</td></tr>';
}
var CRIME_COLS = [{ t: 'ID' }, { t: 'Sana / vaqt' }, { t: 'Hudud' }, { t: 'Jinoyat turi' }, { t: 'Holat' }, { t: 'Maxfiylik' }, { t: 'Xodim' }];

/* ---------------- BOSH SAHIFA: filtrlar (davr × hudud × yo'nalish) ---------------- */
var DASH_PERIODS = [['d30', "So'nggi 30 kun", "so'nggi 30 kun"], ['d7', "So'nggi 7 kun", "so'nggi 7 kun"], ['y', '2026 yil', 'yil boshidan']];
// Yo'nalish → jinoyat turlari (null — barchasi); ochilish darajasiga tuzatish (p.p.)
var DASH_DIRS = [['Barchasi', null], ["Og'ir jinoyatlar", ['murder', 'assault', 'robbery', 'injury', 'traffic']], ['Uyushgan', ['bribe', 'drugs', 'assault', 'robbery', 'fraud']], ['Kiber', ['cyber', 'fraud']], ['Giyohvandlik', ['drugs']]];
var DASH_CLR = [0, 6.4, -3.9, -14.6, 9.1];
var DASH_ANOM_TY = ['theft', 'robbery', 'hool', 'drugs'];
function dnoise(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233 + 1.7) * 43758.5453; return x - Math.floor(x); }
function sumArr(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
function dashFilter() {
  var reg = S.f.dashReg || 'ALL', R = reg === 'ALL' ? null : D.RG[reg], chip = S.f.dashChip || 0, period = S.f.dashPeriod || 'd30';
  var P0 = DASH_PERIODS.filter(function (p) { return p[0] === period; })[0] || DASH_PERIODS[0]; period = P0[0];
  var regs = R ? [R] : D.REGIONS, ri = R ? D.REGIONS.indexOf(R) : 99;
  var types = DASH_DIRS[chip] ? DASH_DIRS[chip][1] : null; if (!DASH_DIRS[chip]) chip = 0;
  var share = types ? sumArr(types.map(function (t) { return D.TY[t].w; })) / sumArr(D.TYPES.map(function (t) { return t.w; })) : 1;
  var ytd = R ? R.ytd : D.totals.ytd, pop = sumArr(regs.map(function (r) { return r.ytd; }));
  var yoy = sumArr(regs.map(function (r) { return r.yoy * r.ytd; })) / pop, clearRate = sumArr(regs.map(function (r) { return r.clear * r.ytd; })) / pop + DASH_CLR[chip];
  var base, labels;
  if (period === 'y') { labels = D.MLABELS.slice(1); base = labels.map(function (_, i) { return sumArr(regs.map(function (r) { return r.monthly[i + 1]; })); }); }
  else { var days = period === 'd7' ? 7 : 30; labels = D.DAYLABELS.slice(-days); base = (R ? R.daily : D.totals.daily).slice(-days); }
  var off = period === 'y' ? 40 : 30 - base.length;
  var series = base.map(function (v, i) { return Math.max(0, Math.round(v * share * (chip ? 0.85 + 0.3 * dnoise(i + off, chip * 7 + ri) : 1))); });
  var ly = series.map(function (v, i) { return Math.round(v / (1 + yoy / 100) * (0.92 + 0.16 * dnoise(i + off, 31 + chip + ri))); });
  var clr = series.map(function (v, i) { return Math.round(v * clamp(clearRate, 20, 97) / 100 * (period === 'y' ? 0.98 + 0.04 * dnoise(i, 53 + ri) : 0.9 + 0.2 * dnoise(i + off, 53 + chip + ri))); });
  // Jinoyat turlari: yil boshidagi taqsimot → tanlangan hudud, davr va yo'nalishga
  // (turlar yig'indisi dinamika jami bilan bir xil bo'lishi uchun me'yorlanadi)
  var raw = D.totals.byType.filter(function (t) { return !types || types.indexOf(t.id) >= 0; }).map(function (t, i) { return { id: t.id, name: t.name, color: t.color, w: t.n * (R ? 0.85 + 0.3 * dnoise(i, ri + 11) : 1) }; });
  var target = sumArr(series), rawSum = sumArr(raw.map(function (t) { return t.w; })) || 1;
  var byType = raw.map(function (t) { return { id: t.id, name: t.name, color: t.color, n: Math.round(t.w / rawSum * target) }; }).filter(function (t) { return t.n > 0; }).sort(function (a, b) { return b.n - a.n; });
  if (byType.length) byType[0].n += target - sumArr(byType.map(function (t) { return t.n; })); // yaxlitlash qoldig'i
  return { reg: reg, R: R, ri: ri, chip: chip, types: types, share: share, period: period, plabel: P0[2], labels: labels, xEvery: period === 'd30' ? 4 : 1, series: series, ly: ly, clr: clr, byType: byType, typeTotal: sumArr(byType.map(function (t) { return t.n; })), ytd: ytd };
}

/* ---------------- BOSH SAHIFA ---------------- */
P.dashboard = {
  g: 'home', title: 'Umumiy holat', ic: 'grid',
  sub: "Tezkor-qidiruv faoliyati bo'yicha umumiy holat, asosiy ko'rsatkichlar va SI ogohlantirishlari · real vaqtda yangilanadi",
  sections: [['kpi', 'Asosiy raqamlar'], ['map', 'Hududlar xaritasi'], ['types', 'Jinoyat turlari'], ['alerts', 'Ogohlantirishlar'], ['feed', "So'nggi hodisalar"]],
  render: function () {
    var F = dashFilter(), R = F.R, reg = F.reg, chip = F.chip;
    var pend = D.persons.filter(function (p) { return p.status === 'pending' && p.score >= 60 && (!R || p.region === reg); }).length;
    var anom = D.ANOMALIES.filter(function (a, i) { return (!R || reg === 'TSH') && (!F.types || F.types.indexOf(DASH_ANOM_TY[i]) >= 0); });
    var okSrc = D.SOURCES.filter(function (s) { return s.status === 'ok'; }).length;
    var metric = S.f.dashMetric || 'risk', tmMode = metric === 'tm' && typeof DASH_TM !== 'undefined', mk = metric === 'rate' || metric === 'clear' ? metric : 'risk';
    var mapVal = D.REGIONS.map(function (r, i) {
      var j = F.chip ? 0.86 + 0.28 * dnoise(i, chip) : 1;
      return mk === 'risk' ? clamp(Math.round(r.risk * j), 5, 99) : mk === 'rate' ? Math.round(r.rate * F.share * j) : +clamp(r.clear + DASH_CLR[chip] + (j - 1) * 10, 30, 98).toFixed(1);
    });
    var mvMin = Math.min.apply(0, mapVal), mvMax = Math.max.apply(0, mapVal), mv = function (r) { return mapVal[D.REGIONS.indexOf(r)]; }, mnorm = function (v) { return (v - mvMin) / (mvMax - mvMin || 1) * 100; };
    var mapOpt = {
      risk: { v: mv, c: null, tip: function (r) { return 'Xavf indeksi: ' + mv(r) + ' / 100\nUstuvorlik: ' + r.priority; } },
      rate: { v: mv, c: function (v) { return heatColor(mnorm(v)); }, tip: function (r) { return '100 ming aholiga: ' + mv(r) + ' ta jinoyat (yillik)'; } },
      clear: { v: mv, c: function (v) { return heatColor(100 - mnorm(v)); }, tip: function (r) { return 'Ochilish darajasi: ' + mv(r) + '%'; }, f: function (v) { return v + '%'; } }
    }[mk];
    var place = R ? R.short : 'Respublika', ctx = place + ' · ' + F.plabel + (chip ? ' · ' + DASH_DIRS[chip][0] : '');
    // Xarita kartasi: 3 ta turg'un ko'rsatkich yoki 'Hodisalar (48 soat)' — vaqt mashinasi (dash_tm.js)
    var mapRight = seg('dashMetric', [['risk', 'Xavf indeksi'], ['rate', '100 ming aholiga'], ['clear', 'Ochilish %'], ['tm', 'Hodisalar (48 soat)']], tmMode ? 'tm' : mk);
    var typesCard = card({ id: 'types', ic: 'layers', title: 'Jinoyat turlari', sub: ctx + " · plitka maydoni — soni, bosing", body: typeof DASH_TYPES !== 'undefined' ? DASH_TYPES.body(F) : '' }); // dash_types.js
    // Xaritada tanlangan hudud: sahifa almashmaydi, yon panel shu hududga moslashadi (dashPick)
    var riskRank = D.REGIONS.slice().sort(function (a, b) { return b.risk - a.risk; });
    var selId = D.RG[S.dashSel] ? S.dashSel : R ? reg : riskRank[0].id; S.dashSel = selId;
    var fmtM = mapOpt.f || function (v) { return v; }, mAvg = sumArr(mapVal) / mapVal.length; mAvg = mk === 'clear' ? +mAvg.toFixed(1) : Math.round(mAvg);
    var mLbl = { risk: 'Xavf indeksi (0–100)', rate: '100 ming aholiga jinoyat (yillik)', clear: 'Ochilish darajasi' }[mk];
    P.dashboard._panel = function (id) {
      var r = D.RG[id], v = mv(r), col = mapOpt.c ? mapOpt.c(v) : heatColor(v), prTone = { 'Shoshilinch': 'p-red', 'Diqqat': 'p-amber', 'Monitoring': 'p-green' };
      var dist = typeof districtsOf === 'function' ? districtsOf(r).slice(0, 3) : [], today = D.dstr(D.NOW);
      var ev = D.crimes.filter(function (c) { return c.region === id && (!F.types || F.types.indexOf(c.type) >= 0); }).slice(0, 3);
      var facts = [['Jinoyatlar (yil boshidan)', fmt(r.ytd)], ["O'tgan yilga nisbatan", sgn(r.yoy) + '%', r.yoy > 0 ? 't-red' : 't-green'], ['Ochilish darajasi', r.clear + '%'], ['Faol qidiruv ishlari', fmt(r.active)], ['100 ming aholiga', r.rate], ['Aholi', fmt(r.pop, 2) + ' mln']];
      return '<div class="rp-k">Tanlangan hudud</div><h4 class="rp-h">' + esc(r.name) + '</h4>' +
        '<div class="row" style="gap:6px">' + pill(r.priority, prTone[r.priority]) + '<span class="pill p-gray nd">Xavf bo\'yicha #' + (riskRank.indexOf(r) + 1) + ' / 14</span></div>' +
        '<div class="rp-big"><b style="color:' + col + '">' + fmtM(v) + '</b><span>' + mLbl + '<small>Respublika o\'rtachasi: ' + fmtM(mAvg) + '</small></span></div>' +
        '<div class="rp-facts">' + facts.map(function (f) { return '<div><span>' + f[0] + '</span><b class="' + (f[2] || '') + '">' + f[1] + '</b></div>'; }).join('') + '</div>' +
        '<div class="rp-sec">Xavf indeksi · 12 oy</div>' + spark(r.riskTrend, { w: 300, h: 44, color: heatColor(r.risk), fill: 'transparent', style: 'position:static;height:44px;width:100%' }) +
        (dist.length ? '<div class="rp-sec">Eng xavfli tumanlar</div>' + dist.map(function (d) { var dc = heatColor(d.v); return '<div class="rp-d"><span>' + esc(d.k) + '</span>' + bar(d.v, 100, dc) + '<b style="color:' + dc + '">' + d.v + '</b></div>'; }).join('') : '') +
        '<div class="rp-sec">So\'nggi hodisalar</div>' + (ev.length ? ev.map(function (c) { var ty = D.TY[c.type]; return '<div class="tm-ev" data-crime="' + c.id + '"><time>' + (c.date === today ? '' : '<small>' + c.date.slice(0, 5) + '</small>') + c.time + '</time><i style="background:' + ty.color + '"></i><div><b>' + esc(ty.name) + '</b><span>' + esc(c.district) + '</span></div>' + pill(c.status, STATUS_TONE[c.status]) + '</div>'; }).join('') : '<div class="muted small">Hodisa qayd etilmagan</div>') +
        '<button class="btn btn-sm rp-go" data-act="openRegion" data-id="' + id + '">' + icon('gauge', 14) + ' Hudud xavfi sahifasi ' + icon('chevR', 13) + '</button>';
    };
    var mapCard = tmMode ? DASH_TM.card(mapRight, (chip ? DASH_DIRS[chip][0] + ' · ' : '') + "so'nggi 48 soat · slayderni suring yoki ijro eting") :
      card({ id: 'map', ic: 'map', title: 'Hududlar kesimida', sub: (chip ? DASH_DIRS[chip][0] + ' · ' : '') + "O'zbekiston xaritasi · hududni tanlang, ma'lumot yon panelda", right: mapRight,
        body: '<div class="dmap"><div class="dmap-map">' + uzMap(mapOpt.v, { color: mapOpt.c, tip: mapOpt.tip, fv: mapOpt.f, sel: selId, small: function (r) { return r.priority; } }) + '</div><aside class="dmap-side" id="dashRegPanel">' + P.dashboard._panel(selId) + '</aside></div>',
        foot: '<div class="scale">Past <span class="grad"></span> Yuqori</div><span class="sp"></span>Manba: IIV jinoyatlar bazasi (CDC), "Xavfsiz shahar"' });
    var last = D.crimes.filter(function (c) { return (!R || c.region === reg) && (!F.types || F.types.indexOf(c.type) >= 0); }).slice(0, 8);
    var ujg = D.GROUPS.filter(function (g) { return g.id === 'UJG-022'; })[0];
    var alerts = [
      { reg: 'FAR', dir: [], ic: 'megaphone', c: 'red', t: "Farg'ona v.: norozilik indeksi " + D.RG.FAR.protest + ' (chegara 65)', d: "Qo'qon sh.da gaz ta'minotidagi uzilish, ijtimoiy tarmoqlarda tez tarqalish", time: '07:30', go: 'protest' },
      { reg: 'TSH', dir: [DASH_ANOM_TY[0]], ic: 'flame', c: 'red', t: D.ANOMALIES[0].where + ': ' + D.ANOMALIES[0].title, d: D.ANOMALIES[0].desc, time: D.ANOMALIES[0].t, go: 'monitoring' },
      { reg: 'TSH', dir: [DASH_ANOM_TY[1]], ic: 'flame', c: 'red', t: D.ANOMALIES[1].where + ': ' + D.ANOMALIES[1].title, d: D.ANOMALIES[1].desc, time: D.ANOMALIES[1].t, go: 'monitoring' },
      { reg: null, dir: null, ic: 'users', c: 'amber', t: pend + ' ta yuqori xavf natijasi tasdiqlashni kutmoqda', d: "TZ 4.1.14: har bir natija mas'ul xodim tomonidan ko'rib chiqiladi", time: '10:15', go: 'risk-list' },
      { reg: ujg ? ujg.region : 'TSH', dir: ['drugs', 'bribe', 'assault'], ic: 'share', c: 'purple', t: 'UJG-022: 3 ta yangi aloqa aniqlandi', d: "Moliyaviy o'tkazma orqali UJG-014 bilan bog'lanish", time: '09:02', go: 'ocg' },
      { reg: 'TSH', dir: ['drugs'], ic: 'pill', c: 'amber', t: D.DOBJ[0].id + ": 'zakladka' ehtimoli " + D.DOBJ[0].idx, d: D.DOBJ[0].zone + ', tungi faollik ' + D.DOBJ[0].night + '%', time: '08:44', go: 'drugs' },
      { reg: null, dir: null, ic: 'workflow', c: 'blue', t: "Majburiy ijro byurosi: ma'lumot 3 soatdan beri kelmadi", d: 'Avtomatik qayta urinish 4/5 · mas\'ul xodimga xabar yuborildi', time: '07:55', go: 'sources' }
    ].filter(function (a) {
      return (!a.reg || !R || a.reg === reg) && (!a.dir || !F.types || a.dir.some(function (t) { return F.types.indexOf(t) >= 0; }));
    });
    var dirty = F.period !== 'd30' || reg !== 'ALL' || chip !== 0;
    var sumS = sumArr(F.series), sumLY = sumArr(F.ly), sumC = sumArr(F.clr), dlt = (sumS - sumLY) / (sumLY || 1) * 100;
    var clrNow = sumS ? sumC / sumS * 100 : 0, clrPP = 1.2 + 2.6 * dnoise(F.ri, chip + 3);
    var active = Math.round((R ? R.active : D.totals.active) * F.share * (chip ? 0.9 + 0.2 * dnoise(F.ri, chip) : 1));
    var actD = -(1.2 + 4 * dnoise(F.ri + 5, chip));
    return pageHead(this, exportBtns()) +
      '<section class="card"><div class="filters">' + selBox('Davr', 'dashPeriod', DASH_PERIODS.map(function (p) { return [p[0], p[1]]; }), F.period) + selBox('Hudud', 'dashReg', regOpts(true), reg) +
      '<span class="fl-label">Yo\'nalish:</span>' + DASH_DIRS.map(function (c, i) { return '<button class="chip ' + (chip === i ? 'on' : '') + '" data-act="dashChip" data-i="' + i + '">' + c[0] + '</button>'; }).join('') +
      (dirty ? '<span class="sp" style="flex:1"></span><button class="btn btn-sm" data-act="dashReset">' + icon('refresh', 14) + ' Filtrlarni tozalash</button>' : '') + '</div></section>' +
      '<div class="kpis" id="sec-kpi">' +
      kpi({ color: 'blue', ic: 'file', v: fmt(sumS), label: "Ro'yxatga olingan jinoyatlar · " + F.plabel, delta: sgn(dlt) + '%', deltaUp: dlt > 0, spark: F.series, go: 'crimes' }) +
      kpi({ color: 'green', ic: 'check', v: clrNow.toFixed(1), unit: '%', label: 'Ochilish darajasi · ' + F.plabel, delta: sgn(clrPP) + ' p.p.', deltaUp: true, spark: F.clr.map(function (v, i) { return F.series[i] ? v / F.series[i] * 100 : 0; }) }) +
      kpi({ color: 'purple', ic: 'search', v: fmt(active), label: 'Faol qidiruv ishlari', delta: sgn(actD) + '%', deltaUp: false, spark: (R || D.RG.SAM).monthly.map(function (v, i) { return v * F.share * (0.9 + 0.2 * dnoise(i, chip)); }) }) +
      kpi({ color: 'orange', ic: 'alert', v: pend + anom.length, label: 'Yuqori xavf signallari · kutilmoqda', delta: '+' + Math.max(1, Math.round((pend + anom.length) / 4)), deltaUp: true, spark: [4, 6, 5, 8, 7, 9, 11, 10, 12, 14, 13, 16], go: 'risk-list' }) +
      kpi({ color: 'navy', ic: 'workflow', v: okSrc + '<small>/ 36</small>', label: 'Integratsiya manbalari · onlayn', delta: (36 - okSrc) + ' kechikish', deltaUp: false, spark: [36, 36, 35, 36, 34, 36, 35, 36, 35, 34, 34, 33], go: 'sources' }) +
      '</div>' +
      mapCard +
      '<div class="g g-21">' + typesCard +
      card({ id: 'alerts', ic: 'bell', title: 'SI ogohlantirishlari', sub: 'bugun', right: '<span class="pill ' + (alerts.length ? 'p-red' : 'p-gray') + '">' + alerts.length + ' ta yangi</span>', body: alerts.length ? '<div class="alerts">' + alerts.map(function (a) { return '<div class="alert" data-go="' + a.go + '"><div class="a-ic ' + a.c + '">' + icon(a.ic, 17) + '</div><div class="a-t"><b>' + esc(a.t) + '</b><p>' + esc(a.d) + '</p></div><time>' + a.time + '</time></div>'; }).join('') + '</div>' : '<div class="muted" style="text-align:center;padding:28px">Tanlangan filtr bo\'yicha ogohlantirish yo\'q</div>' }) +
      '</div>' +
      card({ id: 'feed', ic: 'clock', title: "So'nggi hodisalar", sub: 'real vaqt · ' + place + (chip ? ' · ' + DASH_DIRS[chip][0] : ''), right: '<button class="btn btn-sm" data-go="crimes">Barchasi ' + icon('chevR', 14) + '</button>', flush: 1, body: table(CRIME_COLS, last.map(function (c) { return crimeRow(c); })) });
  },
  change: function (el) {
    if (el.id === 'dashReg') { S.f.dashReg = el.value; if (el.value !== 'ALL') S.dashSel = el.value; rerender(); }
    else if (el.id === 'dashPeriod') { S.f.dashPeriod = el.value; rerender(); }
  },
  act: function (a, el) {
    if (a === 'dashChip') { S.f.dashChip = +el.dataset.i; rerender(); return true; }
    if (a === 'dashReset') { S.f.dashChip = 0; S.f.dashReg = 'ALL'; S.f.dashPeriod = 'd30'; rerender(); return true; }
    if (a === 'seg' && el.closest('[data-seg]').dataset.seg === 'dashMetric') { S.f.dashMetric = el.dataset.v; rerender(); return true; }
  },
  click: function (e) { var cr = e.target.closest('[data-crime]'); if (cr && !e.target.closest('button,a')) { if (allowed('case')) GA.crimeOpen(cr.dataset.crime); return true; } var t = e.target.closest('[data-region]'); if (t) { if (t.closest('#sec-map')) { if (t.closest('.tm-card')) DASH_TM.pick(t.dataset.region); else dashPick(t.dataset.region); return true; } S.selRegion = t.dataset.region; go('region-risk'); return true; } }
};
// Xaritada hududni tanlash — sahifani qayta chizmasdan: chegara belgisi va yon panel joyida yangilanadi
function dashPick(id) {
  S.dashSel = id; var box = document.getElementById('sec-map'), pn = document.getElementById('dashRegPanel'); if (!box || !pn || !P.dashboard._panel) return;
  box.querySelectorAll('.uz-reg, .uz-call').forEach(function (x) { x.classList.toggle('sel', x.dataset.region === id); });
  var p = box.querySelector('.uz-reg[data-region="' + id + '"]'), lb = box.querySelector('.uz-lbl, .uz-call'); if (p && lb) p.parentNode.insertBefore(p, lb);
  pn.innerHTML = P.dashboard._panel(id); pn.classList.remove('upd'); void pn.offsetWidth; pn.classList.add('upd');
}

/* ---------------- DASTLABKI MA'LUMOT KIRITISH ---------------- */
/* Sana va vaqt o'zbekcha shaklda (kk.oo.yyyy, ss:dd, 24 soat) — brauzerning type="date" maydoni tizim tiliga qarab
   12/01/2026 yoki AM/PM ko'rsatgani uchun matnli maydon + niqob ishlatiladi. */
function maskDigits(v, parts, sep) { var d = v.replace(/\D/g, ''), out = '', i = 0; parts.forEach(function (n, k) { if (i >= d.length) return; if (k) out += sep; out += d.substr(i, n); i += n; }); return out; }
function validDate(v) { var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(v); if (!m) return false; var dt = new Date(+m[3], m[2] - 1, +m[1]); return dt.getDate() === +m[1] && dt.getMonth() === m[2] - 1 && +m[3] >= 2000 && dt <= D.NOW; }
function validTime(v) { var m = /^(\d{2}):(\d{2})$/.exec(v); return !!m && +m[1] < 24 && +m[2] < 60; }
function freshDraft() { return { date: '01.12.2026', time: '10:40', region: 'TSH', district: 'Chilonzor', addr: '', gps: null, type: '', desc: '', extra: {}, dmg: '', files: [], priv: 'Ochiq' }; }
P['crime-new'] = {
  g: 'input', title: "Jinoyat bo'yicha dastlabki ma'lumot", ic: 'clip',
  sub: "Voqea joyiga yetib kelgan tezkor xodim sana, vaqt, joy va qisqa tavsifni standart shaklda kiritadi (TZ 4.2.1.3)",
  sections: [['when', 'Vaqt va joy'], ['what', 'Jinoyat turi va tavsif'], ['extra', "Qo'shimcha holatlar"], ['files', 'Ilovalar va maxfiylik']],
  render: function () {
    var d = S.draft = S.draft || freshDraft(), R = D.RG[d.region], er = S.draftErr || {};
    var gps = d.gps ? (41.372 - d.gps[1] / 400 * 0.17).toFixed(5) + ', ' + (69.128 + d.gps[0] / 640 * 0.27).toFixed(5) : '';
    var extras = ['Qurol ishlatilgan', 'Jabrlanuvchi jarohatlangan', 'Moddiy zarar yetkazilgan', 'Transport vositasi ishtirok etgan', 'Voyaga yetmagan ishtirokchi', 'Guruh tarkibida sodir etilgan'];
    return pageHead(this, '<button class="btn" data-act="draftReset">' + icon('refresh', 16) + ' Tozalash</button><button class="btn btn-pri" data-act="draftSave">' + icon('check', 16) + ' Saqlash va ro\'yxatga olish</button>') +
      '<div class="g g-21"><div class="stack">' +
      card({ id: 'when', ic: 'calendar', title: 'Vaqt va joy', body: '<div class="form f3">' +
        '<div class="field"><label>Sana <span class="req">*</span></label><input class="inp' + (er.date ? ' err' : '') + '" data-k="date" data-mask="date" inputmode="numeric" maxlength="10" placeholder="kk.oo.yyyy" autocomplete="off" value="' + esc(d.date) + '"></div>' +
        '<div class="field"><label>Vaqt <span class="req">*</span></label><input class="inp' + (er.time ? ' err' : '') + '" data-k="time" data-mask="time" inputmode="numeric" maxlength="5" placeholder="ss:dd" autocomplete="off" value="' + esc(d.time) + '"></div>' +
        '<div class="field"><label>Hudud <span class="req">*</span></label><select class="inp" data-k="region" id="draftRegion">' + D.REGIONS.map(function (r) { return '<option value="' + r.id + '"' + (r.id === d.region ? ' selected' : '') + '>' + esc(r.short) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>Tuman / shahar <span class="req">*</span></label><select class="inp" data-k="district">' + R.d.map(function (x) { return '<option' + (x === d.district ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field" style="grid-column:span 2"><label>Ko\'cha, uy</label><input class="inp" data-k="addr" placeholder="Masalan: Bunyodkor shoh ko\'chasi, 12-uy" value="' + esc(d.addr) + '"></div>' +
        '<div class="field full"><label>GPS koordinata</label><input class="inp" readonly placeholder="O\'ng tomondagi xaritadan nuqtani tanlang" value="' + gps + '"><span class="hint">Har qanday o\'zgarish audit jurnaliga yoziladi</span></div></div>' }) +
      card({ id: 'what', ic: 'scale', title: 'Jinoyat turi va tavsif', body: '<div class="form">' +
        '<div class="field full"><label>Jinoyat turi (JK klassifikatori) <span class="req">*</span></label><select class="inp ' + (er.type ? 'err' : '') + '" data-k="type"><option value="">— Klassifikatordan tanlang —</option>' + D.TYPES.map(function (t) { return '<option value="' + t.id + '"' + (t.id === d.type ? ' selected' : '') + '>' + t.art + ' — ' + esc(t.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field full"><label>Qisqacha tavsif <span class="req">*</span></label><textarea class="inp ' + (er.desc ? 'err' : '') + '" data-k="desc" maxlength="1000" placeholder="Nima sodir bo\'ldi, gumonlanuvchi qaysi tomonga ketdi, tashqi belgilari...">' + esc(d.desc) + '</textarea><div class="counter"><span id="descCnt">' + d.desc.length + '</span> / 1000</div></div></div>' }) +
      card({ id: 'extra', ic: 'list', title: "Qo'shimcha holatlar", body: '<div class="checks">' + extras.map(function (x) { return '<label class="check"><input type="checkbox" data-x="' + esc(x) + '"' + (d.extra[x] ? ' checked' : '') + '>' + esc(x) + '</label>'; }).join('') + '</div><div class="form" style="margin-top:14px"><div class="field"><label>Moddiy zarar (so\'m)</label><input class="inp" data-k="dmg" inputmode="numeric" placeholder="0" value="' + esc(d.dmg) + '"></div><div class="field"><label>Jabrlanuvchilar soni</label><input class="inp" type="number" min="0" value="1"></div></div>' }) +
      card({ id: 'files', ic: 'clipPaper', title: 'Ilovalar va maxfiylik', body: '<label class="drop" for="fileInp">' + icon('upload', 22) + '<div style="margin-top:6px"><b>Fayllarni tanlang</b> yoki shu yerga tashlang</div><div class="small">JPG, PNG, MP4, MP3, DOCX, PDF · har biri 200 MB gacha</div></label><input type="file" id="fileInp" multiple hidden>' +
        '<div class="files">' + d.files.map(function (f, i) { return '<span class="tag">' + icon('clipPaper', 13) + esc(f) + ' <button data-act="fileRm" data-i="' + i + '" style="display:flex">' + icon('x', 12) + '</button></span>'; }).join('') + '</div>' +
        '<div class="field" style="margin-top:16px"><label>Maxfiylik darajasi</label>' + seg('priv', D.PRIV, d.priv) + '<span class="hint">"Maxfiy" ma\'lumotni faqat ruxsatnomasi bor xodimlar ko\'radi</span></div>' }) +
      '</div><div class="stack">' +
      card({ ic: 'pin', title: 'Joylashuvni belgilash', sub: R.id === 'TSH' ? 'xaritani bosing' : '', body: R.id === 'TSH' ? cityMap({ clickable: 1, marker: d.gps, hot: [] }) + '<div class="small muted" style="margin-top:8px">Xaritadagi nuqta tanlanganda GPS koordinata avtomatik to\'ldiriladi.</div>' : '<div class="note warn">' + icon('info', 18) + '<div>Demo xarita faqat <b>Toshkent sh.</b> uchun. Haqiqiy tizimda GIS qatlami barcha hududlarni qamraydi.</div></div>' }) +
      card({ ic: 'book', title: "Kiritish yo'riqnomasi", tint: false, body: '<div class="timeline">' + [['1', 'Sana, vaqt va hududni kiriting'], ['2', 'Xaritada voqea joyini belgilang'], ['3', 'JK klassifikatoridan turini tanlang'], ['4', 'Qisqa tavsif (1000 belgigacha)'], ['5', 'Foto/video ilovalar va maxfiylik']].map(function (s) { return '<div class="tl"><time>' + s[0] + '</time><span class="dot"></span><p>' + s[1] + '</p></div>'; }).join('') + '</div><div class="note" style="margin-top:6px">' + icon('phone', 18) + '<div>Shakl <b>planshet va telefonda</b> ham ishlaydi (respons dizayn).</div></div>' }) +
      '</div></div>';
  },
  input: function (el) {
    var d = S.draft;
    if (el.dataset.mask) { var mv = el.dataset.mask === 'date' ? maskDigits(el.value, [2, 2, 4], '.') : maskDigits(el.value, [2, 2], ':'); if (mv !== el.value) el.value = mv; }
    if (el.dataset.k) { d[el.dataset.k] = el.value; if (el.dataset.k === 'desc') document.getElementById('descCnt').textContent = el.value.length; }
    if (el.dataset.x) d.extra[el.dataset.x] = el.checked;
  },
  change: function (el) {
    var d = S.draft;
    if (el.id === 'draftRegion') { d.region = el.value; d.district = D.RG[el.value].d[0]; d.gps = null; rerender(); }
    else if (el.id === 'fileInp') { Array.prototype.forEach.call(el.files, function (f) { d.files.push(f.name); }); rerender(); }
    else this.input(el);
  },
  act: function (a, el) {
    var d = S.draft;
    if (a === 'seg') { d.priv = el.dataset.v; rerender(); return true; }
    if (a === 'fileRm') { d.files.splice(+el.dataset.i, 1); rerender(); return true; }
    if (a === 'draftReset') { S.draft = freshDraft(); S.draftErr = {}; rerender(); return true; }
    if (a === 'draftSave') {
      var er = {}; if (!d.type) er.type = 1; if (d.desc.trim().length < 10) er.desc = 1; if (!validDate(d.date)) er.date = 1; if (!validTime(d.time)) er.time = 1; S.draftErr = er;
      if (er.date || er.time) { rerender(); toast("Sana kk.oo.yyyy (bugundan kech emas), vaqt ss:dd shaklida bo'lishi kerak", 'err'); return true; }
      if (er.type || er.desc) { rerender(); toast("Majburiy maydonlarni to'ldiring: jinoyat turi va tavsif (kamida 10 belgi)", 'err'); return true; }
      var id = 'J-2026-' + (118793 + D.crimes.filter(function (c) { return c.mine; }).length * 3);
      D.crimes.unshift({ id: id, mine: 1, date: d.date, time: d.time, mins: 0, region: d.region, district: d.district, type: d.type, status: "Ro'yxatga olindi", officer: me().user, priv: d.priv });
      addAudit('Hodisa kiritdi', id); S.hlCrime = id; S.draft = freshDraft(); S.draftErr = {};
      toast('Hodisa <b>' + id + '</b> ro\'yxatga olindi va markaziy bazaga yuborildi'); go('crimes'); return true;
    }
  },
  click: function (e) {
    var svg = e.target.closest('[data-clickmap]'); if (!svg) return;
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var p = pt.matrixTransform(svg.getScreenCTM().inverse());
    S.draft.gps = [Math.round(p.x), Math.round(p.y)]; rerender(); return true;
  }
};

/* ---------------- ANIQLOV MA'LUMOTLARI ---------------- */
var INQ = {};
function inqState(id) {
  if (!INQ[id]) {
    var c = D.CASES.filter(function (x) { return x.id === id; })[0];
    INQ[id] = {
      start: '2026-11-30T21:55', stage: c && c.status === 'Tergovga uzatildi' ? 2 : 1,
      reason: "102 xizmatiga jabrlanuvchining murojaati (" + (c ? c.time : '') + "), navbatchi qism ko'rsatmasi.",
      scene: c ? c.desc : '',
      evidence: [['Videoyozuv, kamera #TSH-0412', '"Xavfsiz shahar"', 'Olindi'], ['Mobil telefon qutisi (IMEI qayd etilgan)', 'Jabrlanuvchidan', 'Olindi'], ['Oyoq kiyimi izlari (foto)', 'Voqea joyi', 'Ekspertizada']],
      people: [['Karimova Dilnoza', 'Jabrlanuvchi', '+998 •• ••• •• 41'], ['Yusupov Bekzod', 'Guvoh', '+998 •• ••• •• 07']]
    };
  }
  return INQ[id];
}
P.inquiry = {
  g: 'input', title: "Aniqlov ma'lumotlari", ic: 'search',
  sub: "Jinoyat sodir etilgandan keyingi holatlar, dalillar, guvoh va jabrlanuvchilar ma'lumotlarini kiritish va kuzatish (TZ 4.2.1.4)",
  sections: [['stage', 'Holat'], ['basis', 'Asos va holatlar'], ['evid', 'Ashyoviy dalillar'], ['people', "Ko'rsatma beruvchilar"]],
  render: function () {
    var id = S.inqCase || D.CASES[0].id, c = D.CASES.filter(function (x) { return x.id === id; })[0] || (window.XCASES && XCASES[id]); if (!c) { c = D.CASES[0]; id = c.id; } var q = inqState(id);
    var stages = ["Ro'yxatga olindi", 'Aniqlov', 'Tergovga uzatildi', 'Ochildi'];
    return pageHead(this, '<button class="btn" data-act="inqSave">' + icon('check', 16) + ' Saqlash</button><button class="btn btn-pri" data-act="inqNext"' + (q.stage >= 3 ? ' disabled' : '') + '>' + icon('chevR', 16) + ' ' + (q.stage === 1 ? 'Tergovga uzatish' : 'Ochildi deb belgilash') + '</button>') +
      '<section class="card"><div class="filters">' + selBox('Jinoyat ishi', 'inqCase', (c.gen ? [c] : []).concat(D.CASES).map(function (x) { return [x.id, x.id + ' · ' + x.type]; }), id) + '<span class="pill p-gray nd">' + esc(c.art) + '</span><span class="muted small">' + esc(c.place) + ' · ' + c.time + '</span></div></section>' +
      card({ id: 'stage', ic: 'route', title: 'Ish holati', body: stepper(stages, q.stage) }) +
      '<div class="g g-11">' +
      card({ id: 'basis', ic: 'file', title: 'Asos va voqea joyidagi holatlar', body: '<div class="form"><div class="field"><label>Jinoyat ishi ID</label><input class="inp" readonly value="' + c.id + '"></div><div class="field"><label>Aniqlov boshlangan vaqt</label><input class="inp" type="datetime-local" value="' + q.start + '"></div>' +
        '<div class="field full"><label>Aniqlov sababi va asosi</label><textarea class="inp" data-q="reason">' + esc(q.reason) + '</textarea></div><div class="field full"><label>Voqea joyida kuzatilgan holatlar</label><textarea class="inp" data-q="scene">' + esc(q.scene) + '</textarea></div></div>' }) +
      '<div class="stack">' +
      card({ id: 'evid', ic: 'layers', title: 'Ashyoviy dalillar va obyektlar', sub: q.evidence.length + ' ta', flush: 1, body: table([{ t: 'Dalil / obyekt' }, { t: 'Manba' }, { t: 'Holat' }], q.evidence.map(function (e) { return '<tr><td><b>' + esc(e[0]) + '</b></td><td class="muted">' + esc(e[1]) + '</td><td>' + pill(e[2], e[2] === 'Olindi' ? 'p-green' : 'p-amber') + '</td></tr>'; })) + '<div class="card-b row" style="border-top:1px solid var(--line)"><input class="inp" id="evName" placeholder="Yangi dalil (masalan: transport vositasi, qurol...)" style="flex:1;min-width:180px"><select class="inp" id="evSrc" style="width:auto"><option>Voqea joyi</option><option>"Xavfsiz shahar"</option><option>Jabrlanuvchidan</option><option>Guvohdan</option></select><button class="btn btn-soft" data-act="evAdd">' + icon('plus', 16) + ' Qo\'shish</button></div>' }) +
      card({ id: 'people', ic: 'users', title: "Ko'rsatma beruvchi shaxslar", sub: q.people.length + ' ta', flush: 1, body: table([{ t: 'F.I.Sh.' }, { t: 'Maqomi' }, { t: 'Telefon' }], q.people.map(function (p) { return '<tr><td><div class="lbl">' + avatar(p[0], 30) + esc(p[0]) + '</div></td><td>' + pill(p[1], p[1] === 'Guvoh' ? 'p-blue' : 'p-orange') + '</td><td class="mono">' + esc(p[2]) + '</td></tr>'; })) + '<div class="card-b row" style="border-top:1px solid var(--line)"><input class="inp" id="pplName" placeholder="F.I.Sh." style="flex:1;min-width:160px"><select class="inp" id="pplRole" style="width:auto"><option>Guvoh</option><option>Jabrlanuvchi</option><option>Ekspert</option></select><button class="btn btn-soft" data-act="pplAdd">' + icon('plus', 16) + ' Qo\'shish</button></div>' }) +
      '</div></div>';
  },
  change: function (el) { if (el.id === 'inqCase') { S.inqCase = el.value; rerender(); } },
  input: function (el) { if (el.dataset.q) inqState(S.inqCase || D.CASES[0].id)[el.dataset.q] = el.value; },
  act: function (a) {
    var id = S.inqCase || D.CASES[0].id, q = inqState(id);
    if (a === 'evAdd') { var v = document.getElementById('evName').value.trim(); if (!v) { toast('Dalil nomini kiriting', 'err'); return true; } q.evidence.push([v, document.getElementById('evSrc').value, 'Olindi']); addAudit("Aniqlov: dalil qo'shdi", id); rerender(); return true; }
    if (a === 'pplAdd') { var n = document.getElementById('pplName').value.trim(); if (!n) { toast('F.I.Sh. ni kiriting', 'err'); return true; } q.people.push([n, document.getElementById('pplRole').value, '+998 •• ••• •• ' + String(Math.floor(Math.random() * 90 + 10))]); addAudit("Aniqlov: shaxs qo'shdi", id); rerender(); return true; }
    if (a === 'inqSave') { addAudit("Aniqlov ma'lumotini tahrirladi", id); toast("Aniqlov ma'lumotlari saqlandi"); return true; }
    if (a === 'inqNext') { q.stage = Math.min(3, q.stage + 1); addAudit('Ish holatini o\'zgartirdi', id); toast('Ish holati yangilandi'); rerender(); return true; }
  }
};

/* ---------------- JINOYATLAR RO'YXATI ---------------- */
function crimeFilter() {
  var f = S.f, q = (f.cq || '').toLowerCase();
  return D.crimes.filter(function (c) {
    return (!f.cr || f.cr === 'ALL' || c.region === f.cr) && (!f.ct || f.ct === 'ALL' || c.type === f.ct) && (!f.cs || f.cs === 'ALL' || c.status === f.cs) &&
      (!q || (c.id + ' ' + c.district + ' ' + D.TY[c.type].name + ' ' + c.officer).toLowerCase().indexOf(q) >= 0);
  });
}
P.crimes = {
  g: 'input', title: "Jinoyatlar ro'yxati", ic: 'list',
  sub: "Kiritilgan ma'lumotlar bo'yicha qidiruv, filtrlash va Word/Excel/PDF eksport",
  sections: [['list', "Ro'yxat"]],
  render: function () {
    var rows = crimeFilter();
    return pageHead(this, '<button class="btn" data-act="export" data-f="Word">' + icon('download', 16) + ' Word</button>' + exportBtns() + '<button class="btn btn-pri" data-act="addCase">' + icon('plus', 16) + ' Ish jild qo&#39;shish</button>') +
      '<section class="card"><div class="filters"><div class="side-search" style="min-width:240px">' + icon('search', 16) + '<input id="cq" placeholder="ID, tuman, tur, xodim..." value="' + esc(S.f.cq || '') + '"></div>' +
      selBox('Hudud', 'cr', regOpts(true), S.f.cr || 'ALL') + selBox('Turi', 'ct', [['ALL', 'Barchasi']].concat(D.TYPES.map(function (t) { return [t.id, t.name]; })), S.f.ct || 'ALL') + selBox('Holat', 'cs', [['ALL', 'Barchasi']].concat(Object.keys(STATUS_TONE).map(function (s) { return [s, s]; })), S.f.cs || 'ALL') + '</div></section>' +
      card({ id: 'list', ic: 'file', title: 'Hodisalar', sub: '<span id="cCount">' + rows.length + '</span> ta topildi', flush: 1, body: '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + CRIME_COLS.map(function (c) { return '<th>' + c.t + '</th>'; }).join('') + '</tr></thead><tbody id="cBody">' + rows.map(function (c) { return crimeRow(c, c.id === S.hlCrime); }).join('') + '</tbody></table></div>' });
  },
  input: function (el) { if (el.id === 'cq') { S.f.cq = el.value; var r = crimeFilter(); document.getElementById('cBody').innerHTML = r.map(function (c) { return crimeRow(c); }).join('') || '<tr><td colspan="7" class="muted" style="text-align:center;padding:28px">Topilmadi</td></tr>'; document.getElementById('cCount').textContent = r.length; } },
  change: function (el) { if (['cr', 'ct', 'cs'].indexOf(el.id) >= 0) { S.f[el.id] = el.value; rerender(); } },
  click: function (e) { if (e.target.closest('button,a,input,select,[data-act]')) return; var r = e.target.closest('[data-crime]'); if (r) { GA.crimeOpen(r.dataset.crime); return true; } }
};

/* ---------------- KRIMINOGEN HOLAT MONITORINGI ---------------- */
P.monitoring = {
  g: 'situation', title: 'Kriminogen holat monitoringi', ic: 'activity',
  sub: "Jinoyat o'choqlari, anomaliyalar, vaqt-makon korrelyatsiyasi va qisqa muddatli prognoz (TZ 4.2.2.1)",
  sections: [['cmap', "Xarita va o'choqlar"], ['anom', 'Anomaliyalar'], ['heat', 'Soat × kun'], ['corr', 'Korrelyatsiya'], ['fc', 'Prognoz'], ['ai', 'SI xulosasi']],
  render: function () {
    var sel = S.f.monTypes || {}, any = Object.keys(sel).some(function (k) { return sel[k]; });
    var period = S.f.monPeriod || '7';
    var pts = D.cityPts.filter(function (p, i) { return (!any || sel[p.type]) && i < (period === '1' ? 40 : period === '7' ? 150 : 150); }).map(function (p) { return { x: p.x, y: p.y, color: p.color, tip: D.TY[p.type].name + '\n' + D.WDAYS[p.day] + ', ' + p.hour + ':00' }; });
    var usedTypes = ['theft', 'robbery', 'fraud', 'drugs', 'hool', 'injury', 'cyber'];
    var corr = [['Spirtli ichimlik savdo shoxobchalari (300 m)', 0.61], ['Tungi klub va kafelar', 0.58], ['Bozorlar', 0.55], ["Jamoat transporti bekatlari", 0.48], ["Yoritilmagan ko'chalar", 0.44], ['Dorixonalar', 0.22], ['Maktablar (kunduzi)', -0.12]];
    var fc = [["Sergeli dehqon bozori", "O'g'rilik", 78, '+1 piyoda patrul, 10:00–14:00'], ['Chilonzor-9 bekati atrofi', 'Talonchilik', 74, '+1 ekipaj, 20:00–23:00'], ['Chorsu – Eski shahar', "O'g'rilik", 63, 'Kamera tahlilini kuchaytirish'], ["Yashnobod, Qo'yliq bozori", 'Bezorilik', 57, 'Dam olish kunlari profilaktik reyd'], ['Uchtepa, Farhod bozori', 'Giyohvandlik', 52, "Tezkor kuzatuv, 'zakladka' nuqtalari"]];
    return pageHead(this, exportBtns()) +
      '<section class="card"><div class="filters">' + selBox('Hudud', 'monReg', [['TSH', 'Toshkent sh.']], 'TSH') + selBox('Davr', 'monPeriod', [['1', "So'nggi 24 soat"], ['7', "So'nggi 7 kun"], ['30', "So'nggi 30 kun"]], period) + '<span class="fl-label">Turlar:</span>' +
      usedTypes.map(function (t) { var T = D.TY[t]; return '<button class="chip ' + (sel[t] ? 'on' : '') + '" data-act="monType" data-t="' + t + '"><span class="dot" style="background:' + T.color + '"></span>' + T.name + '</button>'; }).join('') + '</div></section>' +
      '<div class="g g-21">' +
      card({ id: 'cmap', ic: 'map', title: "Jinoyat nuqtalari va o'choqlari", sub: 'Toshkent sh. · ' + pts.length + ' ta hodisa', right: '<label class="check" style="padding:6px 10px"><input type="checkbox" id="monHot"' + (S.f.monHot === false ? '' : ' checked') + '> O\'choqlar</label>', body: cityMap({ points: pts, hot: S.f.monHot === false ? [] : D.HOT }), foot: legend(usedTypes.map(function (t) { return { c: D.TY[t].color, t: D.TY[t].name }; })) }) +
      '<div class="stack">' +
      card({ id: 'anom', ic: 'zap', title: 'Anomaliyalar', sub: 'avtomatik Alert', body: '<div class="alerts">' + D.ANOMALIES.map(function (a) { return '<div class="alert" data-go="' + a.go + '"><div class="a-ic ' + a.lvl + '">' + icon('alert', 16) + '</div><div class="a-t"><b>' + esc(a.where) + ': ' + esc(a.title) + '</b><p>' + esc(a.desc) + '</p></div><time>' + a.t + '</time></div>'; }).join('') + '</div>' }) +
      card({ ic: 'shield', title: "Patrul qamrovi", sub: "o'choqlarga nisbatan", body: hbars(D.HOT.map(function (h) { return { k: h.name, v: h.cover, fv: h.cover + '%', color: h.cover < 50 ? '#E5484D' : h.cover < 65 ? '#E0A21B' : '#16A36A' }; }), { max: 100 }) }) +
      '</div></div>' +
      '<div class="g g-11">' +
      card({ id: 'heat', ic: 'clock', title: 'Soat × hafta kuni', sub: 'Toshkent sh., 30 kun', body: heatGrid(D.heat, D.WDAYS, Array.from({ length: 24 }, function (_, i) { return String(i).padStart(2, '0'); })) + '<div class="small muted" style="margin-top:10px">Eng yuqori xavf: <b>Juma–Shanba, 19:00–23:00</b>. Patrul smenalarini moslashtirish tavsiya etiladi.</div>' }) +
      card({ id: 'corr', ic: 'target', title: 'Vaqt-makon korrelyatsiyasi', sub: 'infratuzilma obyektlari bilan bog\'liqlik (r)', body: '<div class="hbars">' + corr.map(function (c) { var neg = c[1] < 0; return '<div class="hbar"><span class="nm" title="' + esc(c[0]) + '">' + esc(c[0]) + '</span>' + bar(Math.abs(c[1]) * 100, 100, neg ? '#16A36A' : c[1] > 0.5 ? '#E5484D' : '#E0A21B') + '<span class="v">' + (neg ? '−' : '') + Math.abs(c[1]).toFixed(2) + '</span></div>'; }).join('') + '</div>' }) +
      '</div>' +
      '<div class="g g-21">' +
      card({ id: 'fc', ic: 'sparkles', title: 'Keyingi 72 soat prognozi', sub: 'ML · tarixiy + mavsumiy omillar', flush: 1, body: table([{ t: 'Nuqta' }, { t: 'Kutilayotgan tur' }, { t: 'Ehtimol' }, { t: 'Tavsiya' }], fc.map(function (f) { return '<tr><td><b>' + esc(f[0]) + '</b></td><td>' + esc(f[1]) + '</td><td>' + riskBar(f[2]) + '</td><td class="small">' + esc(f[3]) + '</td></tr>'; })) }) +
      card({ id: 'ai', ic: 'sparkles', title: 'SI xulosasi', sub: 'Noyabr, 2026', right: '<button class="btn btn-sm btn-soft" data-act="export" data-f="PDF">Oylik hisobot</button>', body: '<ul style="margin-left:18px;display:flex;flex-direction:column;gap:8px;font-size:13.5px"><li>Toshkent sh. bo\'yicha jinoyatlar oktabrga nisbatan <b>−4.2%</b>, ammo <b>Sergeli</b> va <b>Chilonzor</b>da o\'sish kuzatildi.</li><li>Talonchiliklarning <b>62%</b>i 19:00–23:00 oralig\'ida, bekatlar atrofida 300 m radiusda.</li><li>Patrul qamrovi past bo\'lgan 3 ta o\'choq aniqlandi (<b>&lt;50%</b>) — kuchlarni qayta taqsimlash tavsiya etiladi.</li><li>Giyohvandlik bo\'yicha Uchtepada yangi "hot zone" shakllanmoqda.</li></ul><div class="note" style="margin-top:12px">' + icon('info', 18) + '<div>Xulosa SI tomonidan tayyorlangan, <b>tahliliy maslahat</b> xarakterida.</div></div>' }) +
      '</div>';
  },
  act: function (a, el) { if (a === 'monType') { var s = S.f.monTypes = S.f.monTypes || {}; s[el.dataset.t] = !s[el.dataset.t]; rerender(); return true; } },
  change: function (el) { if (el.id === 'monHot') { S.f.monHot = el.checked; rerender(); } if (el.id === 'monPeriod') { S.f.monPeriod = el.value; rerender(); } }
};

/* ---------------- HUDUDLAR XAVFSIZLIK DARAJASI ---------------- */
P['region-risk'] = {
  g: 'situation', title: 'Hududlar xavfsizlik darajasi', ic: 'gauge',
  sub: "Viloyat va tumanlar kesimida komplex xavf indeksi (0–100) va tezkor-qidiruv ustuvorligi (TZ 4.2.2.2)",
  sections: [['rmap', 'Xarita'], ['rdet', 'Tanlangan hudud'], ['rtr', 'Dinamika va prognoz'], ['rrate', 'Reyting']],
  render: function () {
    var r = D.RG[S.selRegion] || D.REGIONS.slice().sort(function (a, b) { return b.risk - a.risk; })[0]; S.selRegion = r.id;
    var prTone = { 'Shoshilinch': 'p-red', 'Diqqat': 'p-amber', 'Monitoring': 'p-green' };
    var rank = D.REGIONS.slice().sort(function (a, b) { return b.risk - a.risk; });
    var parts = [["Jinoyatchilik darajasi (100 ming aholiga)", r.parts.rate, 36], ["Og'ir jinoyatlar ulushi", r.parts.grave, 20], ['Retsidiv', r.parts.recid, 22], ['Dinamika (o\'tgan yilga nisbatan)', r.parts.yoy, 12], ['Gumonlanuvchilar zichligi', r.parts.suspects, 10]];
    return pageHead(this, exportBtns()) +
      '<div class="g g-21">' +
      card({ id: 'rmap', ic: 'map', title: 'Xavf indeksi xaritasi', sub: 'hududni tanlang', body: uzMap(function (x) { return x.risk; }, { sel: r.id, small: function (x) { return x.priority; }, tip: function (x) { return 'Indeks: ' + x.risk + ' · ' + x.priority; } }), foot: '<div class="scale">0 <span class="grad"></span> 100</div><span class="sp"></span>' + legend([{ c: '#E5484D', t: 'Shoshilinch ≥70' }, { c: '#E0A21B', t: 'Diqqat 45–69' }, { c: '#16A36A', t: 'Monitoring <45' }]) }) +
      card({ id: 'rdet', ic: 'target', title: esc(r.name), body: '<div class="row" style="gap:18px;align-items:center"><div class="ring" style="--v:' + r.risk + ';--c:' + heatColor(r.risk) + '"><div>' + r.risk + '</div></div><div><div class="row">' + pill(r.priority, prTone[r.priority]) + '<span class="pill p-gray nd">#' + (rank.indexOf(r) + 1) + ' / 14</span></div><div class="small muted" style="margin-top:6px">Prognoz (2 oy): <b>' + r.forecast.join(' → ') + '</b></div></div></div>' +
        '<div style="margin-top:16px">' + hbars(parts.map(function (p) { return { k: p[0], v: p[1], fv: p[1] + '', sub: 'vazn ' + p[2] + '%', color: heatColor(p[1]) }; }), { max: 100 }) + '</div>' +
        '<dl class="kv" style="margin-top:16px"><dt>Jinoyatlar (yil boshidan)</dt><dd>' + fmt(r.ytd) + '</dd><dt>100 ming aholiga</dt><dd>' + r.rate + '</dd><dt>O\'tgan yilga nisbatan</dt><dd class="' + (r.yoy > 0 ? 't-red' : 't-green') + '">' + sgn(r.yoy) + '%</dd><dt>Ochilish darajasi</dt><dd>' + r.clear + '%</dd><dt>Profilaktik hisobda</dt><dd>' + fmt(r.prof) + ' nafar</dd></dl>' }) +
      '</div>' +
      card({ id: 'rtr', ic: 'activity', title: 'Xavf indeksi dinamikasi', sub: r.short + ' · 12 oy + 2 oy prognoz (ML)', right: legend([{ c: '#EE6A1F', t: esc(r.short), line: 1 }, { c: '#94A3B8', t: "Respublika o'rtachasi", line: 1 }]), body: lineChart({ labels: D.MLABELS.concat(['Dek', 'Yan']), h: 240, forecastFrom: 11, min: 0, max: 100, series: [{ name: r.short, values: r.riskTrend.concat(r.forecast.slice(1)), color: '#EE6A1F', dots: 1 }, { name: "O'rtacha", values: D.MLABELS.map(function (_, i) { return Math.round(mean(D.REGIONS.map(function (x) { return x.riskTrend[i]; }))); }).concat([null, null]), color: '#94A3B8', dash: '5 5', width: 2 }] }) }) +
      card({ id: 'rrate', ic: 'list', title: 'Hududlar reytingi', flush: 1, body: table([{ t: '#' }, { t: 'Hudud' }, { t: 'Xavf indeksi', w: '22%' }, { t: 'Ustuvorlik' }, { t: '100 ming aholiga', num: 1 }, { t: "O'zgarish", num: 1 }, { t: 'Ochilish', num: 1 }, { t: '12 oy trend' }],
        rank.map(function (x, i) { return '<tr class="click ' + (x.id === r.id ? 'sel' : '') + '" data-region="' + x.id + '"><td class="muted b">' + (i + 1) + '</td><td><b>' + esc(x.short) + '</b></td><td>' + riskBar(x.risk) + '</td><td>' + pill(x.priority, prTone[x.priority]) + '</td><td class="num">' + x.rate + '</td><td class="num ' + (x.yoy > 0 ? 't-red' : 't-green') + '">' + sgn(x.yoy) + '%</td><td class="num">' + x.clear + '%</td><td>' + inlineSpark(x.riskTrend, heatColor(x.risk)) + '</td></tr>'; })) });
  },
  click: function (e) { var t = e.target.closest('[data-region]'); if (t) { S.selRegion = t.dataset.region; rerender(); return true; } }
};

/* ---------------- OMMAVIY NOROZILIKLAR EHTIMOLI ---------------- */
P.protest = {
  g: 'situation', title: 'Ommaviy noroziliklar ehtimoli', ic: 'megaphone',
  sub: "Ijtimoiy-iqtisodiy, kommunal va axborot signallari asosida hududiy ehtimollik indeksi (TZ 4.2.2.3)",
  sections: [['pmap', 'Indeks xaritasi'], ['pdet', 'Omillar'], ['pdyn', 'Dinamika'], ['pflags', 'Trigger hodisalar'], ['ptbl', 'Hududlar']],
  render: function () {
    var th = S.f.pth || 65, r = D.RG[S.selPRegion || 'FAR'];
    var over = D.REGIONS.filter(function (x) { return x.protest >= th; });
    var lv = function (v) { return v >= 67 ? ['Yuqori', 'p-red'] : v >= 34 ? ["O'rta", 'p-amber'] : ['Past', 'p-green']; };
    var contrib = D.PF.map(function (f, i) { return { k: f.k, v: Math.round(r.pf[i] * f.w * 10) / 10, raw: r.pf[i], d: f.d }; });
    return pageHead(this, exportBtns()) +
      '<div class="note">' + icon('shield', 18) + '<div>Modul faqat <b>hududiy, agregatsiyalangan</b> ko\'rsatkichlar bilan ishlaydi — alohida fuqarolar profillanmaydi. Natija mas\'ul xodimlar uchun tahliliy signal hisoblanadi.</div></div>' +
      '<section class="card"><div class="filters"><span class="fl-label">Ogohlantirish chegarasi:</span><input type="range" class="range" id="pth" min="40" max="90" value="' + th + '" style="width:220px"><b id="pthV" style="min-width:28px">' + th + '</b><span class="pill ' + (over.length ? 'p-red' : 'p-green') + '">' + over.length + ' ta hudud chegaradan yuqori</span><span class="sp"></span><span class="muted small">Model: v1.1 · har chorakda qayta o\'qitiladi · AUC 0.81</span></div></section>' +
      '<div class="g g-21">' +
      card({ id: 'pmap', ic: 'map', title: 'Ehtimollik indeksi', sub: '0–100 · hududni tanlang', body: uzMap(function (x) { return x.protest; }, { sel: r.id, small: function (x) { return (x.protest7 >= 0 ? '+' : '') + x.protest7 + ' / 7 kun'; }, tip: function (x) { return 'Indeks: ' + x.protest + ' (' + lv(x.protest)[0] + ')'; } }), foot: '<div class="scale">Past (0–33) <span class="grad"></span> Yuqori (67–100)</div>' }) +
      card({ id: 'pdet', ic: 'layers', title: esc(r.short) + ': omillar hissasi', body: '<div class="row" style="gap:16px"><div class="ring" style="--v:' + r.protest + ';--c:' + heatColor(r.protest) + '"><div>' + r.protest + '</div></div><div>' + pill(lv(r.protest)[0], lv(r.protest)[1]) + '<div class="small muted" style="margin-top:6px">7 kunlik o\'zgarish: <b class="' + (r.protest7 > 0 ? 't-red' : 't-green') + '">' + (r.protest7 > 0 ? '+' : '') + r.protest7 + '</b></div></div></div>' +
        '<div style="margin-top:16px">' + hbars(contrib.map(function (c) { return { k: c.k, v: c.raw, fv: c.raw + '', sub: '×' + D.PF[contrib.indexOf(c)].w, color: heatColor(c.raw), tip: c.d }; }), { max: 100 }) + '</div>' }) +
      '</div>' +
      '<div class="g g-21">' +
      card({ id: 'pdyn', ic: 'activity', title: 'Haftalik dinamika', sub: esc(r.short) + ' · 12 hafta', body: lineChart({ labels: Array.from({ length: 12 }, function (_, i) { return (i - 11 === 0 ? 'Joriy' : (i - 11) + ' h'); }), h: 240, min: 0, max: 100, threshold: th, series: [{ name: 'Indeks', values: r.protestW, color: '#E85A17', dots: 1 }] }) }) +
      card({ id: 'pflags', ic: 'flame', title: 'Trigger hodisalar', sub: 'red flags', body: '<div class="alerts">' + D.REDFLAGS.map(function (f) { return '<div class="alert" data-region="' + f.r + '"><div class="a-ic ' + f.lvl + '">' + icon('alert', 16) + '</div><div class="a-t"><b>' + esc(f.title) + '</b><p>' + esc(f.d) + '</p></div><time>' + f.t + '</time></div>'; }).join('') + '</div>' }) +
      '</div>' +
      card({ id: 'ptbl', ic: 'list', title: 'Hududlar kesimida', flush: 1, body: table([{ t: 'Hudud' }, { t: 'Indeks', w: '24%' }, { t: 'Daraja' }, { t: '7 kun', num: 1 }, { t: 'Asosiy omil' }, { t: 'Ogohlantirish' }],
        D.REGIONS.slice().sort(function (a, b) { return b.protest - a.protest; }).map(function (x) { var mi = x.pf.indexOf(Math.max.apply(0, x.pf)); return '<tr class="click ' + (x.id === r.id ? 'sel' : '') + '" data-region="' + x.id + '"><td><b>' + esc(x.short) + '</b></td><td>' + riskBar(x.protest) + '</td><td>' + pill(lv(x.protest)[0], lv(x.protest)[1]) + '</td><td class="num ' + (x.protest7 > 0 ? 't-red' : 't-green') + '">' + (x.protest7 > 0 ? '+' : '') + x.protest7 + '</td><td class="small">' + esc(D.PF[mi].k) + '</td><td>' + (x.protest >= th ? pill('Yuborildi', 'p-red') : '<span class="muted small">—</span>') + '</td></tr>'; })) });
  },
  input: function (el) { if (el.id === 'pth') document.getElementById('pthV').textContent = el.value; },
  change: function (el) { if (el.id === 'pth') { S.f.pth = +el.value; rerender(); } },
  click: function (e) { var t = e.target.closest('[data-region]'); if (t) { S.selPRegion = t.dataset.region; rerender(); return true; } }
};

/* ---------------- OMILLAR TAHLILI ---------------- */
P.factors = {
  g: 'situation', title: 'Jinoyat omillari tahlili', ic: 'scale',
  sub: "Korrelyatsiya va ko'p omilli regressiya: jinoyatchilikka ta'sir qiluvchi asosiy omillarni aniqlash (TZ 4.2.2.4)",
  sections: [['corr', 'Korrelyatsiya'], ['reg', 'Regressiya modeli'], ['sc', 'Tarqalish diagrammasi'], ['wi', 'Ssenariy tahlili']],
  render: function () {
    var r = D.RG[S.f.wiReg || 'TSH'];
    return pageHead(this, exportBtns()) +
      '<div class="g g-11">' +
      card({ id: 'corr', ic: 'target', title: 'Korrelyatsiya koeffitsiyentlari', sub: "jinoyatlar (100 ming aholiga) bilan · Pearson r", body: '<div class="hbars">' + D.FACTORS.map(function (f) { var neg = f.r < 0; return '<div class="hbar" style="grid-template-columns:minmax(150px,1.4fr) minmax(0,2fr) auto"><span class="nm" title="' + esc(f.k) + '">' + esc(f.k) + '</span><div style="display:grid;grid-template-columns:1fr 1fr;gap:2px"><div class="bar" style="direction:rtl">' + (neg ? '<i style="width:' + Math.abs(f.r) * 100 + '%;background:#16A36A"></i>' : '') + '</div><div class="bar">' + (!neg ? '<i style="width:' + f.r * 100 + '%;background:' + (f.r > 0.5 ? '#E5484D' : '#E0A21B') + '"></i>' : '') + '</div></div><span class="v">' + (neg ? '−' : '+') + Math.abs(f.r).toFixed(2) + '</span></div>'; }).join('') + '</div><div class="small muted" style="margin-top:12px">Manfiy — teskari bog\'liqlik (omil oshsa, jinoyatchilik kamayadi).</div>' }) +
      card({ id: 'reg', ic: 'cpu', title: "Ko'p omilli regressiya", sub: 'v2.3 · 14 hudud × 36 oy', body: '<div class="mini-kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:14px">' + miniKpi('target', '0.71', 'R²', 'green') + miniKpi('activity', '6.8%', 'MAPE', 'blue') + miniKpi('db', '504', 'kuzatuv', 'purple') + '</div>' +
        table([{ t: 'Omil' }, { t: 'β (standart.)', num: 1 }, { t: 'p-qiymat', num: 1 }, { t: 'Ahamiyati' }], D.FACTORS.map(function (f) { var sig = f.p.indexOf('<') === 0 || parseFloat(f.p) < 0.05; return '<tr><td>' + esc(f.k) + '</td><td class="num b">' + (f.b > 0 ? '+' : '') + f.b.toFixed(2) + '</td><td class="num">' + f.p + '</td><td>' + (sig ? pill('Ahamiyatli', 'p-green') : pill('Ahamiyatsiz', 'p-gray')) + '</td></tr>'; })) }) +
      '</div><div class="g g-11">' +
      card({ id: 'sc', ic: 'activity', title: 'Ishsizlik va jinoyatchilik', sub: '14 hudud', body: scatter({ xl: 'Ishsizlik darajasi, %', yl: '100 ming aholiga jinoyat', pts: D.REGIONS.map(function (x) { return { x: x.unemp, y: x.rate, label: x.short.replace("Qoraqalpog'iston", 'QQR'), color: heatColor(x.risk) }; }) }) }) +
      card({ id: 'wi', ic: 'sliders', title: '"Agar shunday bo\'lsa?" tahlili', sub: 'omil koeffitsiyentlarini o\'zgartiring', right: '<select class="inp" id="wiReg" style="width:auto;padding:6px 32px 6px 10px">' + D.REGIONS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === r.id ? ' selected' : '') + '>' + esc(x.short) + '</option>'; }).join('') + '</select>', body:
        D.FACTORS.slice(0, 5).concat([D.FACTORS[7]]).map(function (f, i) { var k = D.FACTORS.indexOf(f); return '<div class="field" style="margin-bottom:10px"><label style="justify-content:space-between">' + esc(f.k) + '<b id="wiv' + k + '">0%</b></label><input type="range" class="range" data-wf="' + k + '" min="-30" max="30" value="0"></div>'; }).join('') +
        '<div class="row" style="margin-top:14px;padding:14px;border-radius:14px;background:var(--card-2);border:1px solid var(--line)"><div><div class="small muted">Joriy daraja</div><div class="big-num" style="font-size:30px">' + r.rate + '</div></div>' + icon('chevR', 22, 'muted') + '<div><div class="small muted">Prognoz</div><div class="big-num" style="font-size:30px" id="wiOut">' + r.rate + '</div></div><div class="sp"></div><div style="text-align:right"><div class="small muted">Yillik ta\'sir</div><div class="b" id="wiAbs" style="font-size:18px">0 ta</div></div></div>' }) +
      '</div>';
  },
  input: function (el) {
    if (el.dataset.wf == null) return; var r = D.RG[S.f.wiReg || 'TSH'], tot = 0;
    document.querySelectorAll('[data-wf]').forEach(function (s) { var k = +s.dataset.wf, v = +s.value; document.getElementById('wiv' + k).textContent = (v > 0 ? '+' : '') + v + '%'; tot += D.FACTORS[k].b * v / 100; });
    var nv = Math.round(r.rate * (1 + tot)), out = document.getElementById('wiOut'); out.textContent = nv; out.style.color = nv > r.rate ? 'var(--red)' : nv < r.rate ? 'var(--green)' : '';
    var abs = Math.round((nv - r.rate) * r.pop * 10); document.getElementById('wiAbs').textContent = (abs > 0 ? '+' : '') + fmt(abs) + ' ta';
  },
  change: function (el) { if (el.id === 'wiReg') { S.f.wiReg = el.value; rerender(); } }
};

/* ---------------- "Ish jild qo'shish": Manual (Dastlabki ma'lumot) yoki Select (Aniqlov) ---------------- */
var GA = window.GA = window.GA || {};
GA.addCase = function () {
  var pick = S.addMode || 'manual';
  var opt = function (v, ic, t, d) { return '<button class="addc ' + (pick === v ? 'on' : '') + '" data-act="addMode" data-v="' + v + '"><span class="addc-ic">' + icon(ic, 22) + '</span><b>' + t + '</b><span>' + d + '</span><i class="addc-r"></i></button>'; };
  openModal(modalHead("Ish jild qo&#39;shish", 'folder') +
    '<div class="modal-b stack" style="gap:14px"><div class="addg">' +
      opt('manual', 'clip', 'Manual', "Yangi hodisa: vaqt, joy, jinoyat turi va tavsifni qo&#39;lda kiritish — <b>Dastlabki ma&#39;lumot</b> shakli ochiladi") +
      opt('select', 'list', 'Select', "Ro&#39;yxatga olingan hodisani tanlab, u bo&#39;yicha <b>Aniqlov</b> ma&#39;lumotlarini yuritish") + '</div>' +
      (pick === 'select' ? '<div class="field"><label>Ro&#39;yxatga olingan hodisa</label><select class="inp" id="addSel">' + D.CASES.map(function (c) { return '<option value="' + c.id + '"' + (c.id === S.inqCase ? ' selected' : '') + '>' + c.id + ' · ' + esc(c.type) + ' · ' + esc(D.RG[c.region].short + ', ' + c.district) + ' · ' + c.time + '</option>'; }).join('') + '</select></div>' : '') +
    '</div><div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="addGo">' + icon('chevR', 16) + (pick === 'select' ? ' Aniqlovni ochish' : ' Dastlabki ma&#39;lumotni ochish') + '</button></div>');
};
GA.addMode = function (el) { S.addMode = el.dataset.v; GA.addCase(); };
GA.addGo = function () {
  var sel = document.getElementById('addSel');
  if ((S.addMode || 'manual') === 'select') { S.inqCase = sel ? sel.value : D.CASES[0].id; closeOverlay(); addAudit('Ish jild qo\'shish (Select) — aniqlov ochildi', S.inqCase); go('inquiry'); }
  else { S.draft = null; S.draftErr = null; closeOverlay(); addAudit('Ish jild qo\'shish (Manual) — dastlabki ma\'lumot shakli'); go('crime-new'); }
};

/* ---------------- Jinoyatlar ro'yxati → Ish jildi (ruxsat bo'lsa) ---------------- */
var XCASES = window.XCASES = window.XCASES || {};
// Ruxsat: rol Ish jildini ko'ra olishi kerak; "Maxfiy" — faqat Administrator, Rahbar yoki ishga mas'ul xodim
function crimeAccess(c) {
  if (typeof allowed === 'function' && !allowed('case')) return { ok: false, why: "Rolingiz uchun Ish jildi yopiq" };
  if (c.priv === 'Maxfiy' && ['admin', 'rahbar'].indexOf(S.role) < 0) {
    var u = (typeof me === 'function' && me().user) || '';
    if (!u || c.officer.indexOf(u.split(' ').pop()) < 0) return { ok: false, why: "Maxfiy ish — faqat mas'ul xodim (" + c.officer + ") va rahbariyat uchun" };
  }
  return { ok: true };
}
function caseFromCrime(cr) {
  if (XCASES[cr.id]) return XCASES[cr.id];
  var t = D.TY[cr.type], R = prng(hashCode(cr.id)), ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); };
  var streets = ["Amir Temur ko'chasi", "Bunyodkor shoh ko'chasi", "Mustaqillik ko'chasi", 'Navoiy ko\'chasi', "Bog'ishamol ko'chasi", 'Qatortol ko\'chasi', 'Farobiy ko\'chasi'];
  var place = streets[ri(0, streets.length - 1)] + ', ' + ri(2, 120) + '-uy atrofi';
  var hm = cr.time.split(':'), add = function (m) { var x = (+hm[0]) * 60 + (+hm[1]) + m; return String(Math.floor(x / 60) % 24).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
  var c = { id: cr.id, gen: true, priv: cr.priv, officer: cr.officer, type: t.name, art: t.art, region: cr.region, district: cr.district, place: place, time: cr.date + ' ' + cr.time, status: cr.status,
    cams: ri(0, 6), wit: ri(0, 3), appeals: 1, x: cr.x, y: cr.y, suspects: [],
    desc: t.name + " bo'yicha xabar ro'yxatga olingan. Voqea joyiga tezkor guruh yuborildi, jabrlanuvchidan ariza qabul qilindi. Holatlar aniqlanmoqda.",
    chrono: [[cr.time, "Hodisa haqida xabar (102 / ariza)"], [add(ri(4, 12)), "JXK ga ro'yxatga olindi"], [add(ri(15, 30)), 'Tezkor guruh voqea joyiga yetib keldi'], [add(ri(40, 90)), "Voqea joyi ko'zdan kechirildi, bayonnoma tuzildi"]] };
  XCASES[cr.id] = c; return c;
}
GA.crimeOpen = function (id) {
  var cr = D.crimes.filter(function (x) { return x.id === id; })[0]; if (!cr) return;
  var acc = crimeAccess(cr);
  if (!acc.ok) {
    addAudit("Ish jildiga ruxsatsiz kirish urinishi", id);
    openModal(modalHead('Ruxsat yo&#39;q', 'lock') + '<div class="modal-b stack" style="gap:12px"><div class="note warn">' + icon('lock', 18) + '<div><b>' + cr.id + '</b> · ' + esc(D.TY[cr.type].name) + '<br>' + esc(acc.why) + '.</div></div>' +
      '<div class="small muted">Ruxsat so&#39;rovi rahbarga yuboriladi. Tasdiqlansa, ish jildi sizga ochiladi. Urinish audit jurnaliga yozildi.</div></div>' +
      '<div class="modal-f"><button class="btn" data-act="close">Yopish</button><button class="btn btn-pri" data-act="crimeAsk" data-id="' + cr.id + '">' + icon('send', 15) + ' Ruxsat so&#39;rash</button></div>');
    return;
  }
  var c = D.CASES.filter(function (x) { return x.id === id; })[0] || caseFromCrime(cr);
  S.selCase = c.id; S.caseTab = 'overview'; S.hlCrime = id;
  addAudit("Ish jildini ochdi (Jinoyatlar ro'yxatidan)", id);
  go('case');
};
GA.crimeAsk = function (el) { addAudit("Ish jildiga ruxsat so'radi", el.dataset.id); closeOverlay(); toast("Ruxsat so'rovi rahbarga yuborildi"); };
