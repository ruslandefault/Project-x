/* ==========================================================================
   ISH JILDI → gumonlanuvchi profili: "Alibi tekshiruvi".
   Gumonlanuvchining so'roqdagi da'vosi ("19:40–23:20 uyda edim") 5 ta manba
   bilan bitta vaqt chizig'ida solishtiriladi: uy interneti, telefon (tayanch
   stansiya), kameralar, bank kartasi, taksi. Har qayd da'vo qilingan joyga
   masofasi bo'yicha ✓ mos / ~ noaniq / ✗ zid deb baholanadi, qamrov bo'shliqlari
   ko'rsatiladi, yakuniy xulosa va ishonchlilik foizi chiqadi.
   Ko'rsatma versiyalari (1-, 2-so'roq) almashtirilib solishtiriladi.
   "Guvohlik tafsilotlari": ko'rsatmadagi mayda gaplar (teleko'rsatuv, ovqat buyurtmasi,
   onlayn o'yin, ob-havo, sport uchrashuvi) o'sha tafsilotni mustaqil biladigan manba bilan tekshiriladi.
   Barcha qaydlar deterministik to'qima (hashCode/prng). P['case'].profile o'raladi.
   ========================================================================== */
var ALB = window.ALB = window.ALB || {}; // ichki API: js/alibi_iq.js (so'roq yordamchisi, solishtirish)
(function () {
  var W0 = -120, W1 = 120, SPAN = W1 - W0;
  var LANES = [
    ['wifi', 'Uy interneti', 'globe', 'Internet provayder', .7],
    ['bs', 'Telefon (tayanch stansiya)', 'phone', 'Mobil operator', .5],
    ['cam', 'Kameralar', 'eye', '"Xavfsiz shahar"', 1],
    ['card', 'Bank kartasi', 'db', 'Bank protsessingi', .9],
    ['taxi', 'Taksi', 'car', 'Taksi agregatori', .8]
  ];
  var LN = {}; LANES.forEach(function (l, i) { LN[l[0]] = i; });
  var CACHE = {};

  function t0Of(c) { var m = String(c.time).match(/(\d\d):(\d\d)/); return m ? +m[1] * 60 + +m[2] : 1300; }
  function hmR(t0, rel) { var m = ((t0 + Math.round(rel)) % 1440 + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function X(rel) { return ((Math.max(W0, Math.min(W1, rel)) - W0) / SPAN * 100).toFixed(2) + '%'; }
  function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
  function km(v) { return (Math.round(v * 10) / 10).toFixed(1); }

  /* ---------------- Ma'lumot modeli ---------------- */
  function model(s, c) {
    if (CACHE[s.id]) return CACHE[s.id];
    var p = profileOf(s, c), R = prng(hashCode('alibi' + s.id)), ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); };
    var pick = function (a) { return a[Math.floor(R() * a.length)]; };
    var reg = D.RG[c.region] || { d: [c.district || 'Markaz'] }, ds = (reg.d || []).filter(function (d) { return d !== c.district; });
    var homeD = String(p.id.address).split(',')[0], remote = /Masofaviy/i.test(c.place);
    var d0 = 4.6 + R() * 3.6, ang = R() * Math.PI * 2, sc = { x: Math.cos(ang) * d0, y: Math.sin(ang) * d0 };
    var mid = function (f, j) { return { x: sc.x * f + (R() - .5) * j, y: sc.y * f + (R() - .5) * j }; };
    var friendN = (p.contacts.filter(function (x) { return !/gumonlanuvchi/.test(x[1]); })[0] || ['Karimov Anvar'])[0];
    var otherD = ds.filter(function (d) { return d !== homeD; });
    var L = {
      home: { x: (R() - .5) * .2, y: (R() - .5) * .2, n: p.id.address, d: homeD },
      scene: { x: sc.x, y: sc.y, n: remote ? 'Jamoat Wi-Fi nuqtasi, ' + (c.district || homeD) : c.place, d: c.district || homeD },
      transit: Object.assign(mid(.55, .6), { n: (pick(otherD) || homeD) + ' tumani, magistral', d: '' }),
      friend: Object.assign(mid(1, 0), { n: (c.district || homeD) + ', ' + friendN + 'ning uyi', d: c.district }),
      wide: Object.assign({}, mid(3.6 / d0, 0), { n: (pick(otherD) || homeD) + ' (keng qamrovli stansiya)', d: '' })
    };
    var fa = R() * Math.PI * 2; L.friend.x += Math.cos(fa) * 1.3; L.friend.y += Math.sin(fa) * 1.3;
    L.transit.d = L.transit.n.split(' tumani')[0]; L.wide.d = L.wide.n.split(' (')[0];
    var bsId = function () { return 'BS #' + c.region + '-' + ri(1100, 1899); };
    var camE = p.move.filter(function (m) { return m[4] === 'red'; })[0];
    var camId = camE ? camE[1].replace('Kamera ', '') : '#' + c.region + '-0' + ri(100, 899);
    var sum = function () { return (ri(8, 95) * 1000).toLocaleString('ru-RU').replace(/ /g, ' ') + " so'm"; };
    var kind = s.geo && s.face >= 80 ? 'G' : s.geo ? 'P' : 'I';
    var E = [], ev = function (lane, a, b, loc, lbl, sub, acc, w) { E.push({ lane: lane, a: a, b: b == null ? a : b, loc: loc, lbl: lbl, sub: sub || '', acc: acc, w: w == null ? LANES[LN[lane]][4] : w }); };
    var router = 'Router (MAC •• ' + ri(10, 99) + ')';
    if (kind === 'G') {
      ev('wifi', W0, -58, 'home', 'Uy routeriga ulangan', router, .05);
      ev('wifi', 74, W1, 'home', 'Uy routeriga qayta ulangan', router, .05);
      ev('bs', W0, -52, 'home', bsId(), homeD, 1.2); ev('bs', -44, -14, 'transit', bsId(), L.transit.d, 1.2);
      ev('bs', -12, 22, 'scene', bsId(), L.scene.d, 1.2); ev('bs', 28, 62, 'transit', bsId(), L.transit.d, 1.2); ev('bs', 68, W1, 'home', bsId(), homeD, 1.2);
      ev('cam', 4, null, 'scene', 'Kamera ' + camId, 'Yuz mosligi ' + s.face + '%', .05, s.face / 100);
      ev('cam', 12, null, 'scene', 'Kamera #' + c.region + '-0' + ri(100, 899), 'Yuz mosligi ' + (s.face - ri(3, 8)) + '%', .5, (s.face - 6) / 100);
      ev('card', -64, null, 'home', "Do'kon, uy yaqinida", sum(), .15);
      ev('taxi', 33, 66, 'scene', 'Buyurtma: hodisa hududidan → uy', sum(), .4);
    } else if (kind === 'P') {
      ev('wifi', W0, -48, 'home', 'Uy routeriga ulangan', router, .05);
      ev('wifi', 52, W1, 'home', 'Uy routeriga qayta ulangan', router, .05);
      ev('bs', W0, -40, 'home', bsId(), homeD, 1.2); ev('bs', -34, 40, 'wide', bsId(), L.wide.d, 2.2); ev('bs', 46, W1, 'home', bsId(), homeD, 1.2);
      ev('cam', -95, null, 'home', 'Kamera, uy yaqinida', "Avtomobil raqami (DRN) qayd etildi", .1);
      if (s.face) ev('cam', 6, null, 'scene', 'Kamera ' + camId, 'Yuz mosligi ' + s.face + '% (past aniqlik)', .05, s.face / 100 * .9);
      ev('card', -58, null, 'home', "Do'kon, uy yaqinida", sum(), .15);
    } else {
      ev('wifi', W0, W1, 'home', 'Uy routeriga ulangan', router, .05);
      ev('bs', W0, W1, 'home', bsId(), homeD, 1.2);
      ev('cam', -88, null, 'home', 'Kamera, uy yaqinida', 'Yuz mosligi ' + ri(86, 94) + '%', .1);
      ev('card', -26, null, 'home', "Do'kon, uy yaqinida", sum(), .15);
      ev('card', 41, null, 'home', 'Dorixona, uy yaqinida', sum(), .15);
    }
    // so'roq bayonnomalari (ko'rsatma versiyalari)
    var V = [{ n: 1, when: '01.12.2026 · 02:30', loc: 'home', a: -110, b: kind === 'I' ? 115 : 100, txt: 'home' }];
    if (kind === 'G') V.push({ n: 2, when: '01.12.2026 · 09:15', loc: 'friend', a: -105, b: 40, txt: 'friend', who: friendN });
    var Mo = CACHE[s.id] = { L: L, E: E, V: V, kind: kind, d0: d0, friendN: friendN, base: V.length };
    if (ALB.loadV) ALB.loadV(s, c, Mo); // so'roq yordamchisi yozgan ko'rsatmalar (js/alibi_iq.js)
    return Mo;
  }

  function evaluate(M, v) {
    var P = M.L[v.loc], sup = 0, con = 0, cov = [], items = [];
    M.E.forEach(function (e) {
      var d = dist(M.L[e.loc], P), r = d <= e.acc + .6 ? 'y' : d <= e.acc + 1.9 ? 'm' : 'n';
      var inC = e.b >= v.a && e.a <= v.b;
      e.r = r; e.d = d; e.inC = inC;
      if (!inC) return;
      if (r === 'y') sup += e.w; else if (r === 'm') { sup += e.w * .4; con += e.w * .25; } else con += e.w;
      if (r !== 'm') cov.push([Math.max(v.a, e.a - (e.a === e.b ? 10 : 0)), Math.min(v.b, e.b + (e.a === e.b ? 10 : 0))]);
      items.push(e);
    });
    cov.sort(function (a, b) { return a[0] - b[0]; });
    var merged = []; cov.forEach(function (x) { var l = merged[merged.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else merged.push(x.slice()); });
    var covered = merged.reduce(function (t, x) { return t + (x[1] - x[0]); }, 0), len = v.b - v.a, gaps = [], cur = v.a;
    merged.forEach(function (x) { if (x[0] - cur >= 20) gaps.push([cur, x[0]]); cur = Math.max(cur, x[1]); });
    if (v.b - cur >= 20) gaps.push([cur, v.b]);
    var cf = covered / len, pct = Math.round(100 * Math.min(1, cf + .05) * (sup / Math.max(.01, sup + 3 * con)));
    if (con >= 1) pct = Math.min(pct, 25);
    var verdict = con >= 1 ? ['Alibi rad etildi', 'red'] : con > 0 || pct < 70 || cf < .8 ? ['Alibi tasdiqlanmadi', 'amber'] : ['Alibi tasdiqlandi', 'green'];
    return { pct: pct, cov: Math.round(cf * 100), gaps: gaps, verdict: verdict, n: items.filter(function (e) { return e.r === 'n'; }).length, y: items.filter(function (e) { return e.r === 'y'; }).length, m: items.filter(function (e) { return e.r === 'm'; }).length, items: items };
  }

  function st(id) { S.alibi = S.alibi || {}; return S.alibi[id] = S.alibi[id] || { v: 0, step: -1, done: false }; }

  /* ---------------- Karta ---------------- */
  function cardHTML(c, s) {
    var M = model(s, c), o = st(s.id), v = M.V[o.v] || M.V[0], t0 = t0Of(c), R = evaluate(M, v), P = M.L[v.loc];
    var ready = function (i) { return o.done || i < o.step; };
    var quote = v.say ? v.say : v.txt === 'home' ? 'Kechqurun soat ' + hmR(t0, v.a) + ' dan ' + hmR(t0, v.b) + " gacha uyda edim, televizor ko'rdim, hech qayerga chiqmadim."
      : 'Soat ' + hmR(t0, v.a) + ' dan ' + hmR(t0, v.b) + " gacha do'stimning uyida edim, keyin taksida uyga qaytdim.";
    var vers = M.V.length > 1 ? '<div class="al-vers">' + M.V.map(function (x, i) { return '<button class="chip' + (i === o.v ? ' on' : '') + '" data-act="alVer" data-i="' + i + '" data-sid="' + s.id + '">' + x.n + "-so'roq</button>"; }).join('') + '<span class="pill p-amber">' + icon('alert', 12) + " Ko'rsatma o'zgargan</span></div>" : '';
    var claim = '<div class="al-claim"><div class="al-qh">' + icon('msg', 15) + '<b>Gumonlanuvchi da\'vosi</b><span class="muted small">' + esc(v.when) + '</span>' + (ALB.claimBtn ? ALB.claimBtn(c, s, o) : '') + '</div>' + vers +
      '<blockquote' + (v.say ? ' data-notr' : '') + '>«' + esc(quote) + '»</blockquote>' +
      '<div class="al-kv"><span>Da\'vo qilingan joy</span><b data-notr>' + esc(P.n) + '</b>' +
      '<span>Oraliq</span><b>' + hmR(t0, v.a) + ' – ' + hmR(t0, v.b) + ' <i class="muted">(' + (v.b - v.a) + ' daqiqa)</i></b>' +
      '<span>Hodisa</span><b>' + hmR(t0, 0) + ' · <i data-notr>' + esc(M.L.scene.n) + '</i> <i class="muted">(' + km(dist(M.L.scene, P)) + ' km)</i></b></div></div>';
    var vb = o.done ? '<div class="al-verd ' + R.verdict[1] + '"><div class="ring" style="--v:' + R.pct + ';--c:var(--' + R.verdict[1] + ');width:96px;height:96px"><div style="width:76px;height:76px;font-size:22px">' + R.pct + '%</div></div>' +
      '<div><div class="small muted">Alibi ishonchliligi</div><b class="al-vt">' + R.verdict[0] + '</b><div class="al-cnt"><span class="y">✓ ' + R.y + ' mos</span><span class="m">~ ' + R.m + ' noaniq</span><span class="n">✗ ' + R.n + ' zid</span></div>' +
      '<div class="small muted">Qamrov: ' + R.cov + '% · ' + LANES.length + ' manba</div>' + boardBtns(c, s, o) + '</div></div>'
      : '<div class="al-verd wait"><div class="al-wic">' + icon(o.step >= 0 ? 'refresh' : 'search', 26) + '</div><div><b class="al-vt">' + (o.step >= 0 ? "Manbalar so'ralmoqda…" : 'Tekshirilmagan') + '</b><div class="small muted">' + (o.step >= 0 ? o.step + ' / ' + LANES.length + ' manba javob berdi' : "Da'vo 5 ta manba bilan solishtiriladi; har so'rov audit jurnaliga yoziladi") + '</div>' +
        (o.step < 0 ? '<button class="btn btn-sm btn-pri" data-act="alRun" data-sid="' + s.id + '" style="margin-top:10px">' + icon('play', 14) + ' Manbalarni tekshirish</button>' : '') + '</div></div>';

    var ticks = ''; for (var t = W0; t <= W1; t += 30) ticks += '<span style="left:' + X(t) + '">' + hmR(t0, t) + '</span>';
    var band = '<i class="al-band" style="left:' + X(v.a) + ';width:calc(' + X(v.b) + ' - ' + X(v.a) + ')"></i><i class="al-now" style="left:' + X(0) + '"></i>';
    var gaps = o.done ? R.gaps.map(function (g) { return '<i class="al-gap" style="left:' + X(g[0]) + ';width:calc(' + X(g[1]) + ' - ' + X(g[0]) + ')"></i>'; }).join('') : '';
    var tip = function (e) { return esc(hmR(t0, e.a) + (e.b !== e.a ? '–' + hmR(t0, e.b) : '') + ' · ' + e.lbl + (e.sub ? ' · ' + e.sub : '') + ' · ' + M.L[e.loc].n + ' · ' + km(e.d) + ' km'); };
    var lanes = LANES.map(function (l, i) {
      var evs = M.E.filter(function (e) { return e.lane === l[0]; }), body;
      if (ready(i)) body = evs.length ? evs.map(function (e) {
        var cls = 'al-ev ' + e.r + (e.inC ? '' : ' out') + (e.a === e.b ? ' pt' : '');
        return e.a === e.b ? '<i class="' + cls + '" style="left:' + X(e.a) + '" data-tip="' + tip(e) + '"></i>'
          : '<i class="' + cls + '" style="left:' + X(e.a) + ';width:calc(' + X(e.b) + ' - ' + X(e.a) + ')" data-tip="' + tip(e) + '"><b>' + esc(e.a === W0 || e.b - e.a > 50 ? (l[0] === 'bs' ? e.sub : e.lbl) : '') + '</b></i>';
      }).join('') : '<em class="al-none">shu oraliqda qayd yo\'q</em>';
      else body = '<em class="al-none' + (i === o.step ? ' load' : '') + '">' + (i === o.step ? "so'rov yuborildi…" : "so'rov yuborilmagan") + '</em>';
      return '<div class="al-ln"><div class="al-lb">' + icon(l[2], 14) + '<div><b>' + l[1] + '</b><small>' + l[3] + '</small></div></div><div class="al-tr">' + body + '</div></div>';
    }).join('');

    // masofa grafigi: har qaydning da'vo qilingan joydan uzoqligi
    var mx = Math.max(2, Math.ceil(Math.max.apply(null, M.E.map(function (e) { return e.d; })) + .5)), Y = function (d) { return (100 - Math.min(d, mx) / mx * 86 - 6).toFixed(1); };
    var shown = o.done ? M.E : M.E.filter(function (e) { return o.step > LN[e.lane]; });
    var paths = shown.filter(function (e) { return e.a !== e.b; }).map(function (e) { return '<path class="' + e.r + (e.inC ? '' : ' out') + '" d="M' + X(e.a).replace('%', '') + ',' + Y(e.d) + ' H' + X(e.b).replace('%', '') + '"/>'; }).join('');
    var dots = shown.filter(function (e) { return e.a === e.b; }).map(function (e) { return '<i class="al-dot ' + e.r + (e.inC ? '' : ' out') + '" style="left:' + X(e.a) + ';top:' + Y(e.d) + '%" data-tip="' + tip(e) + '"></i>'; }).join('');
    var thr = '<i class="al-thr" style="top:' + Y(1.5) + '%"></i>';
    var chart = '<div class="al-ln al-ch"><div class="al-lb">' + icon('route', 14) + '<div><b>Da\'vo qilingan joydan masofa</b><small>0 – ' + mx + ' km</small></div></div><div class="al-tr">' + thr +
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + paths + '</svg>' + dots + '<span class="al-y0">0 km</span><span class="al-y1">' + mx + ' km</span></div></div>';

    var timeline = '<div class="al-tl"><div class="al-ov">' + band + gaps + '<span class="al-nowl" style="left:' + X(0) + '">Hodisa ' + hmR(t0, 0) + '</span></div>' + lanes + chart +
      '<div class="al-ln al-axln"><div></div><div class="al-ax">' + ticks + '</div></div></div>';

    var finds = '';
    if (o.done) {
      var rowF = function (e) {
        var l = LANES[LN[e.lane]], t = hmR(t0, e.a) + (e.b !== e.a ? '–' + hmR(t0, e.b) : '');
        var why = e.r === 'n' ? "da'vo qilingan joydan " + km(e.d) + ' km uzoqda' : e.r === 'm' ? 'qamrov keng, joyni aniq tasdiqlamaydi' : "da'voga mos";
        return '<div class="al-f ' + e.r + '"><i>' + (e.r === 'n' ? '✗' : e.r === 'm' ? '~' : '✓') + '</i><time>' + t + '</time><div class="grow"><b><span>' + l[1] + ':</span> <span' + (e.lane === 'bs' ? ' data-notr' : '') + '>' + esc(e.lbl) + '</span></b><small><span data-notr>' + esc(M.L[e.loc].n) + '</span>' + (e.sub && e.lane !== 'bs' ? ' · <span>' + esc(e.sub) + '</span>' : '') + ' <span>— ' + why + '</span></small></div></div>';
      };
      var ord = R.items.slice().sort(function (a, b) { return 'nmy'.indexOf(a.r) - 'nmy'.indexOf(b.r) || b.w - a.w; });
      finds = '<div class="al-fs"><div class="b small" style="margin-bottom:6px">Asosiy topilmalar</div>' + ord.slice(0, 6).map(rowF).join('') + (ord.length > 6 ? '<div class="al-more">+ ' + (ord.length - 6) + ' ta qayd yana · vaqt chizig\'ida ko\'rsatilgan</div>' : '') +
        R.gaps.map(function (g) { return '<div class="al-f g"><i>?</i><time>' + hmR(t0, g[0]) + '–' + hmR(t0, g[1]) + '</time><div class="grow"><b>Ma\'lumot yo\'q · ' + Math.round(g[1] - g[0]) + ' daqiqa</b><small>Hech bir manbada qayd yo\'q — bu oraliq tasdiqlanmaydi ham, rad etilmaydi ham</small></div></div>'; }).join('') +
        '</div><div class="note warn" style="margin-top:12px">' + icon('info', 16) + '<div>Alibi tekshiruvi <b>ehtimoliy</b>: tayanch stansiya joyni 1–2 km aniqlikda beradi, kamera yuz mosligi dalil emas. Yakuniy baho tergovchi tomonidan beriladi.</div></div>';
    }
    return card({ id: 'p-alibi', ic: 'clock', title: 'Alibi tekshiruvi', sub: "da'vo 5 ta manba bilan solishtiriladi", right: LANES.map(function (l) { return SRC_TAG(l[3]); }).join(''),
      body: '<div class="al-top">' + claim + vb + '</div>' + timeline + '<div class="al-lg"><span><i class="y"></i>mos</span><span><i class="m"></i>noaniq</span><span><i class="n"></i>zid</span><span><i class="band"></i>da\'vo oralig\'i</span><span><i class="gap"></i>ma\'lumot yo\'q</span><span><i class="out"></i>oraliqdan tashqari</span></div>' + (o.done ? detHTML(c, s, o) : '') + (ALB.cmpHTML ? ALB.cmpHTML(c, s, o) : '') + finds });
  }

  /* ---------------- Guvohlik tafsiloti: teleko'rsatuv ----------------
     "Televizor ko'rdim" degan gap tafsiloti (kanal, vaqt, ko'rsatuv) ikki manba bilan
     tekshiriladi: kanallarning efir jadvali (EPG) — o'sha paytda bu ko'rsatuv rostdan
     berilganmi, takroriy efirmi (mazmunini avvaldan bilishi mumkin); uy IPTV pristavkasi
     qaydlari — televizor o'sha kanalda yoqilganmi. Kanallar va ko'rsatuvlar to'qima. */
  var TV_CH = {
    'Diyor TV': [['Kechki xabarlar', 30, 'Yangiliklar'], ['Mahalla sirlari, {n}-qism', 45, 'Serial'], ['Tungi suhbat', 50, "Ko'rsatuv"], ['Kumush yo\'l', 100, 'Film'], ['Tog\'dagi chiroq', 95, 'Film']],
    'Sahro 24': [['Sahro yangiliklari', 30, 'Yangiliklar'], ['Kechki suhbat', 50, "Ko'rsatuv"], ['Hujjatli film: Ipak yo\'li karvoni', 55, 'Hujjatli'], ['Iqtisod soati', 40, "Ko'rsatuv"]],
    'Kinoteka HD': [['Yolg\'iz otliq', 105, 'Film'], ['Shamol qizi', 95, 'Film'], ['Uchinchi eshik', 110, 'Film'], ['Bahor kelganda', 100, 'Film']],
    'Sport Arena': [['Sport xabarlari', 20, 'Sport'], ['Futbol sharhi', 40, 'Sport'], ['Boks kechasi', 90, 'Sport'], ['Basketbol sharhi', 40, 'Sport']],
    'Navro\'z TV': [['Navro\'z shousi', 60, "Ko'rsatuv"], ['Ikki yurak, {n}-qism', 45, 'Serial'], ['Kechki konsert', 70, 'Konsert']],
    'Musiqa Bir': [['Klip-parad', 60, 'Musiqa'], ['Jonli konsert', 90, 'Konsert'], ['Tungi ritm', 60, 'Musiqa']]
  };
  var TV_NAMES = Object.keys(TV_CH), TV_COL = { 'Diyor TV': '#2F6BF0', 'Sahro 24': '#B7791F', 'Kinoteka HD': '#7C3AED', 'Sport Arena': '#16A34A', 'Navro\'z TV': '#DB2777', 'Musiqa Bir': '#0891B2' };
  var TV_CACHE = {};
  function epg(c, ch) {
    var k = c.id + ch; if (TV_CACHE[k]) return TV_CACHE[k]; if (!TV_CH[ch]) return []; // noma'lum kanal — jadval bo'sh
    var R = prng(hashCode('epg' + k)), pool = TV_CH[ch], out = [], t = -300 - Math.floor(R() * 40), ep = 10 + Math.floor(R() * 40);
    while (t < 320) { var p = pool[Math.floor(R() * pool.length)], d = p[1] + (p[2] === 'Film' ? Math.floor(R() * 4) * 5 : 0); out.push({ a: t, b: t + d, t: p[0].replace('{n}', ep++), k: p[2] }); t += d; }
    return TV_CACHE[k] = out;
  }
  // ssenariy ko'rsatuvini jadvalga majburan qo'yish (gumonlanuvchi aytgan efir)
  function epgForce(c, ch, a, b, title, kind) {
    var L = epg(c, ch).filter(function (x) { return x.b <= a || x.a >= b; });
    epg(c, ch).forEach(function (x) { if (x.a < a && x.b > a) L.push({ a: x.a, b: a, t: x.t, k: x.k }); if (x.a < b && x.b > b) L.push({ a: b, b: x.b, t: x.t, k: x.k }); });
    L.push({ a: a, b: b, t: title, k: kind }); L.sort(function (x, y) { return x.a - y.a; }); TV_CACHE[c.id + ch] = L;
  }
  // gumonlanuvchilar aytgan efirlar va sport uchrashuvlari — ish (kecha) uchun bir marta, hammaga bir xil jadval
  var FORCED = {};
  function forceCase(c) {
    if (FORCED[c.id]) return; FORCED[c.id] = 1;
    epgForce(c, 'Diyor TV', -40, 65, 'Qora sandiq', 'Film');
    epgForce(c, 'Sahro 24', -85, -35, 'Kechki suhbat', "Ko'rsatuv"); epgForce(c, 'Sahro 24', -35, -5, 'Sahro yangiliklari', 'Yangiliklar');
    epgForce(c, 'Kinoteka HD', -70, 40, 'Sokin daryo', 'Film');
    MATCHES.forEach(function (m) { epgForce(c, m.ch, m.a, m.b, m.t, 'Sport'); });
  }
  function tvModel(s, c) {
    var M = model(s, c); forceCase(c); if (M.tv) return M.tv;
    var t0 = t0Of(c), tv = { iptv: null, claims: [] };
    if (M.kind === 'G') {
      tv.claims = [{ ch: 'Diyor TV', rel: -40, title: 'Qora sandiq', say: "Soat " + hmR(t0, -40) + " da «Diyor TV»da «Qora sandiq» filmini boshidan oxirigacha ko'rdim, oxirida qahramon sandiqni daryoga tashlaydi." },
        { ch: 'Sport Arena', rel: -30, title: 'Superliga', say: "Do'stim bilan «Sport Arena»da Superliga o'yinini ko'rdik, " + hmR(t0, -30) + " da boshlangan edi." }];
      tv.prem = { 'Qora sandiq': 2 }; // premyera hodisadan 2 kun oldin bo'lgan — mazmunini avvaldan bilishi mumkin
      tv.iptv = [[-300, -52, 'Diyor TV'], [-48, 78, null], [80, 300, 'Sport Arena']];
    } else if (M.kind === 'P') {
      tv.claims = [{ ch: 'Sahro 24', rel: -10, title: 'Kechki suhbat', say: "Soat " + hmR(t0, -10) + " larda «Sahro 24»da «Kechki suhbat» ko'rsatuvini ko'rib o'tirgandim." }];
    } else {
      tv.claims = [{ ch: 'Kinoteka HD', rel: -55, title: 'Sokin daryo', say: "Soat " + hmR(t0, -55) + " da «Kinoteka HD»da «Sokin daryo» filmi boshlandi, oxirigacha ko'rdim." }];
      tv.iptv = [[-300, 50, 'Kinoteka HD'], [50, 300, 'Sahro 24']];
    }
    return M.tv = tv;
  }
  function relOf(t0, hhmm) { var m = String(hhmm || '').match(/(\d{1,2}):(\d{2})/); if (!m) return null; var r = +m[1] * 60 + +m[2] - t0; if (r < -720) r += 1440; if (r > 720) r -= 1440; return r; }
  function caseDate(c, back) { var m = String(c.time).match(/(\d\d)\.(\d\d)\.(\d{4})/); if (!m) return ''; var d = new Date(+m[3], +m[2] - 1, +m[1] - back); return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear(); }
  function norm(x) { return String(x || '').toLowerCase().replace(/[«»"'ʻʼ‘’`]/g, '').replace(/\s+/g, ' ').trim(); }
  // q: { ch, rel, title } → topilmalar ro'yxati va umumiy xulosa
  function tvCheck(s, c, q) {
    var tv = tvModel(s, c), t0 = t0Of(c), out = [], L = epg(c, q.ch), at = L.filter(function (x) { return x.a <= q.rel && x.b > q.rel; })[0];
    var want = norm(q.title), match = function (x) { return want && (norm(x.t).indexOf(want) >= 0 || want.indexOf(norm(x.t)) >= 0); };
    var span = function (x) { return hmR(t0, x.a) + '–' + hmR(t0, x.b); };
    var T = function (x) { return '<span>' + esc(x) + '</span>'; }, N = function (x) { return '<span data-notr>' + esc(x) + '</span>'; }; // tarjima bo'laklari: T — o'giriladi, N — nom
    if (at && match(at)) out.push({ r: 'y', src: 'Efir jadvali', t: N('«' + at.t + '»') + ' · ' + T(span(at)) + ' · ' + N(q.ch) + ': ' + T('efirga uzatilgan'), d: T("Aytilgan vaqtda shu kanalda aynan shu ko'rsatuv bo'lgan") });
    else {
      var where = []; TV_NAMES.forEach(function (ch) { epg(c, ch).forEach(function (x) { if (match(x) && x.b > W0 - 60 && x.a < W1 + 60) where.push([ch, x]); }); });
      where.sort(function (u, w) { return Math.abs(u[1].a - q.rel) - Math.abs(w[1].a - q.rel); }); // aytilgan vaqtga eng yaqin efir
      out.push({ r: 'n', src: 'Efir jadvali', t: T(hmR(t0, q.rel)) + ' · ' + N(q.ch) + ': ' + (at ? N('«' + at.t + '»') + ' ' + T('(' + at.k.toLowerCase() + ')') + ' ' + T('berilgan') : T("efir bo'lmagan")),
        d: where.length ? N('«' + where[0][1].t + '»') + ' ' + T('aslida') + ' ' + T(span(where[0][1])) + ' · ' + N(where[0][0]) : N('«' + q.title + '»') + ' — ' + T("shu kechada hech bir kanal jadvalida yo'q") });
    }
    var hit = at && match(at) ? at : null, prem = hit && tv.prem && tv.prem[hit.t];
    if (hit) out.push(prem ? { r: 'm', src: 'Efir jadvali', t: T('Takroriy efir · premyera:') + ' ' + T(caseDate(c, prem)), d: T("Mazmunini avvaldan bilishi mumkin — syujetni aytib berishi ko'rganini isbotlamaydi") }
      : { r: 'y', src: 'Efir jadvali', t: T("Birinchi efir — oldin ko'rsatilmagan"), d: T("Syujet tafsilotlarini faqat shu kecha ko'rib bilishi mumkin edi") });
    var M0 = model(s, c), vq = q.loc ? { loc: q.loc } : M0.V[q.v] || M0.V[0], cl0 = function (r) { return Math.max(-150, Math.min(150, r)); };
    if (vq.loc !== 'home') out.push({ r: '-', src: 'IPTV pristavka', t: T("Da'vo uydan tashqarida — uy pristavkasi bu ko'rsatmaga taalluqli emas"), d: T("Do'stining uyidagi televizor bo'yicha provayderga alohida so'rov kerak") });
    else if (!tv.iptv) out.push({ r: '-', src: 'IPTV pristavka', t: T("Uyda IPTV yo'q (antenna orqali)"), d: T("Televizor yoqilganini provayder ma'lumoti bilan tekshirib bo'lmaydi") });
    else {
      var seg = tv.iptv.filter(function (x) { return x[0] <= q.rel && x[1] > q.rel; })[0];
      if (!seg) out.push({ r: '-', src: 'IPTV pristavka', t: T("Shu vaqt uchun qayd yo'q"), d: '' });
      else if (!seg[2]) out.push({ r: 'n', src: 'IPTV pristavka', t: T('Uy pristavkasi') + ' ' + T(hmR(t0, cl0(seg[0])) + '–' + hmR(t0, cl0(seg[1]))) + ' ' + T("kutish rejimida — televizor o'chiq"), d: T("Aytilgan vaqtda uydagi televizorda hech narsa ko'rilmagan") });
      else if (seg[2] !== q.ch) out.push({ r: 'n', src: 'IPTV pristavka', t: T('Pristavka bu vaqtda boshqa kanalda:') + ' ' + N('«' + seg[2] + '»'), d: T('aytilgan kanal emas') + ' (' + N(q.ch) + ')' });
      else out.push({ r: 'y', src: 'IPTV pristavka', t: T('Pristavka yoqilgan:') + ' ' + T(hmR(t0, cl0(seg[0])) + '–' + hmR(t0, cl0(seg[1]))) + ' · ' + N('«' + seg[2] + '»'), d: T('Uydagi televizor aytilgan kanalda yoqilgan') });
    }
    var anyN = out.some(function (x) { return x.r === 'n'; }), ipOk = out.some(function (x) { return x.src === 'IPTV pristavka' && x.r === 'y'; });
    return { out: out, at: at, verdict: anyN ? ["Ko'rsatma efirga zid", 'red'] : ipOk ? ['Teleko\'rsatuv tasdiqlandi', 'green'] : ["Efir mos, ko'rgani isbotlanmagan", 'amber'] };
  }
  /* ---------------- Guvohlik tafsilotlari: umumiy qism ----------------
     Ko'rsatmadagi mayda tafsilot ("televizor ko'rdim", "ovqat buyurtma qildim",
     "o'yin o'ynadim", "yomg'ir yog'ayotgan edi", "o'yin 2:1 tugadi") o'sha
     tafsilotni mustaqil biladigan manba bilan tekshiriladi. Har tur: da'vo (ko'rsatma
     versiyasiga bog'liq), forma, tekshiruv (topilmalar + xulosa) va vaqt tasmasi. */
  var TW0 = -150, TW1 = 150;
  function XT(r) { return ((Math.max(TW0, Math.min(TW1, r)) - TW0) / (TW1 - TW0) * 100).toFixed(2) + '%'; }
  var Tt = function (x) { return '<span>' + esc(x) + '</span>'; }, Nn = function (x) { return '<span data-notr>' + esc(x) + '</span>'; };
  function span2(t0, a, b) { return hmR(t0, Math.max(TW0, a)) + '–' + hmR(t0, Math.min(TW1, b)); }
  function strip(t0, L, lbl, opt) {
    opt = opt || {};
    return '<div class="al-tvs"><span class="al-tvl">' + lbl + '</span><div class="al-tvr">' +
      (opt.band ? '<i class="al-tvband" style="left:' + XT(opt.band[0]) + ';width:calc(' + XT(opt.band[1]) + ' - ' + XT(opt.band[0]) + ')"></i>' : '') +
      L.filter(function (x) { return x.b > TW0 && x.a < TW1; }).map(function (x) {
        return '<i class="al-tvb' + (x.on ? ' on' : '') + (x.off ? ' off' : '') + '" style="left:' + XT(x.a) + ';width:calc(' + XT(x.b) + ' - ' + XT(x.a) + ');' + (x.col ? '--c:' + x.col : '') + '" data-tip="' + esc(hmR(t0, x.a) + '–' + hmR(t0, x.b) + ' · ' + (x.tr ? I18N_t(x.t) : x.t)) + '"><b' + (x.tr ? '' : ' data-notr') + '>' + esc(x.t) + '</b></i>';
      }).join('') +
      (opt.dots || []).map(function (d) { return '<i class="al-tvdot' + (d.hl ? ' hl' : '') + '" style="left:' + XT(d.rel) + '" data-tip="' + esc(hmR(t0, d.rel) + ' · ' + d.tip) + '"></i>'; }).join('') +
      (opt.marks || []).map(function (r) { return '<i class="al-tvq" style="left:' + XT(r) + '"></i>'; }).join('') + '<i class="al-tvn" style="left:' + XT(0) + '"></i></div></div>';
  }
  function I18N_t(x) { return window.I18N && I18N.t ? I18N.t(x) : x; }
  function axis(t0) { var h = ''; for (var t = TW0 + 30; t < TW1; t += 60) h += '<span style="left:' + XT(t) + '">' + hmR(t0, t) + '</span>'; return '<div class="al-tvs"><span></span><div class="al-tvax">' + h + '</div></div>'; }
  function rowsHTML(out) {
    return '<div class="al-tvo">' + out.map(function (x) {
      var cls = x.r === '-' ? 'g' : x.r, ic = { y: '✓', n: '✗', m: '~', q: '?' }[x.r] || '–';
      return '<div class="al-f ' + cls + '"><i>' + ic + '</i><time>' + x.src + '</time><div class="grow"><b>' + x.t + '</b>' + (x.d ? '<small>' + x.d + '</small>' : '') + '</div></div>';
    }).join('') + '</div>';
  }
  function gen(out, okGreen) {
    if (out.some(function (x) { return x.r === 'n'; })) return ["Ko'rsatmaga zid", 'red'];
    if (okGreen && !out.some(function (x) { return x.r === 'm'; })) return ['Tafsilot tasdiqlandi', 'green'];
    return ['Mos, lekin isbotlamaydi', 'amber'];
  }
  function opts(list, cur) { return list.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); }
  function fld(lbl, inner, w) { return '<label' + (w ? ' class="w"' : '') + '><span>' + lbl + '</span>' + inner + '</label>'; }
  function tIn(id, t0, rel) { return '<input class="inp" id="alDt_' + id + '" type="time" value="' + hmR(t0, rel) + '">'; }
  var ROOT = null; // forma qaysi konteynerdan o'qiladi (karta yoki so'roq yordamchisi oynasi)
  function val(id) { var e = (ROOT || document).querySelector('#alDt_' + id); return e ? String(e.value || '').trim() : ''; }
  function readIn(k, root, t0) { ROOT = root; try { return dtOf(k)[5].read(t0); } finally { ROOT = null; } }
  // da'vo: so'roq yordamchisi yozgan ko'rsatmada — uning tafsilotlari, aks holda ssenariy
  function claimOf(D, s, c, o, k) { var v = model(s, c).V[o.v]; if (v && v.acts) { var q = v.acts[k]; return q ? { say: q.say, q: q, rec: 1 } : null; } return D.claim(s, c, o); }
  function placeOf(M, k) { return M.L[k] || M.L.home; }

  /* ---- 1. Teleko'rsatuv (yuqoridagi tvModel / tvCheck) ---- */
  var DT_TV = {
    claim: function (s, c, o) { var tv = tvModel(s, c), cl = tv.claims[Math.min(o.v, tv.claims.length - 1)]; return cl ? { say: cl.say, q: { ch: cl.ch, rel: cl.rel, title: cl.title } } : null; },
    def: function () { return { ch: TV_NAMES[0], rel: 0, title: '' }; },
    form: function (c, s, q, t0) {
      return fld('Kanal', '<select class="inp" id="alDt_ch" data-notr>' + opts(TV_NAMES, q.ch) + '</select>') + fld('Vaqt', tIn('rel', t0, q.rel)) +
        fld("Ko'rsatuv nomi", '<input class="inp" id="alDt_title" list="alTvList" value="' + esc(q.title) + '" placeholder="masalan: Qora sandiq" data-notr>', 1) +
        '<datalist id="alTvList">' + TV_NAMES.map(function (ch) { return epg(c, ch).filter(function (x) { return x.b > TW0 && x.a < TW1; }).map(function (x) { return '<option value="' + esc(x.t) + '">'; }).join(''); }).join('') + '</datalist>';
    },
    read: function (t0) { var r = relOf(t0, val('rel')), ti = val('title'); return r == null || !ti ? null : { ch: val('ch'), rel: r, title: ti }; },
    check: function (s, c, q) { return tvCheck(s, c, q); },
    viz: function (s, c, q, R, t0) {
      var tv = tvModel(s, c), on = function (x) { return R.at && x.a === R.at.a ? Object.assign({ on: 1 }, x) : x; };
      var ip = tv.iptv ? tv.iptv.map(function (x) { return { a: x[0], b: x[1], t: x[2] || "kutish rejimi (o'chiq)", off: !x[2], tr: !x[2], col: x[2] ? TV_COL[x[2]] : '' }; }) : [];
      return strip(t0, epg(c, q.ch).map(on).map(function (x) { return Object.assign({ col: TV_COL[q.ch] }, x); }), '<b data-notr>' + esc(q.ch) + '</b><small>efir jadvali</small>', { marks: [q.rel] }) +
        (tv.iptv ? strip(t0, ip, '<b>Uy pristavkasi</b><small>IPTV provayder</small>', { marks: [q.rel] }) : '<div class="al-tvs"><span class="al-tvl"><b>Uy pristavkasi</b><small>IPTV provayder</small></span><div class="al-tvr"><em class="al-none">IPTV ulanmagan — ma\'lumot yo\'q</em></div></div>');
    },
    note: function (q, t0) { return hmR(t0, q.rel) + ' · ' + q.ch; }
  };

  /* ---- 2. Ovqat buyurtmasi: yetkazib berish xizmati, ilova geolokatsiyasi, kuryer ilovasi ---- */
  var FOOD_SV = ['Tezkor Taom', 'Osh Express', 'Yetkaz24'];
  var HAND = [['qol', "O'zim qo'lma-qo'l oldim"], ['eshik', 'Eshik oldida qoldirishdi'], ['boshqa', 'Uydagilar qabul qildi']];
  function foodModel(s, c) {
    var M = model(s, c); if (M.food) return M.food;
    var t0 = t0Of(c), f = { orders: [], claims: [] };
    if (M.kind === 'G') {
      f.orders = [{ sv: 'Tezkor Taom', a: -46, b: -12, to: 'home', dish: "Lag'mon, 2 ta non", hand: 'eshik', dev: 'transit' }];
      f.claims = [{ say: 'Soat ' + hmR(t0, -46) + " da «Tezkor Taom»dan lag'mon buyurtma qildim, kuryer uyga olib keldi, o'zim eshikni ochib oldim.", q: { sv: 'Tezkor Taom', rel: -46, to: 'home', dish: "Lag'mon", hand: 'qol' } },
        { say: "Do'stimnikida soat " + hmR(t0, -40) + " da «Osh Express»dan osh buyurtma qildik, kuryerdan o'zim oldim.", q: { sv: 'Osh Express', rel: -40, to: 'friend', dish: 'Osh', hand: 'qol' } }];
    } else if (M.kind === 'P') {
      f.orders = [{ sv: 'Yetkaz24', a: -150, b: -112, to: 'home', dish: 'Pitsa', hand: 'kod', dev: 'home' }];
    } else {
      f.orders = [{ sv: 'Yetkaz24', a: -75, b: -38, to: 'home', dish: "Pitsa «Margarita», kola", hand: 'kod', dev: 'home' }];
      f.claims = [{ say: 'Soat ' + hmR(t0, -75) + " da «Yetkaz24»dan pitsa buyurtma qildim, kuryerga kodni aytib o'zim qabul qildim.", q: { sv: 'Yetkaz24', rel: -75, to: 'home', dish: 'Pitsa', hand: 'qol' } }];
    }
    return M.food = f;
  }
  var DT_FOOD = {
    claim: function (s, c, o) { var f = foodModel(s, c), cl = f.claims[o.v]; return cl && cl.q.to === (model(s, c).V[o.v] || {}).loc ? cl : null; },
    def: function (s, c, o) { return { sv: FOOD_SV[0], rel: -30, to: (model(s, c).V[o.v] || {}).loc || 'home', dish: '', hand: 'qol' }; },
    form: function (c, s, q, t0) {
      var M = model(s, c);
      return fld('Xizmat', '<select class="inp" id="alDt_sv" data-notr>' + opts(FOOD_SV, q.sv) + '</select>') + fld('Buyurtma vaqti', tIn('rel', t0, q.rel)) +
        fld('Manzil', '<select class="inp" id="alDt_to">' + opts([['home', 'Uy'], ['friend', "Do'stining uyi"]], q.to) + '</select>') +
        fld('Taom', '<input class="inp" id="alDt_dish" value="' + esc(q.dish) + '" placeholder="masalan: osh" data-notr>', 1) +
        fld('Qanday olgan', '<select class="inp" id="alDt_hand">' + opts(HAND, q.hand) + '</select>');
    },
    read: function (t0) { var r = relOf(t0, val('rel')); return r == null ? null : { sv: val('sv'), rel: r, to: val('to'), dish: val('dish'), hand: val('hand') }; },
    check: function (s, c, q) {
      var M = model(s, c), f = foodModel(s, c), t0 = t0Of(c), out = [], P = placeOf(M, q.to);
      var o = f.orders.filter(function (x) { return x.sv === q.sv && Math.abs(x.a - q.rel) <= 40; })[0];
      if (!o) {
        var any = f.orders.slice().sort(function (a, b) { return Math.abs(a.a - q.rel) - Math.abs(b.a - q.rel); })[0];
        out.push({ r: 'n', src: 'Yetkazib berish xizmati', t: Nn('«' + q.sv + '»') + ': ' + Tt("aytilgan vaqt atrofida gumonlanuvchi nomiga buyurtma yo'q"),
          d: any ? Tt('Shu kechadagi yagona buyurtma:') + ' ' + Nn('«' + any.sv + '»') + ' · ' + Tt(hmR(t0, any.a)) + ' · ' + Nn(placeOf(M, any.to).n) : Tt("Bu kechada gumonlanuvchi telefoni va kartasi bilan hech qanday buyurtma berilmagan") });
        if (q.to !== 'home') out.push({ r: '-', src: 'Yetkazib berish xizmati', t: Tt("Do'stining telefoni orqali berilgan buyurtmalar alohida so'rov bilan tekshiriladi"), d: '' });
        return { out: out, verdict: gen(out), o: null };
      }
      out.push({ r: 'y', src: 'Yetkazib berish xizmati', t: Tt('Buyurtma topildi:') + ' ' + Nn(o.dish) + ' · ' + Tt('buyurtma berilgan') + ' ' + Tt(hmR(t0, o.a)) + ', ' + Tt('topshirilgan') + ' ' + Tt(hmR(t0, o.b)),
        d: Tt("Gumonlanuvchi telefon raqamiga bog'langan akkaunt, to'lov uning kartasidan") });
      if (q.dish && norm(o.dish).indexOf(norm(q.dish)) < 0) out.push({ r: 'm', src: 'Yetkazib berish xizmati', t: Tt('Buyurtmada aytilgan taom yo\'q:') + ' ' + Nn(q.dish), d: Tt('Buyurtma tarkibi:') + ' ' + Nn(o.dish) });
      var dTo = dist(placeOf(M, o.to), P);
      out.push(dTo < .6 ? { r: 'y', src: 'Yetkazib berish xizmati', t: Tt('Yetkazish manzili:') + ' ' + Nn(placeOf(M, o.to).n), d: Tt("Da'vo qilingan joy bilan bir xil") }
        : { r: 'n', src: 'Yetkazib berish xizmati', t: Tt('Yetkazish manzili:') + ' ' + Nn(placeOf(M, o.to).n), d: Tt("Da'vo qilingan joy emas") + ' · ' + Tt(km(dTo) + ' km') });
      var dDev = dist(placeOf(M, o.dev), placeOf(M, o.to));
      out.push(dDev < .6 ? { r: 'y', src: 'Ilova geolokatsiyasi', t: Tt('Buyurtma yetkazish manzilidan berilgan'), d: Tt('Telefon buyurtma paytida uyda bo\'lgan') }
        : { r: 'n', src: 'Ilova geolokatsiyasi', t: Tt('Buyurtma berilgan paytda telefon boshqa joyda:') + ' ' + Nn(placeOf(M, o.dev).n), d: Tt('Yetkazish manzilidan') + ' ' + Tt(km(dDev) + ' km') + ' · ' + Tt('buyurtma yo\'lda turib berilgan') });
      if (o.hand === 'eshik') out.push(q.hand === 'qol' ? { r: 'n', src: 'Kuryer ilovasi', t: Tt("Kuryer: eshikni hech kim ochmadi, buyurtma eshik oldida qoldirildi") + ' · ' + Tt('foto') + ' ' + Tt(hmR(t0, o.b)), d: Tt("«O'zim oldim» degan gapga zid") }
        : { r: 'm', src: 'Kuryer ilovasi', t: Tt("Kontaktsiz yetkazish — eshik oldida qoldirilgan"), d: Tt("Uyda kimdir bo'lganini isbotlamaydi") });
      else out.push({ r: 'y', src: 'Kuryer ilovasi', t: Tt('Kuryer buyurtmani kod bilan shaxsan topshirgan') + ' · ' + Tt(hmR(t0, o.b)), d: Tt("Kodni mijoz telefoniga kelgan SMS dan aytgan") });
      out.push({ r: 'q', src: 'Nazorat savoli', t: Tt("Kuryer qanday ko'rinishda edi, nima deb gapirdi?"), d: Tt("Javobni kuryer bilan suhbat va eshik oldi kamerasi bilan solishtiring"), ans: o.hand === 'kod' ? "Kuryer SMS-kodni so'radi va buyurtmani qo'lga berdi" : "Kuryer: eshikni hech kim ochmadi, buyurtma eshik oldida qoldirildi" });
      return { out: out, verdict: gen(out, o.hand === 'kod'), o: o };
    },
    viz: function (s, c, q, R, t0) {
      var M = model(s, c), f = foodModel(s, c);
      return strip(t0, f.orders.map(function (o) { return { a: o.a, b: o.b, t: o.sv + ' · ' + o.dish, col: 'var(--pri)', on: R.o === o }; }), '<b>Buyurtmalar</b><small>berish → topshirish</small>', { marks: [q.rel] });
    },
    note: function (q, t0) { return hmR(t0, q.rel) + ' · ' + q.sv; }
  };

  /* ---- 3. Onlayn o'yin: o'yin serveri sessiyalari, provayder IP-manzili ---- */
  var GAMES = ["Qal'a urushi", 'Tank Arena', 'Futbol Menejer 26', 'Shaxmat Online'];
  function nickOf(s) { var n = String(s.name).split(' ')[1] || String(s.name).split(' ')[0]; return n.toLowerCase().replace(/[^a-z]/g, '') + '_' + (80 + hashCode(s.id) % 20); }
  function gameModel(s, c) {
    var M = model(s, c); if (M.game) return M.game;
    var t0 = t0Of(c), g = { game: 'Tank Arena', sess: [], claims: [] };
    if (M.kind === 'P') {
      g.sess = [{ a: -130, b: -55, st: 'act', n: 7 }, { a: -55, b: 35, st: 'afk' }, { a: 35, b: 72, st: 'act', n: 3 }];
      g.claims = [{ say: 'Soat ' + hmR(t0, -120) + ' dan ' + hmR(t0, 60) + " gacha uyda kompyuterda «Tank Arena» o'ynadim, hech qayerga chiqmadim.", q: { g: 'Tank Arena', nick: nickOf(s), a: -120, b: 60 } }];
    } else if (M.kind === 'I') {
      g.game = 'Shaxmat Online'; g.sess = [{ a: -95, b: 72, st: 'act', n: 11 }];
      g.claims = [{ say: 'Soat ' + hmR(t0, -90) + ' dan ' + hmR(t0, 60) + " gacha «Shaxmat Online»da o'ynadim, o'nga yaqin partiya.", q: { g: 'Shaxmat Online', nick: nickOf(s), a: -90, b: 60 } }];
    } else g.sess = [{ a: -330, b: -260, st: 'act', n: 4 }];
    return M.game = g;
  }
  var DT_GAME = {
    claim: function (s, c, o) { var g = gameModel(s, c); return g.claims[o.v] || null; },
    def: function (s, c, o) { var v = model(s, c).V[o.v] || {}; return { g: GAMES[0], nick: nickOf(s), a: v.a || -60, b: Math.min(v.b || 60, 140) }; },
    form: function (c, s, q, t0) {
      return fld("O'yin", '<select class="inp" id="alDt_g" data-notr>' + opts(GAMES, q.g) + '</select>') + fld('Akkaunt', '<input class="inp" id="alDt_nick" value="' + esc(q.nick) + '" data-notr>') +
        fld('Boshlab', tIn('a', t0, q.a)) + fld('Gacha', tIn('b', t0, q.b));
    },
    read: function (t0) { var a = relOf(t0, val('a')), b = relOf(t0, val('b')); if (a == null || b == null || !val('nick')) return null; if (b <= a) b += 1440; return { g: val('g'), nick: val('nick'), a: a, b: Math.min(b, a + 600) }; },
    check: function (s, c, q) {
      var g = gameModel(s, c), t0 = t0Of(c), out = [], nk = nickOf(s);
      if (norm(q.nick) !== nk) { out.push({ r: 'n', src: "O'yin serveri", t: Tt('Akkaunt gumonlanuvchiga tegishli emas:') + ' ' + Nn(q.nick), d: Tt("Gumonlanuvchi telefon raqamiga bog'langan akkaunt:") + ' ' + Nn(nk) }); return { out: out, verdict: gen(out), ss: [] }; }
      var ss = q.g === g.game ? g.sess.filter(function (x) { return x.b > q.a && x.a < q.b; }) : [];
      if (!ss.length) {
        out.push({ r: 'n', src: "O'yin serveri", t: Nn('«' + q.g + '»') + ': ' + Tt("aytilgan oraliqda akkaunt o'yinga kirmagan"), d: q.g !== g.game ? Tt('Akkaunt faol bo\'lgan o\'yin:') + ' ' + Nn('«' + g.game + '»') : Tt("Oxirgi sessiya bundan ancha oldin bo'lgan") });
        return { out: out, verdict: gen(out), ss: ss };
      }
      var cur = q.a, gaps = [];
      ss.forEach(function (x) { if (x.a - cur >= 10) gaps.push([cur, x.a]); cur = Math.max(cur, x.b); }); if (q.b - cur >= 10) gaps.push([cur, q.b]);
      ss.filter(function (x) { return x.st === 'act'; }).forEach(function (x) { out.push({ r: 'y', src: "O'yin serveri", t: Tt("Faol o'yin:") + ' ' + Tt(span2(t0, Math.max(x.a, q.a), Math.min(x.b, q.b))), d: Tt('Muntazam harakatlar qayd etilgan') + (x.n ? ' · ' + Tt(x.n + ' ta jang/partiya') : '') }); });
      ss.filter(function (x) { return x.st === 'afk'; }).forEach(function (x) { out.push({ r: 'm', src: "O'yin serveri", t: Tt('Harakatsiz (AFK):') + ' ' + Tt(span2(t0, x.a, x.b)), d: Tt("Kompyuter yoqilgan, ammo o'yinda faollik yo'q — o'yinchi kompyuter yonida bo'lganini isbotlamaydi") }); });
      gaps.forEach(function (x) { out.push({ r: 'n', src: "O'yin serveri", t: Tt('Oflayn:') + ' ' + Tt(span2(t0, x[0], x[1])), d: Tt("Shu vaqtda akkaunt o'yinga ulanmagan") }); });
      out.push({ r: 'y', src: 'Internet provayder', t: Tt('Ulanish uy interneti IP-manzilidan'), d: Tt('Provayder IP-manzilni gumonlanuvchi uyi abonentiga tegishli deb tasdiqladi') });
      out.push({ r: 'q', src: 'Nazorat savoli', t: Tt("Oxirgi jang/partiya qanday tugadi, kim bilan o'ynagan?"), d: Tt('Javobni server logidagi natija va raqiblar ro\'yxati bilan solishtiring'), ans: g.game === 'Shaxmat Online' ? "Oxirgi partiya: g'alaba, 34-yurishda mot" : "Oxirgi jang: mag'lubiyat, jamoada 5 kishi" });
      out.sort(function (a, b) { return 'nmyq-'.indexOf(a.r) - 'nmyq-'.indexOf(b.r); });
      return { out: out, verdict: gen(out, true), ss: ss };
    },
    viz: function (s, c, q, R, t0) {
      var g = gameModel(s, c);
      return strip(t0, (q.g === g.game ? g.sess : []).map(function (x) { return x.st === 'afk' ? { a: x.a, b: x.b, t: 'AFK — harakatsiz', off: 1, tr: 1 } : { a: x.a, b: x.b, t: "faol o'yin", tr: 1, col: 'var(--green)' }; }),
        '<b data-notr>' + esc(q.g) + '</b><small>o\'yin serveri</small>', { band: [q.a, q.b] });
    },
    note: function (q, t0) { return span2(t0, q.a, q.b) + ' · ' + q.g; }
  };

  /* ---- 4. Ob-havo: Gidrometeorologiya xizmati arxivi (tumanlar kesimida) ---- */
  var WX = ['Ochiq havo', 'Bulutli', "Yomg'ir", "Kuchli yomg'ir", 'Qalin tuman', 'Qor'];
  var WX_COL = { 'Ochiq havo': 'var(--amber)', 'Bulutli': 'var(--muted-2)', "Yomg'ir": 'var(--blue)', "Kuchli yomg'ir": 'var(--blue-t)', 'Qalin tuman': 'var(--purple)', 'Qor': 'var(--teal)' };
  function wxModel(s, c) {
    var M = model(s, c); if (M.wx) return M.wx;
    var t0 = t0Of(c), w = { home: [], scene: [], claims: [] }, seg = function (a, b, x) { return { a: a, b: b, t: x }; };
    if (M.kind === 'G') {
      w.home = [seg(-300, 300, 'Bulutli')]; w.scene = [seg(-300, -25, 'Bulutli'), seg(-25, 40, "Kuchli yomg'ir"), seg(40, 300, 'Bulutli')];
      w.claims = [{ say: 'Soat ' + hmR(t0, -5) + " larda deraza ortida kuchli yomg'ir yog'ayotgan edi, shuning uchun uydan chiqmadim.", q: { loc: 'home', rel: -5, w: "Kuchli yomg'ir" } }];
    } else if (M.kind === 'P') {
      w.home = w.scene = [seg(-300, 5, 'Bulutli'), seg(5, 300, 'Qalin tuman')];
      w.claims = [{ say: 'Soat ' + hmR(t0, 20) + ' larda tashqarida qalin tuman tushgan edi.', q: { loc: 'home', rel: 20, w: 'Qalin tuman' } }];
    } else {
      w.home = w.scene = [seg(-300, -35, 'Bulutli'), seg(-35, 60, "Yomg'ir"), seg(60, 300, 'Bulutli')];
      w.claims = [{ say: "Kechqurun yomg'ir yog'di, soat " + hmR(t0, -30) + ' larda boshlandi.', q: { loc: 'home', rel: -30, w: "Yomg'ir" } }];
    }
    return M.wx = w;
  }
  function wxArea(M, w, loc) { return loc === 'home' ? w.home : w.scene; }
  var DT_WX = {
    claim: function (s, c, o) { var w = wxModel(s, c), cl = w.claims[o.v]; return cl && cl.q.loc === (model(s, c).V[o.v] || {}).loc ? cl : null; },
    def: function (s, c, o) { return { loc: (model(s, c).V[o.v] || {}).loc || 'home', rel: 0, w: "Yomg'ir" }; },
    form: function (c, s, q, t0) {
      var M = model(s, c);
      return fld('Joy', '<select class="inp" id="alDt_loc">' + opts([['home', 'Uy'], ['friend', "Do'stining uyi"]], q.loc) + '</select>') +
        fld('Vaqt', tIn('rel', t0, q.rel)) + fld('Ob-havo', '<select class="inp" id="alDt_w">' + opts(WX, q.w) + '</select>');
    },
    read: function (t0) { var r = relOf(t0, val('rel')); return r == null ? null : { loc: val('loc'), rel: r, w: val('w') }; },
    check: function (s, c, q) {
      var M = model(s, c), w = wxModel(s, c), t0 = t0Of(c), out = [], P = placeOf(M, q.loc), A = wxArea(M, w, q.loc);
      var at = function (L) { return L.filter(function (x) { return x.a <= q.rel && x.b > q.rel; })[0]; }, x = at(A), sc = at(w.scene);
      var rain = function (v) { return /yomg/i.test(v); };
      if (x.t === q.w) out.push({ r: 'y', src: 'Meteo arxivi', t: Nn(P.d) + ' · ' + Tt(hmR(t0, q.rel)) + ': ' + Tt(x.t), d: Tt('Arxiv aytilgan holatga mos') + ' · ' + Tt(span2(t0, x.a, x.b)) });
      else if (rain(x.t) && rain(q.w)) out.push({ r: 'm', src: 'Meteo arxivi', t: Nn(P.d) + ' · ' + Tt(hmR(t0, q.rel)) + ': ' + Tt(x.t), d: Tt("Yog'in bo'lgan, lekin kuchi boshqacha") });
      else out.push({ r: 'n', src: 'Meteo arxivi', t: Nn(P.d) + ' · ' + Tt(hmR(t0, q.rel)) + ': ' + Tt(x.t), d: Tt("Aytilgan holat arxivga mos emas:") + ' ' + Tt(q.w) });
      if (A !== w.scene && sc && sc.t === q.w && x.t !== q.w) out.push({ r: 'n', src: 'Meteo arxivi', t: Tt("Aytilgan ob-havo aynan hodisa hududida bo'lgan:") + ' ' + Nn(M.L.scene.d) + ' · ' + Tt(span2(t0, sc.a, sc.b)),
        d: Tt("Mahalliy yog'in — boshqa tumanlarda bo'lmagan. Gumonlanuvchi uni o'sha joyda ko'rgan bo'lishi mumkin") });
      if (!out.some(function (r) { return r.r === 'n'; })) out.push({ r: 'm', src: 'Meteo arxivi', t: Tt("Ob-havo hammaga ma'lum — mos kelishi alibini o'zi isbotlamaydi"), d: Tt('Faqat boshqa manbalar bilan birga hisobga olinadi') });
      return { out: out, verdict: gen(out), x: x };
    },
    viz: function (s, c, q, R, t0) {
      var M = model(s, c), w = wxModel(s, c), A = wxArea(M, w, q.loc), mk = function (L) { return L.map(function (x) { return { a: x.a, b: x.b, t: x.t, tr: 1, col: WX_COL[x.t], on: x.a <= q.rel && x.b > q.rel }; }); };
      return strip(t0, mk(A), '<b>' + (q.loc === 'home' ? 'Uy atrofi' : "Do'stining uyi atrofi") + '</b><small data-notr>' + esc(placeOf(M, q.loc).d) + '</small>', { marks: [q.rel] }) +
        (A !== w.scene ? strip(t0, mk(w.scene), '<b>Hodisa joyi atrofi</b><small data-notr>' + esc(M.L.scene.d) + '</small>', { marks: [q.rel] }) : '');
    },
    note: function (q, t0) { return hmR(t0, q.rel) + ' · ' + I18N_t(q.w); }
  };

  /* ---- 5. Sport uchrashuvi: liga protokoli va jonli efir jadvali ---- */
  var MATCHES = [
    { id: 'sl', t: 'Superliga: Lochinlar — Burgutlar', ch: 'Sport Arena', a: -55, b: 78, score: '2:1', news: 84,
      ev: [{ rel: -38, m: "12'", t: 'Gol: Lochinlar (1:0)', hl: 1 }, { rel: -19, m: "31'", t: 'Sariq kartochka: Burgutlar' }, { rel: -9, m: "40'", t: 'Penalti: Burgutlar — darvozabon qaytardi', hl: 1 },
        { rel: 4, m: "45+3'", t: "Stadion projektorlari o'chdi — o'yin 18 daqiqa to'xtatildi" }, { rel: 47, m: "67'", t: 'Gol: Burgutlar (1:1)', hl: 1 }, { rel: 68, m: "88'", t: 'Gol: Lochinlar (2:1)', hl: 1 }],
      fake: ['Penalti: Lochinlar — gol (2:1)', 'Qizil kartochka: Lochinlar', 'Avtogol: Burgutlar'] },
    { id: 'kb', t: 'Kubok: Shunqorlar — Qoplonlar', ch: 'Sport Arena', a: -260, b: -125, score: '0:2', news: -118,
      ev: [{ rel: -232, m: "23'", t: 'Gol: Qoplonlar (0:1)', hl: 1 }, { rel: -160, m: "81'", t: 'Gol: Qoplonlar (0:2)', hl: 1 }], fake: ['Gol: Shunqorlar (1:2)'] },
    { id: 'bk', t: "Basketbol: Yulduzlar — Bo'rilar", ch: 'Sport Arena', a: 85, b: 205, score: '88:81', news: 210,
      ev: [{ rel: 120, m: '2-chorak', t: "Yulduzlar 14:0 hisobida ketma-ket ochko oldi", hl: 1 }], fake: ["Uchrashuv qo'shimcha vaqtga o'tdi"] }
  ];
  function matchOf(id) { return MATCHES.filter(function (m) { return m.id === id; })[0] || MATCHES[0]; }
  function moments(m) { return m.ev.map(function (e) { return e.t; }).concat(m.fake).sort(); }
  var DT_SPORT = {
    claim: function (s, c, o) {
      var M = model(s, c), t0 = t0Of(c), v = M.V[o.v] || {};
      if (M.kind === 'G' && v.loc === 'friend') return { say: "Do'stim bilan Superligani oxirigacha ko'rdik: Lochinlar 2:1 yutdi, g'olib gol penaltidan urildi.", q: { m: 'sl', rel: -30, score: '2:1', mo: 'Penalti: Lochinlar — gol (2:1)' } };
      return null;
    },
    def: function () { return { m: 'sl', rel: 0, score: '', mo: '' }; },
    form: function (c, s, q, t0) {
      var m = matchOf(q.m), ms = moments(m);
      return fld('Uchrashuv', '<select class="inp" id="alDt_m" data-notr>' + opts(MATCHES.map(function (x) { return [x.id, x.t]; }), q.m) + '</select>', 1) + fld("Ko'rgan vaqti", tIn('rel', t0, q.rel)) +
        fld('Yakuniy hisob', '<input class="inp" id="alDt_score" value="' + esc(q.score) + '" placeholder="2:1" style="width:90px">') +
        fld('Esda qolgan lahza', '<select class="inp" id="alDt_mo">' + opts([['', '— aytilmagan —']].concat(ms), ms.indexOf(q.mo) >= 0 ? q.mo : '') + '</select>', 1);
    },
    read: function (t0) { var r = relOf(t0, val('rel')); return r == null ? null : { m: val('m'), rel: r, score: val('score'), mo: val('mo') }; },
    check: function (s, c, q) {
      var m = matchOf(q.m), t0 = t0Of(c), out = [], sc = function (x) { return String(x || '').replace(/\s/g, '').replace(/[-–—]/, ':'); };
      out.push(q.rel >= m.a && q.rel < m.b ? { r: 'y', src: 'Efir jadvali', t: Nn(m.t) + ' · ' + Tt(span2(t0, m.a, m.b)) + ' · ' + Nn(m.ch) + ': ' + Tt('jonli efirda'), d: Tt("Aytilgan vaqtda uchrashuv rostdan efirda bo'lgan") }
        : { r: 'n', src: 'Efir jadvali', t: Tt("Aytilgan vaqtda bu uchrashuv efirda bo'lmagan"), d: Tt('Jonli efir:') + ' ' + Tt(hmR(t0, m.a) + '–' + hmR(t0, m.b)) + ' · ' + Nn(m.ch) });
      if (q.score) out.push(sc(q.score) === sc(m.score) ? { r: 'm', src: 'Liga protokoli', t: Tt("Yakuniy hisob to'g'ri:") + ' ' + Tt(m.score), d: Tt("Lekin natija e'lon qilingan:") + ' ' + Tt(hmR(t0, m.news)) + ' · ' + Tt("bilishi ko'rganini isbotlamaydi") }
        : { r: 'n', src: 'Liga protokoli', t: Tt('Yakuniy hisob aslida:') + ' ' + Tt(m.score), d: Tt('Aytilgan hisob:') + ' ' + Tt(q.score) });
      var e = m.ev.filter(function (x) { return x.t === q.mo; })[0];
      if (!q.mo) { /* lahza aytilmagan */ }
      else if (!e) out.push({ r: 'n', src: 'Liga protokoli', t: Tt('Protokolda bunday lahza yo\'q:') + ' ' + Tt(q.mo), d: Tt('Uchrashuvni ko\'rgan odam adashishi qiyin — to\'qib aytilgan bo\'lishi mumkin') });
      else out.push(e.hl ? { r: 'm', src: 'Liga protokoli', t: Tt('Lahza protokolda bor:') + ' ' + Tt(e.m) + ' · ' + Tt(hmR(t0, e.rel)), d: Tt("Lekin u sharh va qisqa videolarda ko'rsatilgan — keyin ko'rib bilish mumkin") }
        : { r: 'y', src: 'Liga protokoli', t: Tt('Lahza protokolda bor:') + ' ' + Tt(e.m) + ' · ' + Tt(hmR(t0, e.rel)), d: Tt("Sharhlarda deyarli ko'rsatilmagan — faqat jonli efirni ko'rgan biladi") });
      var key = m.ev.filter(function (x) { return !x.hl && x !== e; }).sort(function (a, b) { return Math.abs(a.rel) - Math.abs(b.rel); })[0];
      if (key) out.push({ r: 'q', src: 'Nazorat savoli', t: Tt('Hodisa vaqtiga eng yaqin lahza') + ' (' + Tt(hmR(t0, key.rel)) + '): ' + Tt(key.t), d: Tt("So'roqda javobni aytmasdan so'rang — o'yinni rostdan ko'rgan odam buni eslashi kerak"), ans: key.t, ask: "Hodisa vaqtida o'yinda nima bo'lgan edi?" });
      return { out: out, verdict: gen(out, e && !e.hl), m: m };
    },
    viz: function (s, c, q, R, t0) {
      var m = matchOf(q.m);
      return strip(t0, MATCHES.map(function (x) { return { a: x.a, b: x.b, t: x.t, col: 'var(--green)', on: x === m }; }), '<b data-notr>Sport Arena</b><small>jonli efir</small>',
        { marks: [q.rel], dots: m.ev.map(function (e) { return { rel: e.rel, tip: e.m + ' · ' + e.t, hl: e.hl }; }) });
    },
    note: function (q, t0) { return hmR(t0, q.rel) + ' · ' + matchOf(q.m).t; }
  };

  var DT = [
    ['tv', "Teleko'rsatuv", 'play', 'efir jadvali (EPG) va uy IPTV pristavkasi', 'Televizor', DT_TV],
    ['food', 'Ovqat buyurtmasi', 'inbox', 'yetkazib berish xizmati, ilova geolokatsiyasi va kuryer ilovasi', 'Ovqat buyurtmasi', DT_FOOD],
    ['game', "Onlayn o'yin", 'cpu', "o'yin serveri sessiyalari va provayder IP-manzili", "Onlayn o'yin", DT_GAME],
    ['wx', 'Ob-havo', 'sun', 'Gidrometeorologiya xizmati arxivi (tumanlar kesimida)', 'Ob-havo', DT_WX],
    ['sport', 'Sport uchrashuvi', 'target', 'liga protokoli va jonli efir jadvali', 'Sport', DT_SPORT]
  ];
  function dtOf(k) { return DT.filter(function (d) { return d[0] === k; })[0] || DT[0]; }
  function dtState(o) { o.dq = o.dq || {}; o.dd = o.dd || {}; return o; }
  function dtQuery(s, c, o, k) { // forma qiymati: qoralama → tekshirilgan → ko'rsatmadagi da'vo → bo'sh
    var D = dtOf(k)[5], dd = o.dd[k], dq = o.dq[k], cl = claimOf(D, s, c, o, k);
    return dd && dd.v === o.v ? dd : dq && dq.v === o.v ? dq : Object.assign({ v: o.v }, cl ? cl.q : D.def(s, c, o));
  }
  function dtResult(s, c, o, k) { var dq = o.dq && o.dq[k]; return dq && dq.v === o.v ? dtOf(k)[5].check(s, c, dq) : null; }
  function pillOf(v) { return '<span class="pill ' + (v[1] === 'red' ? 'p-red' : v[1] === 'green' ? 'p-green' : 'p-amber') + '">' + v[0] + '</span>'; }

  function detHTML(c, s, o) {
    dtState(o); var t0 = t0Of(c), k = o.dk || 'tv', Dd = dtOf(k), D = Dd[5], q = dtQuery(s, c, o, k), R = dtResult(s, c, o, k), cl = claimOf(D, s, c, o, k);
    var tabs = '<div class="al-dtabs">' + DT.map(function (d) {
      var r = dtResult(s, c, o, d[0]), has = claimOf(d[5], s, c, o, d[0]);
      return '<button class="chip' + (d[0] === k ? ' on' : '') + (r ? ' al-r-' + r.verdict[1] : '') + '" data-act="alDtTab" data-k="' + d[0] + '" data-sid="' + s.id + '">' + icon(d[2], 13) + ' ' + d[1] +
        (r ? '<i class="al-dts">' + (r.verdict[1] === 'red' ? '✗' : r.verdict[1] === 'green' ? '✓' : '~') + '</i>' : has ? '<i class="al-dtc" data-tip="Ko\'rsatmada aytilgan"></i>' : '') + '</button>';
    }).join('') + '</div>';
    var say = cl ? '<blockquote class="al-tvq0"' + (cl.rec ? ' data-notr' : '') + '>«' + esc(cl.say) + '»</blockquote>'
      : '<div class="al-dtno">' + icon('info', 14) + '<span>Ko\'rsatmada bu haqida gap yo\'q. So\'roqda aytilsa — tafsilotni kiriting va tekshiring.</span></div>';
    var form = '<div class="al-tvf">' + D.form(c, s, q, t0) + '<button class="btn btn-sm btn-pri" data-act="alDt" data-k="' + k + '" data-sid="' + s.id + '">' + icon('search', 14) + ' Tekshirish</button></div>';
    var body = R ? '<div class="al-tvg">' + D.viz(s, c, o.dq[k], R, t0) + axis(t0) + '</div>' + rowsHTML(R.out) : '';
    return '<div class="al-tv"><div class="al-tvh">' + icon('list', 15) + '<b>Guvohlik tafsilotlari</b><span class="muted small">ko\'rsatmadagi mayda tafsilot uni mustaqil biladigan manba bilan tekshiriladi</span>' + (R ? pillOf(R.verdict) : '') + '</div>' +
      tabs + '<div class="al-dtsrc small muted">' + icon('db', 12) + ' <span>Manbalar:</span> <span>' + Dd[3] + '</span></div>' + say + form + body + '</div>';
  }

  /* ---------------- Gipotezalar doskasiga yuborish (js/desk_board.js: hbFromAlibi) ---------------- */
  function boardBtns(c, s, o) {
    if (typeof hbFromAlibi !== 'function') return '';
    var sent = o.sent || hbAlibiSent(c.id, s.id);
    return '<div class="al-bd">' + (sent
      ? '<button class="btn btn-sm btn-soft" data-act="alGoBoard" data-sid="' + s.id + '">' + icon('share', 14) + ' Doskada ochish</button><button class="btn btn-sm" data-act="alBoard" data-sid="' + s.id + '" data-tip="Doskadagi alibi kartalarini shu natija bilan almashtirish">' + icon('refresh', 13) + '</button>'
      : '<button class="btn btn-sm btn-pri" data-act="alBoard" data-sid="' + s.id + '" data-tip="Gumonlanuvchi kartasiga natija stikeri, asosiy topilmalar — alohida kartalar va iplar">' + icon('share', 14) + ' Doskaga yuborish</button>') + '</div>';
  }
  function payload(c, s, o) {
    var M = model(s, c), v = M.V[o.v] || M.V[0], R = evaluate(M, v), t0 = t0Of(c), facts = [];
    var ev = function (e) {
      var l = LANES[LN[e.lane]], t = hmR(t0, e.a) + (e.b !== e.a ? '–' + hmR(t0, e.b) : '');
      return { tone: e.r, h: t + ' · ' + l[1], t: e.lane === 'bs' ? 'Telefon: ' + e.lbl + ' (' + e.sub + ')' : e.lbl + (e.sub ? ' · ' + e.sub : ''),
        d: e.r === 'n' ? (e.loc === 'scene' ? 'Hodisa joyida' : M.L[e.loc].d || M.L[e.loc].n) + " · da'vo qilingan joydan " + km(e.d) + ' km' : e.r === 'm' ? 'Keng qamrov — joyni aniq tasdiqlamaydi' : (M.L[e.loc].d || M.L[e.loc].n) + " · da'voga mos" };
    };
    var gap = function (g) { return { tone: 'g', h: hmR(t0, g[0]) + '–' + hmR(t0, g[1]) + " · Ma'lumot yo'q", t: Math.round(g[1] - g[0]) + " daqiqa — hech bir manbada qayd yo'q", d: 'Tasdiqlanmaydi ham, rad etilmaydi ham' }; };
    var n = R.items.filter(function (e) { return e.r === 'n'; }).sort(function (a, b) { return b.w - a.w; }), m = R.items.filter(function (e) { return e.r === 'm'; });
    var col = R.verdict[1], tn = 0;
    var plain = function (h) { var d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
    // guvohlik tafsilotlaridagi ziddiyatlar (eng ko'pi 2 ta, har turdan bittadan) — birinchi navbatda
    DT.forEach(function (d) {
      var r = dtResult(s, c, o, d[0]), x = r && r.out.filter(function (y) { return y.r === 'n'; })[0], q = o.dq && o.dq[d[0]];
      if (x && tn < 2) { tn++; facts.push({ tone: 'n', h: hmR(t0, q.rel != null ? q.rel : q.a) + ' · ' + d[4], t: plain(x.t), d: plain(x.d) || d[1] }); }
    });
    if (col === 'red') { n.slice(0, Math.max(0, 3 - facts.length)).forEach(function (e) { facts.push(ev(e)); }); }
    else if (col === 'amber') { n.slice(0, tn ? 0 : 1).forEach(function (e) { facts.push(ev(e)); }); m.slice(0, Math.max(0, 3 - facts.length)).slice(0, 1).forEach(function (e) { facts.push(ev(e)); }); R.gaps.slice(0, 3 - facts.length).forEach(function (g) { facts.push(gap(g)); }); }
    else facts.push({ tone: 'y', h: hmR(t0, v.a) + '–' + hmR(t0, v.b) + ' · ALIBI', t: R.y + " ta qayd da'voni tasdiqlaydi", d: 'Qamrov ' + R.cov + '% · ishonchlilik ' + R.pct + '%' });
    return { st: col === 'red' ? 'alx' : col === 'amber' ? 'alm' : 'alv', facts: facts, R: R, v: v };
  }

  function refresh(c, s) { var el = document.getElementById('sec-p-alibi'); if (el) el.outerHTML = cardHTML(c, s); }
  function run(c, s) {
    var o = st(s.id); o.step = 0; refresh(c, s);
    var tick = function () {
      if (S.page !== 'case' || S.caseTab !== s.id) { o.step = -1; return; }
      o.step++;
      if (o.step >= LANES.length) {
        o.done = true; o.step = LANES.length; refresh(c, s);
        var R = evaluate(model(s, c), model(s, c).V[o.v]);
        addAudit("Alibi tekshiruvi: 5 manbaga so'rov", s.id + ' · ' + R.verdict[0] + ' (' + R.pct + '%)');
        return;
      }
      refresh(c, s); setTimeout(tick, 520);
    };
    setTimeout(tick, 520);
  }

  Object.assign(ALB, { model: model, evaluate: evaluate, st: st, refresh: refresh, t0Of: t0Of, hmR: hmR, relOf: relOf, km: km, dist: dist,
    DT: DT, dtOf: dtOf, dtState: dtState, readIn: readIn, placeOf: placeOf, LANES: LANES, LN: LN, norm: norm, moments: moments, matchOf: matchOf, HAND: HAND, rowsHTML: rowsHTML, pillOf: pillOf });

  /* ---------------- Ulash ---------------- */
  var PC = P['case'], _prof = PC.profile, _act = PC.act;
  PC.profile = function (c, s) {
    var h = _prof.call(this, c, s), k = h.search(/<section class="card[^"]*" id="sec-p-comm"/);
    return k < 0 ? h + cardHTML(c, s) : h.slice(0, k) + cardHTML(c, s) + h.slice(k);
  };
  var d0 = Object.getOwnPropertyDescriptor(PC, 'sections');
  Object.defineProperty(PC, 'sections', {
    configurable: true, get: function () {
      var a = d0.get ? d0.get.call(this) : d0.value, i = a.map(function (x) { return x[0]; }).indexOf('p-move');
      return i < 0 ? a : a.slice(0, i + 1).concat([['p-alibi', 'Alibi tekshiruvi']], a.slice(i + 1));
    }
  });
  var _chg = PC.change;
  PC.change = function (t) {
    if (t && t.id === 'alDt_m') { // uchrashuv almashsa — lahzalar ro'yxati yangilanadi
      var c = caseOf(S.selCase), s = c && c.suspects.filter(function (x) { return x.id === S.caseTab; })[0]; if (!s) return;
      var o = dtState(st(s.id)), q = DT_SPORT.read(t0Of(c)) || DT_SPORT.def(); q.m = t.value; q.v = o.v; q.mo = ''; o.dd.sport = q; refresh(c, s); return;
    }
    return _chg ? _chg.apply(this, arguments) : undefined;
  };
  PC.act = function (a, el, e) {
    if (a === 'alBoard' || a === 'alGoBoard') {
      var c2 = caseOf(S.selCase), si = c2.suspects.map(function (x) { return x.id; }).indexOf(el.dataset.sid), s2 = c2.suspects[si]; if (!s2) return true;
      var o2 = st(s2.id);
      if (a === 'alGoBoard') { hbGoto(c2.id, 'al' + s2.id.replace(/\W/g, '') + '0'); return true; }
      var pl = payload(c2, s2, o2), ids = hbFromAlibi(c2.id, si, pl.st, pl.facts); if (!ids) return true;
      o2.sent = true;
      addAudit("Alibi natijasi gipotezalar doskasiga yuborildi", c2.id + ' · ' + s2.name + ' · ' + pl.R.verdict[0] + ' (' + pl.v.n + "-so'roq)");
      toast('Doskaga yuborildi: stiker va ' + ids.length + ' ta karta'); refresh(c2, s2); return true;
    }
    if (a === 'alDt' || a === 'alDtTab') {
      var c3 = caseOf(S.selCase), s3 = c3.suspects.filter(function (x) { return x.id === el.dataset.sid; })[0]; if (!s3) return true;
      var o3 = dtState(st(s3.id)), t03 = t0Of(c3), k3 = el.dataset.k, D3 = dtOf(k3);
      if (a === 'alDtTab') {
        var cur = o3.dk || 'tv', dq3 = dtOf(cur)[5].read(t03); if (dq3) { dq3.v = o3.v; o3.dd[cur] = dq3; } // kiritilgan qiymat yo'qolmasin
        o3.dk = k3; refresh(c3, s3); return true;
      }
      var q3 = D3[5].read(t03); if (!q3) { toast("Barcha maydonlarni to'ldiring", 'err'); return true; }
      q3.v = o3.v; o3.dq[k3] = o3.dd[k3] = q3;
      var R3 = D3[5].check(s3, c3, q3);
      addAudit('Alibi: guvohlik tafsiloti tekshirildi', s3.id + ' · ' + D3[1] + ' · ' + D3[5].note(q3, t03) + ' · ' + R3.verdict[0]);
      refresh(c3, s3); var tb = document.querySelector('#sec-p-alibi .al-tv'); if (tb) tb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return true;
    }
    if (a === 'alRun' || a === 'alVer') {
      var c = caseOf(S.selCase), s = c.suspects.filter(function (x) { return x.id === el.dataset.sid; })[0]; if (!s) return true;
      if (a === 'alRun') run(c, s); else { st(s.id).v = +el.dataset.i; refresh(c, s); }
      return true;
    }
    return _act ? _act.call(this, a, el, e) : undefined;
  };
})();
