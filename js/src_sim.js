/* ==========================================================================
   MANBALAR: "Manba uzilsa nima bo'ladi?" — uzilish ta'siri simulyatsiyasi.
   Bir yoki bir nechta manbani o'chirib, uzilish davomiyligini tanlang: tizimning
   13 ta imkoniyatidan qaysilari to'xtaydi yoki pasayadi, bog'liqlik grafi va
   avtomatik choralar rejasi ko'rinadi. Bog'liqliklar va og'irliklar — demo.
   P.sources ni kengaytiradi (render/act o'raladi).
   ========================================================================== */
(function () {
  // [nom, sahifa, ikon, nima buziladi, [[manba indeksi, og'irlik, kritik?], ...]]
  var CAPS = [
    ['Jinoyatlar hisobi va xaritasi', 'crimes', 'file', "Yangi jinoyatlar ro'yxatga tushmaydi, xarita va KPI to'xtaydi", [[0, 1, 1]]],
    ['Kriminogen monitoring va anomaliyalar', 'monitoring', 'activity', "Anomaliyalar kech aniqlanadi, issiq nuqtalar eskiradi", [[0, .55, 1], [14, .25], [11, .12], [12, .08]]],
    ['Hudud xavf indeksi', 'region-risk', 'map', "Hududlar reytingi eskirgan omillarga tayanadi", [[0, .35], [33, .12], [34, .12], [28, .1], [6, .08], [3, .1], [31, .05], [35, .08]]],
    ['Norozilik indeksi', 'protest', 'megaphone', "Ijtimoiy keskinlik signallari kech keladi", [[28, .35], [34, .2], [33, .15], [35, .15], [14, .15]]],
    ['Shaxs xavf bali (SI modeli)', 'risk-list', 'target', "Model to'liq bo'lmagan profil bilan hisoblaydi — aniqlik pasayadi", [[10, .2], [3, .15], [2, .12], [5, .08], [26, .1], [33, .08], [34, .07], [17, .08], [8, .07], [9, .05]]],
    ['Shaxs portreti (360°)', 'suspects', 'user', "Shaxsni identifikatsiya qilib bo'lmaydi, kartaning bloklari bo'sh qoladi", [[4, .25, 1], [16, .15], [10, .1], [18, .08], [20, .08], [15, .06], [19, .06], [29, .03], [30, .03], [31, .03], [32, .03]]],
    ['Qidiruvdagilarni kamerada aniqlash', 'watch', 'eye', "Kameralar qidiruvdagi shaxslarni tanimaydi — patrulga signal bormaydi", [[14, .5, 1], [1, .4, 1], [4, .1]]],
    ['Harakat va xulq-atvor kuzatuvi', 'watch', 'route', "Marshrutlar va chegara kesishlari ko'rinmaydi", [[14, .45], [20, .2], [18, .2], [6, .15]]],
    ['Uyushgan guruhlar tarmoq tahlili', 'ocg', 'share', "Yangi aloqalar (telefon, moliya) aniqlanmaydi", [[18, .3], [15, .2], [0, .2], [10, .15], [16, .15]]],
    ['Zakladchiklarni aniqlash', 'drugs', 'pill', "'Zakladka' nuqtalari ehtimoli eskiradi", [[0, .3], [18, .25], [14, .25], [22, .1], [6, .1]]],
    ['Aniqlov: mulk va qarzdorlik tekshiruvi', 'inquiry', 'search', "Mulk, transport va qarzdorlik so'rovlari javobsiz qoladi", [[4, .2], [19, .2], [15, .15], [17, .2], [13, .1], [12, .1], [16, .05]]],
    ['Migratsiya va chegara nazorati', 'watch', 'globe', "Chet elliklar va chegara kesishlari nazorati to'xtaydi", [[6, .6, 1], [20, .4]]],
    ["Shaxs ID birlashtirish (ma'lumot sifati)", 'quality', 'layers', "Dublikatlar ko'payadi, yozuvlar karantinga tushadi", [[4, .35], [16, .35], [29, .1], [30, .05], [31, .05], [32, .1]]]
  ];
  var PRE = [
    ['now', 'Hozirgi holat', function (s) { return s.status !== 'ok'; }],
    ['xs', '"Xavfsiz shahar"', function (s, i) { return i === 14; }],
    ['cdc', 'IIV CDC kanali', function (s) { return s.proto === 'CDC'; }],
    ['ssv', "Sog'liqni saqlash", function (s) { return /^SSV/.test(s.name); }],
    ['ext', 'Barcha tashqi idoralar', function (s) { return s.kind === 'Tashqi'; }]
  ];
  var DUR = [['60', '1 soat'], ['360', '6 soat'], ['1440', '1 sutka'], ['4320', '3 sutka']];
  var REGM = { 'real vaqt': 1, '15 daq': 15, '1 soat': 60, '1 sutka': 1440, "so'rov-javob": 5 };

  function st() { if (!S.f.ssim) { S.f.ssim = { off: {}, dur: 1440, pre: 'now' }; preset('now'); } return S.f.ssim; }
  function preset(p) { var o = S.f.ssim, P0 = PRE.filter(function (x) { return x[0] === p; })[0]; o.off = {}; o.pre = p; if (p === 'now') o.dur = 1440; /* haqiqiy uzilish 1 sutkadan oshgan */ D.SOURCES.forEach(function (s, i) { if (P0[2](s, i)) o.off[i] = 1; }); }
  // Uzilish ta'siri ulushi: real vaqt manbalari darhol, kunliklar — kesh tufayli asta-sekin
  function fac(i, dur) { var m = REGM[D.SOURCES[i].reg] || 60; return m <= 15 ? 1 : clamp(dur / (m * 2), .1, 1); }
  function evalCaps(o) {
    return CAPS.map(function (c, k) {
      var tot = 0, loss = 0, stop = false, hit = [];
      c[4].forEach(function (d) {
        tot += d[1]; if (!o.off[d[0]]) return;
        var f = fac(d[0], o.dur); loss += d[1] * f; hit.push(d);
        if (d[2] && f >= .5) stop = true;
      });
      var h = stop ? 0 : Math.max(0, 1 - loss / tot);
      return { k: k, c: c, h: h, stop: stop, hit: hit, lv: stop ? 'stop' : h >= .95 ? 'ok' : h >= .7 ? 'low' : 'bad' };
    });
  }
  var LV = { ok: ['Ishlaydi', 'p-green', '#16A36A'], low: ['Pasayadi', 'p-amber', '#E0A21B'], bad: ['Jiddiy pasayadi', 'p-orange', '#EE6A1F'], stop: ["To'xtaydi", 'p-red', '#E5484D'] };

  /* ---------------- Bog'liqlik grafi ----------------
     Yozuvlar oddiy HTML (shrift ekran kengligiga qarab cho'zilmaydi), SVG faqat
     o'rtadagi chiziqlar uchun: kengligi bo'yicha cho'ziladi, qalinligi o'zgarmaydi. */
  var RH = 36;
  function graph(o, R) {
    var off = Object.keys(o.off).map(Number), H = CAPS.length * RH, shown = off.slice(0, 12), sy = {}, e = '';
    shown.forEach(function (i, n) { sy[i] = shown.length === 1 ? H / 2 : RH / 2 + n * (H - RH) / (shown.length - 1); });
    R.forEach(function (r) {
      r.hit.forEach(function (d) {
        if (sy[d[0]] == null) return;
        var y1 = sy[d[0]], y2 = RH / 2 + r.k * RH, crit = d[2] && fac(d[0], o.dur) >= .5;
        e += '<path class="ss-e' + (crit ? ' crit' : '') + '" d="M0,' + y1 + ' C50,' + y1 + ' 50,' + y2 + ' 100,' + y2 + '" vector-effect="non-scaling-stroke" style="stroke-width:' + (1.2 + d[1] * 4).toFixed(1) + '"/>';
      });
    });
    var left = shown.map(function (i) {
      var sc = D.SOURCES[i];
      return '<button class="ss-gs" style="top:' + (sy[i] - 13) + 'px" data-act="ssimSrc" data-i="' + i + '" data-tip="' + esc(sc.name + '\n' + sc.owner + ' · ' + sc.reg + '\nBosing — qayta yoqish') + '"><span>' + esc(sc.name) + '</span><i>' + icon('x', 9) + '</i></button>';
    }).join('');
    if (off.length > shown.length) left += '<span class="ss-more" style="bottom:0">+' + (off.length - shown.length) + ' ta manba</span>';
    if (!off.length) left += '<span class="ss-more" style="top:' + (H / 2 - 9) + 'px">Chapdan manbani tanlang</span>';
    var right = R.map(function (r) {
      var col = LV[r.lv][2], deps = r.c[4].map(function (d) { return '• ' + D.SOURCES[d[0]].name + (d[2] ? ' (kritik)' : ''); }).join('\n');
      return '<div class="ss-gc ' + r.lv + '" data-go="' + r.c[1] + '" data-tip="' + esc(r.c[0] + '\n' + (r.lv === 'ok' ? 'Bog\'liq manbalar:' : r.c[3]) + '\n' + deps) + '"><i style="background:' + col + '"></i>' +
        '<div><div class="ss-gn"><span>' + esc(r.c[0]) + '</span><b style="color:' + col + '">' + Math.round(r.h * 100) + '%</b></div><div class="ss-gb"><u style="width:' + (r.h * 100).toFixed(1) + '%;background:' + col + '"></u></div></div></div>';
    }).join('');
    return '<div class="ss-g"><div class="ss-gl" style="height:' + H + 'px">' + left + '</div><svg class="ss-ge" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" style="height:' + H + 'px">' + e + '</svg><div class="ss-gr">' + right + '</div></div>';
  }

  /* ---------------- Karta ---------------- */
  function ssimCard() {
    var o = st(), R = evalCaps(o), off = Object.keys(o.off).map(Number), tot = Math.round(R.reduce(function (a, r) { return a + r.h; }, 0) / R.length * 100);
    var cnt = { stop: 0, bad: 0, low: 0, ok: 0 }; R.forEach(function (r) { cnt[r.lv]++; });
    var list = ['Ichki', 'Tashqi'].map(function (kd) {
      return '<div class="ss-gh">' + (kd === 'Ichki' ? 'Ichki (IIV)' : 'Tashqi idoralar') + '</div>' + D.SOURCES.map(function (s, i) {
        if (s.kind !== kd) return '';
        return '<button class="ss-row' + (o.off[i] ? ' off' : '') + '" data-act="ssimSrc" data-i="' + i + '" data-tip="' + esc(s.owner + ' · ' + s.proto + ' · ' + s.reg) + '"><i class="ss-dot ' + s.status + '"></i><span>' + esc(s.name) + '</span><em>' + (o.off[i] ? "o'chiq" : '') + '</em></button>';
      }).join('');
    }).join('');
    var worst = R.filter(function (r) { return r.lv !== 'ok'; }).sort(function (a, b) { return a.h - b.h; }).slice(0, 4);
    var acts = [];
    off.forEach(function (i) { var s = D.SOURCES[i]; if (fac(i, o.dur) < 1) acts.push(['db', s.name + ': oxirgi nusxa (kesh) bilan ishlanadi']); });
    var crit = {}; R.forEach(function (r) { if (r.stop) r.hit.forEach(function (d) { if (d[2]) crit[d[0]] = 1; }); });
    Object.keys(crit).forEach(function (i) { acts.push(['alert', D.SOURCES[i].owner + ": mas'ul xodimga eskalatsiya (kritik bog'liqlik)"]); });
    if (off.length) acts.push(['clock', "Bog'liq kartalarda 'ma'lumot eskirgan' belgisi avtomatik qo'yiladi"], ['target', "SI natijalari pasaytirilgan ishonch darajasi bilan ko'rsatiladi"]);
    var body = '<div class="ss-ctl"><span class="fl-label">Ssenariy:</span>' + PRE.map(function (p) { return '<button class="chip' + (o.pre === p[0] ? ' on' : '') + '" data-act="ssimPre" data-p="' + p[0] + '">' + p[1] + '</button>'; }).join('') +
      '<span class="sp" style="flex:1"></span><span class="fl-label">Davomiyligi:</span>' + seg('ssimDur', DUR, String(o.dur)) + (off.length ? '<button class="btn btn-sm btn-soft" data-act="ssimClear">' + icon('refresh', 13) + ' Hammasini yoqish</button>' : '') + '</div>' +
      '<div class="ss-grid"><div class="ss-list">' + list + '</div><div class="ss-graph">' + graph(o, R) + '</div>' +
      '<div class="ss-sum"><div class="ss-ring"><div class="ring" style="--v:' + tot + ';--c:' + (tot >= 90 ? '#16A36A' : tot >= 70 ? '#E0A21B' : '#E5484D') + ';width:92px;height:92px"><div style="width:72px;height:72px;font-size:21px">' + tot + '%</div></div><div><b>Tizim imkoniyati</b><span>' + off.length + ' ta manba o\'chiq · ' + DUR.filter(function (d) { return +d[0] === o.dur; })[0][1] + '</span></div></div>' +
      '<div class="ss-cnt">' + ['stop', 'bad', 'low', 'ok'].map(function (k) { return '<div class="' + k + '"><b>' + cnt[k] + '</b><span>' + LV[k][0] + '</span></div>'; }).join('') + '</div>' +
      (worst.length ? '<h4>Eng ko\'p zarar ko\'radi</h4>' + worst.map(function (r) { return '<div class="ss-w" data-go="' + r.c[1] + '"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:6px"><b>' + icon(r.c[2], 13) + ' ' + esc(r.c[0]) + '</b>' + pill(LV[r.lv][0], LV[r.lv][1]) + '</div><span>' + esc(r.c[3]) + '</span></div>'; }).join('') : '<div class="ss-okmsg">' + icon('check', 18) + "<span>Barcha imkoniyatlar to'liq ishlaydi</span></div>") +
      (acts.length ? '<h4>Avtomatik choralar</h4><ul class="ss-acts">' + acts.slice(0, 5).map(function (a) { return '<li>' + icon(a[0], 13) + '<span>' + esc(a[1]) + '</span></li>'; }).join('') + '</ul><button class="btn btn-sm btn-pri" data-act="ssimSend">' + icon('send', 13) + " Choralar rejasini yuborish</button>" : '') +
      '</div></div>';
    return card({ id: 'ssim', ic: 'zap', title: "Manba uzilsa nima bo'ladi?", sub: "manbalarni o'chirib ko'ring — tizim imkoniyatlariga ta'siri (simulyatsiya)", body: body });
  }
  function refresh() {
    var el = document.getElementById('sec-ssim'); if (!el) return;
    var l = el.querySelector('.ss-list'), top = l ? l.scrollTop : 0;
    el.outerHTML = ssimCard();
    var l2 = document.querySelector('#sec-ssim .ss-list'); if (l2) l2.scrollTop = top;
  }

  /* ---------------- P.sources ni kengaytirish ---------------- */
  var P0 = P.sources, _render = P0.render, _act = P0.act;
  var si = P0.sections.map(function (x) { return x[0]; }).indexOf('sk');
  P0.sections.splice(si + 1, 0, ['ssim', "Manba uzilsa?"]);
  P0.render = function () {
    var h = _render.call(this), k = h.indexOf('<div class="g g-21">', h.indexOf('id="sec-sk"'));
    return k < 0 ? h + ssimCard() : h.slice(0, k) + ssimCard() + h.slice(k);
  };
  P0.act = function (a, el, e) {
    var o = st();
    if (a === 'ssimSrc') { var i = +el.dataset.i; if (o.off[i]) delete o.off[i]; else o.off[i] = 1; o.pre = ''; refresh(); return true; }
    if (a === 'ssimPre') { preset(el.dataset.p); refresh(); return true; }
    if (a === 'ssimClear') { o.off = {}; o.pre = ''; refresh(); return true; }
    if (a === 'seg' && el.closest('[data-seg]').dataset.seg === 'ssimDur') { o.dur = +el.dataset.v; refresh(); return true; }
    if (a === 'ssimSend') {
      var n = Object.keys(o.off).length;
      addAudit("Manba uzilishi simulyatsiyasi: choralar rejasi yuborildi", n + ' ta manba · ' + DUR.filter(function (d) { return +d[0] === o.dur; })[0][1]);
      toast("Choralar rejasi mas'ul administratorlarga yuborildi"); return true;
    }
    return _act ? _act.call(this, a, el, e) : undefined;
  };
})();
