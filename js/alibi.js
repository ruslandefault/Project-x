/* ==========================================================================
   ISH JILDI → gumonlanuvchi profili: "Alibi tekshiruvi".
   Gumonlanuvchining so'roqdagi da'vosi ("19:40–23:20 uyda edim") 5 ta manba
   bilan bitta vaqt chizig'ida solishtiriladi: uy interneti, telefon (tayanch
   stansiya), kameralar, bank kartasi, taksi. Har qayd da'vo qilingan joyga
   masofasi bo'yicha ✓ mos / ~ noaniq / ✗ zid deb baholanadi, qamrov bo'shliqlari
   ko'rsatiladi, yakuniy xulosa va ishonchlilik foizi chiqadi.
   Ko'rsatma versiyalari (1-, 2-so'roq) almashtirilib solishtiriladi.
   Barcha qaydlar deterministik to'qima (hashCode/prng). P['case'].profile o'raladi.
   ========================================================================== */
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
    return CACHE[s.id] = { L: L, E: E, V: V, kind: kind, d0: d0 };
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
    var quote = v.txt === 'home' ? 'Kechqurun soat ' + hmR(t0, v.a) + ' dan ' + hmR(t0, v.b) + " gacha uyda edim, televizor ko'rdim, hech qayerga chiqmadim."
      : 'Soat ' + hmR(t0, v.a) + ' dan ' + hmR(t0, v.b) + " gacha do'stimning uyida edim, keyin taksida uyga qaytdim.";
    var vers = M.V.length > 1 ? '<div class="al-vers">' + M.V.map(function (x, i) { return '<button class="chip' + (i === o.v ? ' on' : '') + '" data-act="alVer" data-i="' + i + '" data-sid="' + s.id + '">' + x.n + "-so'roq</button>"; }).join('') + '<span class="pill p-amber">' + icon('alert', 12) + " Ko'rsatma o'zgargan</span></div>" : '';
    var claim = '<div class="al-claim"><div class="al-qh">' + icon('msg', 15) + '<b>Gumonlanuvchi da\'vosi</b><span class="muted small">' + esc(v.when) + '</span></div>' + vers +
      '<blockquote>«' + esc(quote) + '»</blockquote>' +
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
      body: '<div class="al-top">' + claim + vb + '</div>' + timeline + '<div class="al-lg"><span><i class="y"></i>mos</span><span><i class="m"></i>noaniq</span><span><i class="n"></i>zid</span><span><i class="band"></i>da\'vo oralig\'i</span><span><i class="gap"></i>ma\'lumot yo\'q</span><span><i class="out"></i>oraliqdan tashqari</span></div>' + (o.done ? tvHTML(c, s, o) : '') + finds });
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
    'Sport Arena': [['Sport xabarlari', 20, 'Sport'], ['Futbol sharhi', 40, 'Sport'], ['Boks kechasi', 90, 'Sport'], ['Superliga: Lochinlar — Burgutlar', 110, 'Sport']],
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
  function tvModel(s, c) {
    var M = model(s, c); if (M.tv) return M.tv;
    var t0 = t0Of(c), tv = { iptv: null, claims: [] };
    if (M.kind === 'G') {
      epgForce(c, 'Diyor TV', -40, 65, 'Qora sandiq', 'Film'); epgForce(c, 'Sport Arena', -45, 65, 'Superliga: Lochinlar — Burgutlar', 'Sport');
      tv.claims = [{ ch: 'Diyor TV', rel: -40, title: 'Qora sandiq', say: "Soat " + hmR(t0, -40) + " da «Diyor TV»da «Qora sandiq» filmini boshidan oxirigacha ko'rdim, oxirida qahramon sandiqni daryoga tashlaydi." },
        { ch: 'Sport Arena', rel: -30, title: 'Superliga', say: "Do'stim bilan «Sport Arena»da Superliga o'yinini ko'rdik, " + hmR(t0, -30) + " da boshlangan edi." }];
      tv.prem = { 'Qora sandiq': 2 }; // premyera hodisadan 2 kun oldin bo'lgan — mazmunini avvaldan bilishi mumkin
      tv.iptv = [[-300, -52, 'Diyor TV'], [-48, 78, null], [80, 300, 'Sport Arena']];
    } else if (M.kind === 'P') {
      epgForce(c, 'Sahro 24', -85, -35, 'Kechki suhbat', "Ko'rsatuv"); epgForce(c, 'Sahro 24', -35, -5, 'Sahro yangiliklari', 'Yangiliklar');
      tv.claims = [{ ch: 'Sahro 24', rel: -10, title: 'Kechki suhbat', say: "Soat " + hmR(t0, -10) + " larda «Sahro 24»da «Kechki suhbat» ko'rsatuvini ko'rib o'tirgandim." }];
    } else {
      epgForce(c, 'Kinoteka HD', -70, 40, 'Sokin daryo', 'Film');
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
    var M0 = model(s, c), vq = M0.V[q.v] || M0.V[0], cl0 = function (r) { return Math.max(-150, Math.min(150, r)); };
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
  function tvHTML(c, s, o) {
    var M = model(s, c), tv = tvModel(s, c), t0 = t0Of(c), v = M.V[o.v] || M.V[0], cl = tv.claims[Math.min(o.v, tv.claims.length - 1)];
    var q = o.tq && o.tq.v === o.v ? o.tq : { v: o.v, ch: cl.ch, rel: cl.rel, title: cl.title }, R = o.tvDone && o.tq && o.tq.v === o.v ? tvCheck(s, c, q) : null;
    var TW0 = -150, TW1 = 150, XT = function (r) { return ((Math.max(TW0, Math.min(TW1, r)) - TW0) / (TW1 - TW0) * 100).toFixed(2) + '%'; };
    var strip = function (L, cls, lbl) {
      return '<div class="al-tvs"><span class="al-tvl">' + lbl + '</span><div class="al-tvr">' + L.filter(function (x) { return x.b > TW0 && x.a < TW1; }).map(function (x) {
        return '<i class="' + cls + (x.on ? ' on' : '') + (x.off ? ' off' : '') + '" style="left:' + XT(x.a) + ';width:calc(' + XT(x.b) + ' - ' + XT(x.a) + ');' + (x.col ? '--c:' + x.col : '') + '" data-tip="' + esc(hmR(t0, x.a) + '–' + hmR(t0, x.b) + ' · ' + x.t) + '"><b' + (x.off ? '' : ' data-notr') + '>' + esc(x.t) + '</b></i>';
      }).join('') + '<i class="al-tvq" style="left:' + XT(q.rel) + '"></i><i class="al-tvn" style="left:' + XT(0) + '"></i></div></div>';
    };
    var ticks = ''; for (var t = TW0 + 30; t < TW1; t += 60) ticks += '<span style="left:' + XT(t) + '">' + hmR(t0, t) + '</span>';
    var form = '<div class="al-tvf"><label><span>Kanal</span><select class="inp" id="alTvCh" data-notr>' + TV_NAMES.map(function (n) { return '<option value="' + esc(n) + '"' + (n === q.ch ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>' +
      '<label><span>Vaqt</span><input class="inp" id="alTvT" type="time" value="' + hmR(t0, q.rel) + '"></label>' +
      '<label class="w"><span>Ko\'rsatuv nomi</span><input class="inp" id="alTvP" list="alTvList" value="' + esc(q.title) + '" placeholder="masalan: Qora sandiq" data-notr></label>' +
      '<datalist id="alTvList">' + TV_NAMES.map(function (ch) { return epg(c, ch).filter(function (x) { return x.b > TW0 && x.a < TW1; }).map(function (x) { return '<option value="' + esc(x.t) + '">'; }).join(''); }).join('') + '</datalist>' +
      '<button class="btn btn-sm btn-pri" data-act="alTv" data-sid="' + s.id + '">' + icon('search', 14) + ' Efirda tekshirish</button></div>';
    var body = '';
    if (R) {
      var on = function (x) { return R.at && x.a === R.at.a ? Object.assign({ on: 1 }, x) : x; };
      var ip = tv.iptv ? tv.iptv.map(function (x) { return { a: x[0], b: x[1], t: x[2] || "kutish rejimi (o'chiq)", off: !x[2], col: x[2] ? TV_COL[x[2]] : '' }; }) : [];
      body = '<div class="al-tvg">' + strip(epg(c, q.ch).map(on).map(function (x) { return Object.assign({ col: TV_COL[q.ch] }, x); }), 'al-tvb', '<b data-notr>' + esc(q.ch) + '</b><small>efir jadvali</small>') +
        (tv.iptv ? strip(ip, 'al-tvb ip', '<b>Uy pristavkasi</b><small>IPTV provayder</small>') : '<div class="al-tvs"><span class="al-tvl"><b>Uy pristavkasi</b><small>IPTV provayder</small></span><div class="al-tvr"><em class="al-none">IPTV ulanmagan — ma\'lumot yo\'q</em></div></div>') +
        '<div class="al-tvs"><span></span><div class="al-tvax">' + ticks + '</div></div></div>' +
        '<div class="al-tvo">' + R.out.map(function (x) { return '<div class="al-f ' + (x.r === '-' ? 'g' : x.r) + '"><i>' + (x.r === 'y' ? '✓' : x.r === 'n' ? '✗' : x.r === 'm' ? '~' : '–') + '</i><time>' + x.src + '</time><div class="grow"><b>' + x.t + '</b>' + (x.d ? '<small>' + x.d + '</small>' : '') + '</div></div>'; }).join('') + '</div>';
    }
    return '<div class="al-tv"><div class="al-tvh">' + icon('play', 15) + '<b>Guvohlik tafsiloti: teleko\'rsatuv</b><span class="muted small">efir jadvali (EPG) va uy IPTV pristavkasi bilan solishtiriladi</span>' +
      (R ? '<span class="pill ' + (R.verdict[1] === 'red' ? 'p-red' : R.verdict[1] === 'green' ? 'p-green' : 'p-amber') + '">' + R.verdict[0] + '</span>' : '') + '</div>' +
      '<blockquote class="al-tvq0">«' + esc(cl.say) + '»</blockquote>' + form + body + '</div>';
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
    var col = R.verdict[1], T = o.tvDone && o.tq && o.tq.v === o.v ? tvCheck(s, c, o.tq) : null, tn = T && T.out.filter(function (x) { return x.r === 'n'; })[0];
    var plain = function (h) { var d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
    if (tn) facts.push({ tone: 'n', h: hmR(t0, o.tq.rel) + ' · Televizor', t: plain(tn.t), d: plain(tn.d) || o.tq.ch });
    if (col === 'red') { n.slice(0, 3 - facts.length).forEach(function (e) { facts.push(ev(e)); }); }
    else if (col === 'amber') { n.slice(0, tn ? 0 : 1).forEach(function (e) { facts.push(ev(e)); }); m.slice(0, 1).forEach(function (e) { facts.push(ev(e)); }); R.gaps.slice(0, 3 - facts.length).forEach(function (g) { facts.push(gap(g)); }); }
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
    if (a === 'alTv') {
      var c3 = caseOf(S.selCase), s3 = c3.suspects.filter(function (x) { return x.id === el.dataset.sid; })[0]; if (!s3) return true;
      var o3 = st(s3.id), t03 = t0Of(c3), ch = (document.getElementById('alTvCh') || {}).value, rel = relOf(t03, (document.getElementById('alTvT') || {}).value), ti = ((document.getElementById('alTvP') || {}).value || '').trim();
      if (rel == null || !ti) { toast("Vaqt va ko'rsatuv nomini kiriting", 'err'); return true; }
      o3.tq = { v: o3.v, ch: ch, rel: rel, title: ti }; o3.tvDone = true;
      var T3 = tvCheck(s3, c3, o3.tq);
      addAudit("Alibi: efir jadvali va IPTV tekshirildi", s3.id + ' · ' + ch + ' · ' + hmR(t03, rel) + ' · «' + ti + '» · ' + T3.verdict[0]);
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
